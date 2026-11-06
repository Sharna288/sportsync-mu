const mongoose = require('mongoose');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const User = require('../models/User');

function eventWindow(event) {
  const start = new Date(event.date);
  // Existing events without an end date are treated as one-hour events.
  const end = event.endDate ? new Date(event.endDate) : new Date(start.getTime() + 60 * 60 * 1000);
  return { start, end };
}

async function registerForEvent(user, eventId) {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const event = await Event.findById(eventId).session(session);
      if (!event || event.status !== 'Open') {
        const error = new Error('This event is not open for registration.'); error.statusCode = 404; throw error;
      }
      if (await EventRegistration.exists({ user: user._id, event: event._id }).session(session)) {
        const error = new Error('You are already registered for this event.'); error.statusCode = 409; throw error;
      }

      const { start, end } = eventWindow(event);
      const activeRegistrations = await EventRegistration.find({ user: user._id, registrationStatus: { $in: ['Pending', 'Confirmed', 'Waitlisted'] } }).select('event').session(session);
      const otherEvents = await Event.find({ _id: { $in: activeRegistrations.map((item) => item.event) } }).session(session);
      const overlap = otherEvents.find((other) => {
        const otherWindow = eventWindow(other);
        return start < otherWindow.end && otherWindow.start < end;
      });
      if (overlap) {
        const error = new Error(`This event overlaps with ${overlap.name}.`); error.statusCode = 409; throw error;
      }

      // The conditional write is the capacity lock: concurrent transactions cannot reserve
      // the final seat past capacity. The transaction retries on write conflicts.
      const slot = await Event.findOneAndUpdate(
        { _id: event._id, status: 'Open', $expr: { $lt: ['$confirmedCount', '$capacity'] } },
        { $inc: { confirmedCount: 1 } }, { new: true, session }
      );
      if (!slot) {
        // Serialize waitlist placement with a cancellation that may be releasing the last seat.
        // The write forces a transaction retry if a cancellation updated this event concurrently.
        const stillOpen = await Event.updateOne({ _id: event._id, status: 'Open' }, { $inc: { registrationRevision: 1 } }, { session });
        if (!stillOpen.matchedCount) {
          const error = new Error('This event is no longer open for registration.'); error.statusCode = 404; throw error;
        }
      }
      const registration = await EventRegistration.create([{
        user: user._id, event: event._id, studentName: user.name, studentId: user.studentId,
        department: user.department, phone: user.phone, eventName: event.name,
        registrationStatus: slot ? 'Pending' : 'Waitlisted'
      }], { session });
      await User.updateOne({ _id: user._id }, { $addToSet: { registeredEvents: event._id } }, { session });
      result = registration[0];
    });
  } finally {
    await session.endSession();
  }
  return result;
}

async function setRegistrationStatus(registrationId, status) {
  const session = await mongoose.startSession();
  let updated;
  let promotedRegistration;
  try {
    await session.withTransaction(async () => {
      const registration = await EventRegistration.findById(registrationId).session(session);
      if (!registration) return;
      const allowedTransitions = {
        Pending: ['Confirmed', 'Cancelled'],
        Confirmed: ['Cancelled'],
        Waitlisted: ['Confirmed', 'Cancelled'],
        Cancelled: []
      };
      if (status !== registration.registrationStatus && !allowedTransitions[registration.registrationStatus]?.includes(status)) {
        const error = new Error(`Registration cannot transition from ${registration.registrationStatus} to ${status}.`); error.statusCode = 409; throw error;
      }
      const event = await Event.findById(registration.event).session(session);
      if (!event) { registration.registrationStatus = status; await registration.save({ session }); updated = registration; return; }

      if (status === 'Cancelled' && ['Pending', 'Confirmed'].includes(registration.registrationStatus)) {
        registration.registrationStatus = 'Cancelled';
        await registration.save({ session });
        const next = await EventRegistration.findOne({ event: event._id, registrationStatus: 'Waitlisted' }).sort({ createdAt: 1, _id: 1 }).session(session);
        if (next) {
          next.registrationStatus = 'Confirmed';
          await next.save({ session });
          promotedRegistration = next;
        } else {
          await Event.updateOne({ _id: event._id, confirmedCount: { $gt: 0 } }, { $inc: { confirmedCount: -1 } }, { session });
        }
        await User.updateOne({ _id: registration.user }, { $pull: { registeredEvents: event._id } }, { session });
        updated = registration;
        return;
      }
      if (status === 'Confirmed' && registration.registrationStatus === 'Waitlisted') {
        const slot = await Event.findOneAndUpdate(
          { _id: event._id, $expr: { $lt: ['$confirmedCount', '$capacity'] } },
          { $inc: { confirmedCount: 1 } }, { new: true, session }
        );
        if (!slot) { const error = new Error('No event capacity is available to confirm this waitlisted registration.'); error.statusCode = 409; throw error; }
      }
      if (status === 'Cancelled' && registration.registrationStatus === 'Waitlisted') {
        await User.updateOne({ _id: registration.user }, { $pull: { registeredEvents: event._id } }, { session });
      }
      registration.registrationStatus = status;
      await registration.save({ session });
      updated = registration;
    });
  } finally {
    await session.endSession();
  }
  return { registration: updated, promotedRegistration };
}

module.exports = { eventWindow, registerForEvent, setRegistrationStatus };
