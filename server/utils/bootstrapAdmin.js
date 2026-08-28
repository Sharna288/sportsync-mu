const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function ensureInitialAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) return null;

  const email = ADMIN_EMAIL.toLowerCase();
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  return User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name: ADMIN_NAME,
        email,
        password,
        role: 'admin',
        status: 'Approved',
        phone: 'Not set',
        studentId: `ADMIN-${email}`,
        department: 'Administration',
        batch: 'N/A',
        session: 'N/A'
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

module.exports = { ensureInitialAdmin };
