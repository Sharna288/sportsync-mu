const CommitteeMember = require('../models/CommitteeMember');
const Event = require('../models/Event');
const Notice = require('../models/Notice');
const GalleryItem = require('../models/GalleryItem');
const Achievement = require('../models/Achievement');
const EventRegistration = require('../models/EventRegistration');
const { uploadBuffer } = require('../config/cloudinary');
const { writeActivity } = require('../utils/activity');
const { notifyMember, notifyApprovedMembers } = require('../utils/notifications');
const { registerForEvent: createEventRegistration, setRegistrationStatus } = require('../services/eventRegistration');

function pagination(request) {
  return { page: Math.max(Number(request.query.page) || 1, 1), limit: Math.min(Math.max(Number(request.query.limit) || 20, 1), 100) };
}

async function listCommittee(_request, response) {
  const members = await CommitteeMember.find().sort({ sortOrder: 1, createdAt: 1 });
  response.json({ members });
}

async function createCommitteeMember(request, response) {
  const photo = request.file ? await uploadBuffer(request.file.buffer, 'sportsync-mu/committee', request.file.mimetype) : undefined;
  const member = await CommitteeMember.create({ ...request.body, ...(photo ? { photo } : {}) });
  await writeActivity(request.user._id, 'Committee member created', 'CommitteeMember', member._id, member.fullName);
  response.status(201).json({ member });
}

async function updateCommitteeMember(request, response) {
  const member = await CommitteeMember.findById(request.params.id);
  if (!member) return response.status(404).json({ message: 'Committee member not found.' });

  const allowedFields = ['category', 'fullName', 'position', 'department', 'studentId', 'phoneNumber', 'email', 'facebookLink', 'linkedInLink', 'shortBio', 'sortOrder'];
  allowedFields.forEach((field) => {
    if (request.body[field] === undefined) return;
    member[field] = field === 'sortOrder' ? Number(request.body[field]) : request.body[field];
  });

  if (request.body.category && !['Patrons', 'Advisors', 'Executive Committee'].includes(request.body.category)) {
    return response.status(400).json({ message: 'Invalid committee category.' });
  }

  if (request.file) member.photo = await uploadBuffer(request.file.buffer, 'sportsync-mu/committee', request.file.mimetype);
  await member.save();
  await writeActivity(request.user._id, 'Committee member updated', 'CommitteeMember', member._id, member.fullName);
  response.json({ member });
}

async function deleteCommitteeMember(request, response) {
  const member = await CommitteeMember.findByIdAndDelete(request.params.id);
  if (!member) return response.status(404).json({ message: 'Committee member not found.' });
  await writeActivity(request.user._id, 'Committee member deleted', 'CommitteeMember', member._id, member.fullName);
  response.status(204).end();
}

async function listEvents(request, response) {
  const filter = request.query.status ? { status: request.query.status } : {};
  const events = await Event.find(filter).sort({ date: 1 });
  response.json({ events });
}

async function createEvent(request, response) {
  const coverImage = request.file ? await uploadBuffer(request.file.buffer, 'sportsync-mu/events', request.file.mimetype) : undefined;
  const event = await Event.create({ ...request.body, ...(coverImage ? { coverImage } : {}), createdBy: request.user._id });
  await writeActivity(request.user._id, 'Event created', 'Event', event._id, event.name);
  await notifyApprovedMembers('event', 'New event announced', `${event.name} is now open for registration.`, { eventId: event._id });
  response.status(201).json({ event });
}

async function updateEvent(request, response) {
  const event = await Event.findById(request.params.id);
  if (!event) return response.status(404).json({ message: 'Event not found.' });
  if (request.user.role === 'teacher' && String(event.createdBy) !== String(request.user._id)) return response.status(403).json({ message: 'Teachers may manage only their own events.' });
  ['name', 'description', 'date', 'endDate', 'category', 'location', 'capacity', 'status'].forEach((field) => {
    if (request.body[field] !== undefined) event[field] = request.body[field];
  });
  if (request.file) event.coverImage = await uploadBuffer(request.file.buffer, 'sportsync-mu/events', request.file.mimetype);
  await event.save();
  await writeActivity(request.user._id, 'Event updated', 'Event', event._id, event.name);
  response.json({ event });
}

