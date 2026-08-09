const Notification = require('../models/Notification');
const User = require('../models/User');

async function notifyMember(recipient, type, title, message, metadata = {}) {
  return Notification.create({ recipient, type, title, message, metadata });
}

async function notifyApprovedMembers(type, title, message, metadata = {}) {
  const members = await User.find({ status: 'Approved', role: 'member' }).select('_id');
  if (!members.length) return;
  return Notification.insertMany(members.map(({ _id }) => ({ recipient: _id, type, title, message, metadata })));
}

module.exports = { notifyMember, notifyApprovedMembers };
