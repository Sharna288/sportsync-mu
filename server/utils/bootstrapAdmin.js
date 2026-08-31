const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function ensureInitialAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) return null;

  const email = String(ADMIN_EMAIL).trim().toLowerCase();
  const normalizedName = String(ADMIN_NAME).trim();
  const baseStudentId = `ADMIN-${email.split('@')[0]}`;
  const password = await bcrypt.hash(String(ADMIN_PASSWORD), 12);

  const existingByEmail = await User.findOne({ email }).lean();
  if (existingByEmail) {
    const updatedAdmin = await User.findByIdAndUpdate(
      existingByEmail._id,
      {
        $set: {
          name: normalizedName || existingByEmail.name || 'SportsSync Admin',
          email,
          password,
          role: 'admin',
          status: 'Approved',
          phone: existingByEmail.phone || 'Not set',
          studentId: existingByEmail.studentId || baseStudentId,
          department: existingByEmail.department || 'Administration',
          batch: existingByEmail.batch || 'N/A',
          session: existingByEmail.session || 'N/A'
        }
      },
      { new: true, runValidators: true }
    );
    return updatedAdmin;
  }

  let uniqueStudentId = baseStudentId;
  let suffix = 1;
  while (await User.findOne({ studentId: uniqueStudentId })) {
    uniqueStudentId = `${baseStudentId}-${suffix}`;
    suffix += 1;
  }

  return User.create({
    name: normalizedName || 'SportsSync Admin',
    email,
    password,
    role: 'admin',
    status: 'Approved',
    phone: 'Not set',
    studentId: uniqueStudentId,
    department: 'Administration',
    batch: 'N/A',
    session: 'N/A'
  });
}

module.exports = { ensureInitialAdmin };
