const bcrypt = require('bcryptjs');
const UAParser = require('ua-parser-js');
const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');
const Notification = require('../models/Notification');
const { uploadBuffer } = require('../config/cloudinary');
const { createToken } = require('../utils/tokens');
const { notifyMember } = require('../utils/notifications');

function publicUser(user) {
  const result = user.toObject ? user.toObject({ versionKey: false }) : { ...user };
  delete result.password;
  return result;
}

async function register(request, response) {
  const { name, email, password, confirmPassword, role = 'member', phone, studentId, department, batch, session, gender = '', designation = '' } = request.body;
  if (!name || !email || !password || !department) {
    return response.status(400).json({ message: 'Name, email, password, and department are required.' });
  }
  if (!['member', 'teacher'].includes(role)) {
    return response.status(400).json({ message: 'Role must be member or teacher.' });
  }
  if (role === 'member' && (!phone || !studentId || !batch || !session)) {
    return response.status(400).json({ message: 'Phone, student ID, department, batch, and session are required for students.' });
  }
  if (role === 'teacher' && !designation) {
    return response.status(400).json({ message: 'Designation is required for teachers.' });
  }
  if (confirmPassword && password !== confirmPassword) {
    return response.status(400).json({ message: 'Password and confirm password do not match.' });
  }
  if (password.length < 8) return response.status(400).json({ message: 'Password must contain at least 8 characters.' });

  const accountConditions = [{ email: email.toLowerCase() }];
  if (role === 'member' && studentId) accountConditions.push({ studentId });
  const exists = await User.exists({ $or: accountConditions });
  if (exists) return response.status(409).json({ message: role === 'teacher'
    ? 'An account already exists with this email.'
    : 'An account already exists with this email or student ID.' });

  const profilePhoto = request.file ? await uploadBuffer(request.file.buffer, 'sportsync-mu/profiles', request.file.mimetype) : {};
  const user = await User.create({
    name, email, password: await bcrypt.hash(password, 12), phone: phone || '', studentId: role === 'member' ? studentId : undefined,
    department, batch: batch || '', session: session || '', gender: role === 'member' ? gender : '', designation: role === 'teacher' ? designation : '',
    profilePhoto, role, status: role === 'teacher' ? 'Approved' : 'Pending'
  });
  await notifyMember(user._id, 'welcome', 'Welcome to SportsSync MU',
    role === 'teacher'
      ? 'Your teacher profile has been created.'
      : 'Your account is pending administrator approval. We will notify you once it is approved.');
  response.status(201).json({
    message: role === 'teacher' ? 'Teacher registration completed.' : 'Registration submitted. Your account is pending approval.',
    user: publicUser(user)
  });
}

async function login(request, response) {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return response.status(401).json({ message: 'Invalid email or password.' });
    }
    if (user.status !== 'Approved' && !['admin', 'teacher'].includes(user.role)) {
      return response.status(403).json({ message: `Your membership is ${user.status.toLowerCase()}. Only approved members can log in.` });
    }

    const parser = new UAParser(request.get('user-agent'));
    const result = parser.getResult();
    const browser = [result.browser.name, result.browser.version].filter(Boolean).join(' ');
    const device = result.device.model || result.device.type || 'Desktop';
    const operatingSystem = [result.os.name, result.os.version].filter(Boolean).join(' ');
    const loginTime = new Date();
    await LoginHistory.create({
      user: user._id, userName: user.name, email: user.email, studentId: user.studentId, loginTime,
      ipAddress: request.ip, browser, device, operatingSystem
    });
    user.lastLoginAt = loginTime;
    await user.save();
    const safeUser = user.toObject();
    delete safeUser.password;
    response.json({ token: createToken(user), user: safeUser });
  } catch (error) {
    if (error.name === 'MongooseError' || error.message.includes('timeout')) {
      return response.status(503).json({ message: 'Database connection failed. Please try again later.' });
    }
    throw error;
  }
}

async function getCurrentUser(request, response) {
  response.json({ user: request.user });
}

async function updateProfile(request, response) {
  const allowedFields = ['name', 'phone', 'department', 'designation', 'batch', 'session', 'gender'];
  allowedFields.forEach((field) => {
    if (request.body[field] !== undefined) request.user[field] = request.body[field];
  });
  if (request.file) request.user.profilePhoto = await uploadBuffer(request.file.buffer, 'sportsync-mu/profiles', request.file.mimetype);
  await request.user.save();
  response.json({ message: 'Profile updated.', user: request.user });
}

async function changePassword(request, response) {
  const { currentPassword, newPassword } = request.body;
  const user = await User.findById(request.user._id).select('+password');
  if (!user || !(await bcrypt.compare(currentPassword || '', user.password))) {
    return response.status(400).json({ message: 'Current password is incorrect.' });
  }
  if (!newPassword || newPassword.length < 8) return response.status(400).json({ message: 'New password must contain at least 8 characters.' });
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  response.json({ message: 'Password changed successfully.' });
}

async function getNotifications(request, response) {
  const notifications = await Notification.find({ recipient: request.user._id }).sort({ createdAt: -1 }).limit(50);
  response.json({ notifications });
}

async function markNotificationRead(request, response) {
  await Notification.updateOne({ _id: request.params.id, recipient: request.user._id }, { isRead: true });
  response.json({ message: 'Notification marked as read.' });
}

module.exports = { register, login, getCurrentUser, updateProfile, changePassword, getNotifications, markNotificationRead };
