require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase } = require('../server/config/database');
const Event = require('../server/models/Event');
const EventRegistration = require('../server/models/EventRegistration');

async function migrate() {
  await connectDatabase();
  const events = await Event.find().select('_id capacity').lean();
  for (const event of events) {
    const confirmedCount = await EventRegistration.countDocuments({
      event: event._id, registrationStatus: { $in: ['Pending', 'Confirmed'] }
    });
    await Event.updateOne({ _id: event._id }, { $set: { confirmedCount } });
  }
  await mongoose.disconnect();
  console.log(`Updated capacity counters for ${events.length} events.`);
}

migrate().catch(async (error) => {
  console.error('Event capacity migration failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