async function deleteEvent(request, response) {
  const event = await Event.findById(request.params.id);
  if (!event) return response.status(404).json({ message: 'Event not found.' });
  if (request.user.role === 'teacher' && String(event.createdBy) !== String(request.user._id)) return response.status(403).json({ message: 'Teachers may manage only their own events.' });
  await event.deleteOne();
  await writeActivity(request.user._id, 'Event deleted', 'Event', event._id, event.name);
  response.status(204).end();
}

async function listNotices(_request, response) {
  const notices = await Notice.find().sort({ publishedDate: -1 });
  response.json({ notices });
}

async function createNotice(request, response) {
  const notice = await Notice.create({ ...request.body, createdBy: request.user._id });
  await writeActivity(request.user._id, 'Notice created', 'Notice', notice._id, notice.title);
  await notifyApprovedMembers('notice', 'New club notice', notice.title, { noticeId: notice._id });
  response.status(201).json({ notice });
}

async function updateNotice(request, response) {
  const notice = await Notice.findByIdAndUpdate(request.params.id, request.body, { new: true, runValidators: true });
  if (!notice) return response.status(404).json({ message: 'Notice not found.' });
  await writeActivity(request.user._id, 'Notice updated', 'Notice', notice._id, notice.title);
  response.json({ notice });
}

async function deleteNotice(request, response) {
  const notice = await Notice.findByIdAndDelete(request.params.id);
  if (!notice) return response.status(404).json({ message: 'Notice not found.' });
  await writeActivity(request.user._id, 'Notice deleted', 'Notice', notice._id, notice.title);
  response.status(204).end();
}

async function registerForEvent(request, response) {
  const registration = await createEventRegistration(request.user, request.params.eventId);
  await notifyMember(request.user._id, 'registration', 'Event registration received', `${registration.eventName}: ${registration.registrationStatus}.`, { eventId: registration.event });
  response.status(201).json({ registration });
}

