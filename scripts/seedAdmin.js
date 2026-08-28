require('dotenv').config();
const { connectDatabase } = require('../server/config/database');
const { ensureInitialAdmin } = require('../server/utils/bootstrapAdmin');
S
async function seedAdmin() {
  await connectDatabase();
  const admin = await ensureInitialAdmin();
  if (!admin) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required in .env.');
  }
  console.log(`Admin account is ready for ${admin.email}.`);
  process.exit(0);
}

seedAdmin().catch((error) => { console.error(error); process.exit(1); });
