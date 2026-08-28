require('dotenv').config();
const { connectDatabase } = require('../server/config/database');
const CommitteeMember = require('../server/models/CommitteeMember');
const Event = require('../server/models/Event');
const Notice = require('../server/models/Notice');
const Achievement = require('../server/models/Achievement');

async function seedClubContent() {
  await connectDatabase();
  const committee = [
    ['Tanvir Ahmed', 'President', 'CSE', '232-115-001', '+880 1712-345678', 'tanvir.ahmed@metrouni.edu.bd', 'Leading the club with an inclusive, athlete-first approach.'],
    ['Nusrat Jahan', 'General Secretary', 'BBA', '232-115-002', '+880 1812-345678', 'nusrat.jahan@metrouni.edu.bd', 'Coordinating club operations and the student sports community.'],
    ['Ishrat Jahan', 'Event Secretary', 'EEE', '232-115-003', '+880 1912-345678', 'ishrat.jahan@metrouni.edu.bd', 'Designing smooth, memorable experiences for every event.'],
    ['Safa Ahmed', 'Vice President', 'English', '232-115-004', '+880 1612-345678', 'safa.ahmed@metrouni.edu.bd', 'Supporting members and building stronger teams across campus.'],
    ['Rafi Mahmud', 'TreasureSr', 'BBA', '232-115-005', '+880 1512-345678', 'rafi.mahmud@metrouni.edu.bd', 'Managing club resources with transparency and care.'],
    ['Nabila Khan', 'Media and Communication Secretary', 'CSE', '232-115-006', '+880 1312-345678', 'nabila.khan@metrouni.edu.bd', 'Sharing the stories, wins, and energy of MU sports.']
  ];
  for (let index = 0; index < committee.length; index += 1) {
    const [fullName, position, department, studentId, phoneNumber, email, shortBio] = committee[index];
    await CommitteeMember.findOneAndUpdate({ studentId }, { fullName, position, department, studentId, phoneNumber, email, shortBio, sortOrder: index }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  const events = [
    ['Inter-Department Cricket Tournament', 'Show your skills and play for your department in the biggest tournament of the semester.', '2026-08-18', 'Cricket'],
    ['MU Football League 2026', 'Bring your team together for a season of competitive matches, pride, and campus glory.', '2026-08-28', 'Football'],
    ["Freshers' Futsal Cup", 'New to MU? Meet teammates, make memories, and kick off your university sports journey.', '2026-09-05', 'Futsal']
  ];
  for (const [name, description, date, category] of events) {
    await Event.findOneAndUpdate({ name }, { name, description, date: new Date(date), category, status: 'Open', capacity: 100 }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  const notices = [
    ['Football League fixture has been announced', 'Please review the official schedule before your first match and coordinate with your captain.', 'Event Update'],
    ['Call for student sports volunteers', 'Help make the Inter-Department Cricket Tournament a smooth and memorable experience.', 'Club Update'],
    ['MU wins at Sylhet University Games', 'Congratulations to every athlete who represented Metropolitan University with pride.', 'Achievement']
  ];
  for (const [title, text, category] of notices) {
    await Notice.findOneAndUpdate({ title }, { title, text, category }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  const achievements = [
    ['MU wins at Sylhet University Games', 'Our student-athletes represented Metropolitan University with determination and teamwork.', 'Multi-sport', 'University Games', '2026-07-30'],
    ['Inter-Department Cricket Champions', 'A memorable season of discipline, teamwork, and competitive cricket.', 'Cricket', 'Campus Championship', '2026-06-18']
  ];
  for (const [title, summary, sport, awardLevel, achievedOn] of achievements) {
    await Achievement.findOneAndUpdate({ title }, { title, summary, sport, awardLevel, achievedOn: new Date(achievedOn) }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log('Sample club content is ready.');
  process.exit(0);
}

seedClubContent().catch((error) => { console.error(error); process.exit(1); });
