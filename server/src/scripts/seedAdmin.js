require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generatePassword } = require('../utils/tokens');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@harborstay.local';

async function seedAdmin() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log(`An admin already exists: ${existing.email}`);
    console.log('No new password was generated. Use the original seeded credentials.');
    await mongoose.disconnect();
    return;
  }

  const password = generatePassword();
  const passwordHash = await bcrypt.hash(password, 12);

  await User.create({
    email: ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
    status: 'active',
    name: 'HarborStay Admin',
  });

  console.log('\n========== HarborStay admin created ==========');
  console.log(`Email:    ${ADMIN_EMAIL}`);
  console.log(`Password: ${password}`);
  console.log('Store this password now. It will not be shown again.');
  console.log('==============================================\n');

  await mongoose.disconnect();
}

seedAdmin().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch (_) {
    /* ignore */
  }
  process.exit(1);
});
