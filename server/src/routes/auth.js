const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const { setAuthCookie, clearAuthCookie } = require('../utils/cookies');
const { validateEmail } = require('../utils/validation');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function validatePassword(password) {
  return String(password || '').length >= 8;
}

async function loginWithRoleGuard(req, res, { allowAdmin }) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!validateEmail(email) || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (allowAdmin && user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin login is required for this account type' });
  }
  if (!allowAdmin && user.role === 'admin') {
    return res.status(403).json({ error: 'Administrators must sign in at the admin login page' });
  }

  if (!user.passwordHash) {
    return res.status(403).json({ error: 'This account does not have a password yet. Ask an administrator to set one.' });
  }
  if (user.status === 'disabled') {
    return res.status(403).json({ error: 'This account has been disabled' });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.status !== 'active') {
    user.status = 'active';
    await user.save();
  }

  setAuthCookie(res, signToken(user));
  return res.json({ user: user.toSafeJSON() });
}

async function updatePassword(user, currentPassword, newPassword) {
  if (!validatePassword(newPassword)) {
    return { status: 400, error: 'New password must be at least 8 characters' };
  }
  if (!user.passwordHash) {
    return { status: 403, error: 'This account does not have a password yet. Ask an administrator to set one.' };
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    return { status: 401, error: 'Current password is incorrect' };
  }
  if (currentPassword === newPassword) {
    return { status: 400, error: 'New password must be different from the current password' };
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.status = 'active';
  await user.save();
  return null;
}

router.post('/login', (req, res) => loginWithRoleGuard(req, res, { allowAdmin: false }));
router.post('/admin/login', (req, res) => loginWithRoleGuard(req, res, { allowAdmin: true }));

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

router.post('/reset-password', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (!validateEmail(email) || !currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Email, current password, and new password are required' });
  }

  const user = await User.findOne({ email });
  if (!user || user.status === 'disabled') {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const failure = await updatePassword(user, currentPassword, newPassword);
  if (failure) {
    return res.status(failure.status).json({ error: failure.error });
  }

  res.json({ ok: true, role: user.role });
});

router.post('/change-password', authenticate, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  const failure = await updatePassword(req.user, currentPassword, newPassword);
  if (failure) {
    return res.status(failure.status).json({ error: failure.error });
  }

  res.json({ ok: true });
});

module.exports = router;
