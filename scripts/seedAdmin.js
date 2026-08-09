require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDatabase } = require('../server/config/database');
const User = require('../server/models/User');

async function seedAdmin() {
  await connectDatabase();
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required in .env.');
  }
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase() },
    {
      name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), password, role: 'admin', status: 'Approved',
      phone: 'Not set', studentId: `ADMIN-${ADMIN_EMAIL.toLowerCase()}`, department: 'Administration', batch: 'N/A', session: 'N/A'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(`Admin account is ready for ${ADMIN_EMAIL}.`);
  process.exit(0);
}

seedAdmin().catch((error) => { console.error(error); process.exit(1); });