async function listRegistrations(request, response) {
  const { page, limit } = pagination(request);
  const query = request.user.role === 'admin' ? {} : { event: { $in: await Event.find({ createdBy: request.user._id }).distinct('_id') } };
  const [registrations, total] = await Promise.all([
    EventRegistration.find(query).sort({ registrationDate: -1 }).skip((page - 1) * limit).limit(limit),
    EventRegistration.countDocuments(query)
  ]);
  response.json({ registrations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

async function listMyRegistrations(request, response) {
  const registrations = await EventRegistration.find({ user: request.user._id }).sort({ registrationDate: -1 });
  response.json({ registrations });
}

async function updateRegistration(request, response) {
  const allowed = ['registrationStatus', 'participationStatus'];
  const update = {};
  allowed.forEach((field) => { if (request.body[field] !== undefined) update[field] = request.body[field]; });
  const previous = await EventRegistration.findById(request.params.id);
  if (!previous) return response.status(404).json({ message: 'Registration not found.' });
  if (request.user.role === 'teacher') {
    const event = await Event.findById(previous.event);
    if (!event || String(event.createdBy) !== String(request.user._id)) return response.status(403).json({ message: 'Teachers may review registrations for their own events.' });
  }
  let promotedRegistration;
  let registration;
  if (update.registrationStatus) {
    const result = await setRegistrationStatus(request.params.id, update.registrationStatus);
    registration = result.registration;
    promotedRegistration = result.promotedRegistration;
  } else {
    registration = await EventRegistration.findByIdAndUpdate(request.params.id, update, { new: true, runValidators: true });
  }
  if (!registration) return response.status(404).json({ message: 'Registration not found.' });
  const statusChanged = update.registrationStatus && update.registrationStatus !== previous.registrationStatus;
  const attendanceChanged = update.participationStatus && update.participationStatus !== previous.participationStatus;
  if (statusChanged || attendanceChanged) {
    const details = [
      statusChanged ? `Registration: ${registration.registrationStatus}` : '',
      attendanceChanged ? `Participation: ${registration.participationStatus}` : ''
    ].filter(Boolean).join(' · ');
    await notifyMember(registration.user, 'registration', 'Event registration updated', `${registration.eventName} — ${details}.`, { eventId: registration.event });
  }
  if (promotedRegistration) {
    await notifyMember(promotedRegistration.user, 'registration', 'You have been moved off the waitlist', `${promotedRegistration.eventName} now has a place for you.`, { eventId: promotedRegistration.event });
  }
  await writeActivity(request.user._id, 'Event registration updated', 'EventRegistration', registration._id, registration.eventName);
  response.json({ registration });
}

async function listGallery(request, response) {
  const query = {};
  if (request.query.category) query.category = request.query.category;
  if (request.query.search) query.$or = [
    { eventName: { $regex: request.query.search, $options: 'i' } },
    { eventDescription: { $regex: request.query.search, $options: 'i' } }
  ];
  const gallery = await GalleryItem.find(query).sort({ eventDate: -1 });
  response.json({ gallery });
}

async function createGalleryItem(request, response) {
  if (!request.files?.length) return response.status(400).json({ message: 'Upload at least one gallery image.' });
  const images = await Promise.all(request.files.map(async (file) => ({
    ...(await uploadBuffer(file.buffer, 'sportsync-mu/gallery', file.mimetype)),
    alt: request.body.eventName || 'SportsSync MU gallery image'
  })));
  const galleryItem = await GalleryItem.create({ ...request.body, images, createdBy: request.user._id });
  await writeActivity(request.user._id, 'Gallery updated', 'GalleryItem', galleryItem._id, galleryItem.eventName);
  response.status(201).json({ galleryItem });
}

async function updateGalleryItem(request, response) {
  const galleryItem = await GalleryItem.findById(request.params.id);
  if (!galleryItem) return response.status(404).json({ message: 'Gallery item not found.' });
  Object.assign(galleryItem, request.body);
  if (request.files?.length) {
    const images = await Promise.all(request.files.map(async (file) => ({ ...(await uploadBuffer(file.buffer, 'sportsync-mu/gallery', file.mimetype)), alt: galleryItem.eventName })));
    galleryItem.images.push(...images);
  }
  await galleryItem.save();
  await writeActivity(request.user._id, 'Gallery updated', 'GalleryItem', galleryItem._id, galleryItem.eventName);
  response.json({ galleryItem });
}

async function deleteGalleryItem(request, response) {
  const galleryItem = await GalleryItem.findByIdAndDelete(request.params.id);
  if (!galleryItem) return response.status(404).json({ message: 'Gallery item not found.' });
  await writeActivity(request.user._id, 'Gallery item deleted', 'GalleryItem', galleryItem._id, galleryItem.eventName);
  response.status(204).end();
}

async function listAchievements(_request, response) {
  const achievements = await Achievement.find().sort({ achievedOn: -1, createdAt: -1 });
  response.json({ achievements });
}

async function createAchievement(request, response) {
  const image = request.file ? await uploadBuffer(request.file.buffer, 'sportsync-mu/achievements', request.file.mimetype) : undefined;
  const achievement = await Achievement.create({ ...request.body, ...(image ? { image } : {}), createdBy: request.user._id });
  await writeActivity(request.user._id, 'Achievement created', 'Achievement', achievement._id, achievement.title);
  response.status(201).json({ achievement });
}

async function updateAchievement(request, response) {
  const achievement = await Achievement.findById(request.params.id);
  if (!achievement) return response.status(404).json({ message: 'Achievement not found.' });
  Object.assign(achievement, request.body);
  if (request.file) achievement.image = await uploadBuffer(request.file.buffer, 'sportsync-mu/achievements', request.file.mimetype);
  await achievement.save();
  await writeActivity(request.user._id, 'Achievement updated', 'Achievement', achievement._id, achievement.title);
  response.json({ achievement });
}

async function deleteAchievement(request, response) {
  const achievement = await Achievement.findByIdAndDelete(request.params.id);
  if (!achievement) return response.status(404).json({ message: 'Achievement not found.' });
  await writeActivity(request.user._id, 'Achievement deleted', 'Achievement', achievement._id, achievement.title);
  response.status(204).end();
}

module.exports = {
  listCommittee, createCommitteeMember, updateCommitteeMember, deleteCommitteeMember,
  listEvents, createEvent, updateEvent, deleteEvent,
  listNotices, createNotice, updateNotice, deleteNotice,
  registerForEvent, listRegistrations, listMyRegistrations, updateRegistration,
  listGallery, createGalleryItem, updateGalleryItem, deleteGalleryItem,
  listAchievements, createAchievement, updateAchievement, deleteAchievement
};
