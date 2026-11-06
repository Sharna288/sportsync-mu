const User = require('../models/User');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const GalleryItem = require('../models/GalleryItem');
const CommitteeMember = require('../models/CommitteeMember');
const Notice = require('../models/Notice');
const LoginHistory = require('../models/LoginHistory');
const ActivityLog = require('../models/ActivityLog');
const Achievement = require('../models/Achievement');
const { notifyMember } = require('../utils/notifications');
const { writeActivity } = require('../utils/activity');
const { sendExcel } = require('../utils/excel');

async function dashboard(request, response) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const [totalMembers, pendingMembers, approvedMembers, totalEvents, totalRegistrations, galleryImages, executiveMembers, achievementCount, todayLogins, totalLogins, monthlyRegistrations, monthlyLogins, departmentMembers, eventParticipation] = await Promise.all([
    User.countDocuments({ role: 'member' }), User.countDocuments({ role: 'member', status: 'Pending' }), User.countDocuments({ role: 'member', status: 'Approved' }),
    Event.countDocuments(), EventRegistration.countDocuments(),
    GalleryItem.aggregate([{ $project: { count: { $size: '$images' } } }, { $group: { _id: null, total: { $sum: '$count' } } }]),
    CommitteeMember.countDocuments(), Achievement.countDocuments(), LoginHistory.countDocuments({ loginTime: { $gte: startOfToday } }), LoginHistory.countDocuments(),
    EventRegistration.aggregate([{ $group: { _id: { year: { $year: '$registrationDate' }, month: { $month: '$registrationDate' } }, value: { $sum: 1 } } }, { $sort: { '_id.year': 1, '_id.month': 1 } }]),
    LoginHistory.aggregate([{ $group: { _id: { year: { $year: '$loginTime' }, month: { $month: '$loginTime' } }, value: { $sum: 1 } } }, { $sort: { '_id.year': 1, '_id.month': 1 } }]),
    User.aggregate([{ $match: { role: 'member' } }, { $group: { _id: '$department', value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    EventRegistration.aggregate([{ $group: { _id: '$eventName', value: { $sum: 1 } } }, { $sort: { value: -1 } }])
  ]);
  const formatMonth = (item) => ({ name: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`, value: item.value });
  response.json({
    statistics: { totalMembers, pendingMembers, approvedMembers, totalEvents, totalRegistrations, galleryImages: galleryImages[0]?.total || 0, executiveMembers, achievementCount, todayLogins, totalLogins },
    charts: {
      monthlyRegistrations: monthlyRegistrations.map(formatMonth), monthlyLogins: monthlyLogins.map(formatMonth),
      departmentMembers: departmentMembers.map((item) => ({ name: item._id || 'Unspecified', value: item.value })),
      eventParticipation: eventParticipation.map((item) => ({ name: item._id, value: item.value }))
    }
  });
}

async function listUsers(request, response) {
  const query = { role: { $in: ['member', 'teacher'] } };
  if (request.query.status) query.status = request.query.status;
  if (request.query.search) query.$or = ['name', 'email', 'studentId', 'department'].map((field) => ({ [field]: { $regex: request.query.search, $options: 'i' } }));
  const users = await User.find(query).select('-password').sort({ joinedAt: -1 });
  response.json({ users });
}

async function changeMemberStatus(request, response) {
  const { status } = request.body;
  if (!['Approved', 'Rejected'].includes(status)) return response.status(400).json({ message: 'Status must be Approved or Rejected.' });
  const user = await User.findOneAndUpdate({ _id: request.params.id, role: 'member' }, { status }, { new: true }).select('-password');
  if (!user) return response.status(404).json({ message: 'Member not found.' });
  const approved = status === 'Approved';
  await notifyMember(user._id, 'approval', approved ? 'Membership approved' : 'Membership update', approved ? 'Your SportsSync MU membership has been approved. You can now log in.' : 'Your membership application was not approved. Please contact the club for details.');
  await writeActivity(request.user._id, approved ? 'Member approved' : 'Member rejected', 'User', user._id, user.name);
  response.json({ user });
}

async function changeUserRole(request, response) {
  const { role } = request.body;
  if (!['member', 'teacher', 'admin'].includes(role)) {
    return response.status(400).json({ message: 'Role must be member, teacher, or admin.' });
  }
  const user = await User.findByIdAndUpdate(request.params.id, { role }, { new: true, runValidators: true }).select('-password');
  if (!user) return response.status(404).json({ message: 'User not found.' });
  await writeActivity(request.user._id, 'User role changed', 'User', user._id, `${user.name}: ${role}`);
  response.json({ user });
}

async function loginHistory(_request, response) {
  const logins = await LoginHistory.find().sort({ loginTime: -1 }).limit(500);
  response.json({ logins });
}

async function activityLogs(_request, response) {
  const logs = await ActivityLog.find().populate('actor', 'name email').sort({ createdAt: -1 }).limit(500);
  response.json({ logs });
}

async function exportData(request, response) {
  const sources = {
    users: () => User.find({ role: 'member' }).select('-password').lean(),
    members: () => User.find({ role: 'member' }).select('-password').lean(),
    registrations: () => EventRegistration.find().lean(),
    logins: () => LoginHistory.find().lean(),
    committee: () => CommitteeMember.find().lean(),
    events: () => Event.find().lean(),
    notices: () => Notice.find().lean(),
    gallery: async () => (await GalleryItem.find().lean()).map((item) => ({ ...item, imageCount: item.images.length })),
    achievements: () => Achievement.find().lean()
  };
  const source = sources[request.params.type];
  if (!source) return response.status(404).json({ message: 'Unsupported export type.' });
  await sendExcel(response, request.params.type, await source());
}

module.exports = { dashboard, listUsers, changeMemberStatus, changeUserRole, loginHistory, activityLogs, exportData };
