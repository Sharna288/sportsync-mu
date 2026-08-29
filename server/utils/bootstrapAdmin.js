const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function ensureInitialAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) return null;

  const email = String(ADMIN_EMAIL).trim().toLowerCase();
  const normalizedName = String(ADMIN_NAME).trim();
  const password = await bcrypt.hash(String(ADMIN_PASSWORD), 12);

  return User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: normalizedName || 'SportsSync Admin',
        email,
        password,
        role: 'admin',
        status: 'Approved',
        phone: 'Not set',
        studentId: `ADMIN-${email.split('@')[0]}`,
        department: 'Administration',
        batch: 'N/A',
        session: 'N/A'
      },
      $setOnInsert: {
        createdAt: new Date()
      }
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );
}

module.exports = { ensureInitialAdmin };
