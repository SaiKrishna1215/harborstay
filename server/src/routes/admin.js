const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateEmail } = require('../utils/validation');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

function validatePassword(password) {
  return String(password || '').length >= 8;
}

router.get('/users', async (req, res) => {
  const users = await User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 });
  res.json({ users: users.map((user) => user.toSafeJSON()) });
});

router.post('/users', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || '');
  const name = String(req.body.name || '').trim();

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'A valid email is required' });
  }
  if (!validatePassword(password)) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  if (!['requester', 'supplier'].includes(role)) {
    return res.status(400).json({ error: 'Role must be requester or supplier' });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const user = await User.create({
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role,
    status: 'active',
    name,
  });

  res.status(201).json({ user: user.toSafeJSON() });
});

router.patch('/users/:id/password', async (req, res) => {
  const password = String(req.body.password || '');
  if (!validatePassword(password)) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') {
    return res.status(404).json({ error: 'User not found' });
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.status = 'active';
  await user.save();

  res.json({ user: user.toSafeJSON() });
});

module.exports = router;
