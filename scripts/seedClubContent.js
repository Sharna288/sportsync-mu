require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase } = require('../server/config/database');
const CommitteeMember = require('../server/models/CommitteeMember');
const Event = require('../server/models/Event');
const Notice = require('../server/models/Notice');
const Achievement = require('../server/models/Achievement');

async function seedClubContent() {
  await connectDatabase();
  const committee = [
    ['Dr. Toqfique Rahman Chowdhury', 'Chief Patron', 'Administration', 'PATRON-01', '+880 1700-000000', 'patron1@metrouni.edu.bd', 'Founding patron of the club and strong supporter of student sports.', 'Patrons'],
    ['Tanwir M. O. Rahman Chowdhury', 'Patron', 'Administration', 'PATRON-02', '+880 1800-000000', 'patron2@metrouni.edu.bd', 'Campus sports advocate and generous patron of the club.', 'Patrons'],
    ['Professor Mohammad Ishrat Ibne Ismail', 'Chief Adviser', 'Academic', 'ADVISER-01', '+880 1900-000000', 'adviser1@metrouni.edu.bd', 'Academic mentor and guiding adviser for the sports club.', 'Advisors'],
    ['Professor Dr. Mohammad Jamal Uddin', 'Adviser', 'Academic', 'ADVISER-02', '+880 1600-000000', 'adviser2@metrouni.edu.bd', 'Advising on student leadership and sporting development.', 'Advisors'],
    ['KH. Md. Rajin Saleh Alam', 'Adviser', 'Academic', 'ADVISER-03', '+880 1700-000001', 'adviser3@metrouni.edu.bd', 'Supporting strategic growth and club development.', 'Advisors'],
    ['Rishad Amin Pulok', 'Adviser', 'Academic', 'ADVISER-04', '+880 1700-000002', 'adviser4@metrouni.edu.bd', 'Encouraging student engagement in university sports.', 'Advisors'],
    ['MZ Fozle Rabby', 'Student Adviser', 'Academic', 'ADVISER-05', '+880 1700-000003', 'adviser5@metrouni.edu.bd', 'Student-side adviser helping connect members and leadership.', 'Advisors'],
    ['Sultanul Arifin Emon', 'Student Adviser', 'Academic', 'ADVISER-06', '+880 1700-000004', 'adviser6@metrouni.edu.bd', 'Mentoring the next generation of sports leaders.', 'Advisors'],
    ['Abu Sufian', 'President', 'CSE - 57', 'EXEC-001', '+880 1741-197388', 'abu.sufian@metrouni.edu.bd', 'Leading the club with a strong vision for student sports.', 'Executive Committee'],
    ['Shahriyar Rifat', 'General Secretary', 'CSE - 58', 'EXEC-002', '+880 1308-893939', 'shahriyar.rifat@metrouni.edu.bd', 'Coordinating club operations and communications.', 'Executive Committee'],
    ['Abdul Basit Jahid', 'Vice-President', 'BBA', 'EXEC-003', '+880 1797-915389', 'abdul.basit@metrouni.edu.bd', 'Helping drive club growth and member support.', 'Executive Committee'],
    ['Faiaz Mahmud', 'Vice-President', 'BBA', 'EXEC-004', '+880 1302-701599', 'faiaz.mahmud@metrouni.edu.bd', 'Supporting club initiatives and member engagement.', 'Executive Committee'],
    ['Tahsin Ahmed', 'Joint Secretary', 'CSE - 59', 'EXEC-005', '+880 1334-409618', 'tahsin.ahmed@metrouni.edu.bd', 'Supporting executive coordination and member communication.', 'Executive Committee'],
    ['Imon Islam', 'Joint Secretary', 'BBA', 'EXEC-006', '+880 1747-966046', 'imon.islam@metrouni.edu.bd', 'Helping organize club activity and team planning.', 'Executive Committee'],
    ['Adnan Wahdi', 'Treasurer', 'CSE - 59', 'EXEC-007', '+880 1724-926802', 'adnan.wahdi@metrouni.edu.bd', 'Managing club resources and financial planning.', 'Executive Committee'],
    ['Abdullah Jabid', 'Organizing Secretary', 'CSE - 58', 'EXEC-008', '+880 1317-242586', 'abdullah.jabid@metrouni.edu.bd', 'Planning and coordinating club events and logistics.', 'Executive Committee'],
    ['Chaity Upadhyay', 'Organizing Secretary', 'CSE - 59', 'EXEC-009', '+880 1313-638093', 'chaity.upadhyay@metrouni.edu.bd', 'Helping organize event planning and team execution.', 'Executive Committee'],
    ['Saiful Islam', 'Organizing Secretary', 'CSE - 59', 'EXEC-010', '+880 1607-896330', 'saiful.islam@metrouni.edu.bd', 'Organizing schedules, volunteers, and event support.', 'Executive Committee'],
    ['Md. Salman', 'Organizing Secretary', 'CSE - 59', 'EXEC-011', '+880 1737-599603', 'md.salman@metrouni.edu.bd', 'Supporting smooth execution of club programs and events.', 'Executive Committee'],
    ['Sodrul Hasan Sohi', 'Office Secretary', 'CSE - 60', 'EXEC-012', '+880 1316-586392', 'sodrul.sohi@metrouni.edu.bd', 'Managing club documentation and internal records.', 'Executive Committee'],
    ['Md. Ismail Hossain', 'Office Secretary', 'CSE - 60', 'EXEC-013', '+880 1869-518682', 'ismail.hossain@metrouni.edu.bd', 'Helping maintain office coordination and documentation.', 'Executive Committee'],
    ['Shahiduzzaman Shahid', 'Office Secretary', 'Department of English', 'EXEC-014', '+880 1748-600022', 'shahiduzzaman.shahid@metrouni.edu.bd', 'Supporting communication and office operations.', 'Executive Committee'],
    ['Sharna Akther', 'Office Secretary', 'CSE - 59', 'EXEC-015', '+880 1707-180004', 'sharna.akther@metrouni.edu.bd', 'Supporting internal club communication and coordination.', 'Executive Committee'],
    ['Ishrath Mahzhabin Khan', 'Office Secretary', 'CSE - 59', 'EXEC-016', '+880 1602-20721', 'ishrath.khan@metrouni.edu.bd', 'Supporting administrative coordination and member support.', 'Executive Committee'],
    ['Miftahur Rahman Omi', 'Logistics Secretary', 'CSE', 'EXEC-017', '+880 1887-457293', 'miftahur.omi@metrouni.edu.bd', 'Handling logistics and coordination for club activities.', 'Executive Committee'],
    ['Mifrat Hussain Chahat', 'Public Relation Secretary', 'Law Department', 'EXEC-018', '+880 1761-054775', 'mifrat.chahat@metrouni.edu.bd', 'Managing communication with members and stakeholders.', 'Executive Committee'],
    ['Tajul Islam', 'Press Secretary', 'BBA Department', 'EXEC-019', '+880 1316-161529', 'tajul.islam@metrouni.edu.bd', 'Supporting club media and press outreach.', 'Executive Committee'],
    ['Mahiyan Noor Mahi', 'Press Secretary', 'CSE', 'EXEC-020', '+880 1756-510942', 'mahiyan.mahi@metrouni.edu.bd', 'Contributing to club media, updates, and communication.', 'Executive Committee'],
    ['Samir Ahmed', 'Executive for Design', 'CSE', 'EXEC-021', '+880 1798-414050', 'samir.ahmed@metrouni.edu.bd', 'Leading design and creative branding for club initiatives.', 'Executive Committee'],
    ['Rahat Hossain', 'Executive for Design', 'CSE', 'EXEC-022', '+880 1961-686738', 'rahat.hossain@metrouni.edu.bd', 'Supporting club design, branding, and visual content.', 'Executive Committee'],
    ['Ahmed Muhtasim Labib', 'Head of Esports Wing', 'CSE - 60', 'EXEC-023', '+880 1307-663761', 'ahmed.labib@metrouni.edu.bd', 'Leading the club’s esports initiatives and activities.', 'Executive Committee'],
    ['Mazharul Islam Tahmid', 'Head of Esports Wing', 'CSE - 58', 'EXEC-024', '+880 1721-585009', 'mazharul.tahmid@metrouni.edu.bd', 'Leading the club’s esports initiatives and activities.', 'Executive Committee'],
    ['Masrura Balayet Chowdhury', 'Core Executive Lead', 'EEE', 'EXEC-025', '+880 1796-764327', 'masrura.chowdhury@metrouni.edu.bd', 'Guiding the core executive team and strategic plans.', 'Executive Committee'],
    ['Mansur Rahman Manna', 'Volunteer Coordinator', 'CSE - 62', 'EXEC-026', '+880 1614-037970', 'mansur.manna@metrouni.edu.bd', 'Coordinating volunteers and event support.', 'Executive Committee'],
    ['Shamsunnahar Nupur', 'Volunteer Coordinator', 'CSE - 62', 'EXEC-027', '+880 1855-403533', 'nupur@metrouni.edu.bd', 'Helping with volunteer scheduling and support.', 'Executive Committee'],
    ['Sadia Begum', 'Volunteer Coordinator', 'CSE - 62', 'EXEC-028', '+880 1612-359602', 'sadia.begum@metrouni.edu.bd', 'Supporting volunteer recruitment and coordination.', 'Executive Committee'],
    ['Mubarrat Rahman', 'Volunteer Coordinator', 'CSE - 62', 'EXEC-029', '+880 1603-165252', 'mubarrat.rahman@metrouni.edu.bd', 'Helping coordinate volunteers and field operations.', 'Executive Committee'],
    ['Anika Anjum', 'Volunteer Coordinator', 'CSE - 59', 'EXEC-030', '+880 1754-753230', 'anika.anjum@metrouni.edu.bd', 'Coordinating volunteers and event support.', 'Executive Committee'],
    ['Sunjida Siddiqua', 'Female Event Coordinator', 'CSE - 59', 'EXEC-031', '+880 1750-507652', 'sunjida.siddiqua@metrouni.edu.bd', 'Supporting female participation and event engagement.', 'Executive Committee'],
    ['Fatiha Farijana', 'Female Event Coordinator', 'CSE - 60', 'EXEC-032', '+880 1621-018074', 'fatiha.farijana@metrouni.edu.bd', 'Helping drive female participation and event planning.', 'Executive Committee'],
    ['Farida Rahman Julie', 'Female Event Coordinator', 'CSE - 60', 'EXEC-033', '+880 1719-649395', 'farida.julie@metrouni.edu.bd', 'Supporting women’s participation and event coordination.', 'Executive Committee'],
    ['Syed Hassan', 'Event Coordinator', 'CSE - 59', 'EXEC-034', '+880 1957-636327', 'syed.hassan@metrouni.edu.bd', 'Shaping event planning and club activities.', 'Executive Committee']
  ];
  for (let index = 0; index < committee.length; index += 1) {
    const [fullName, position, department, studentId, phoneNumber, email, shortBio, category] = committee[index];
    const existing = await CommitteeMember.findOne({ studentId });
    if (!existing) {
      await CommitteeMember.create({ fullName, position, department, studentId, phoneNumber, email, shortBio, category, sortOrder: index });
      continue;
    }

    const values = { fullName, position, department, phoneNumber, email, shortBio, category, sortOrder: index };
    let changed = false;
    Object.entries(values).forEach(([field, value]) => {
      if (existing[field] === undefined || existing[field] === null || existing[field] === '') {
        existing[field] = value;
        changed = true;
      }
    });
    if (changed) await existing.save();
  }
  const events = [
    ['Inter-Department Cricket Tournament', 'Show your skills and play for your department in the biggest tournament of the semester.', '2026-08-18', 'Cricket'],
    ['MU Football League 2026', 'Bring your team together for a season of competitive matches, pride, and campus glory.', '2026-08-28', 'Football'],
    ["Freshers' Futsal Cup", 'New to MU? Meet teammates, make memories, and kick off your university sports journey.', '2026-09-05', 'Futsal'],
    ['Women’s Football Friendly', 'A friendly showcase encouraging wider student participation and competitive spirit.', '2026-09-12', 'Football'],
    ['Annual Indoor Badminton Championship', 'A fast-paced challenge for students looking to test precision, agility, and composure.', '2026-09-18', 'Badminton'],
    ['Campus Sports Talent Hunt', 'A broad platform for students to discover and showcase their sporting potential.', '2026-09-26', 'Multi-sport']
  ];
  for (const [name, description, date, category] of events) {
    await Event.findOneAndUpdate({ name }, { name, description, date: new Date(date), category, status: 'Open', capacity: 100 }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  const notices = [
    ['Football League fixture has been announced', 'Please review the official schedule before your first match and coordinate with your captain.', 'Event Update'],
    ['Call for student sports volunteers', 'Help make the Inter-Department Cricket Tournament a smooth and memorable experience.', 'Club Update'],
    ['MU wins at Sylhet University Games', 'Congratulations to every athlete who represented Metropolitan University with pride.', 'Achievement'],
    ['Registration for badminton trials is open', 'Interested students can submit their details and attend the selection session this week.', 'Tryout'],
    ['New club membership briefing session', 'All new members are encouraged to attend the information session for training and event participation.', 'Club Update']
  ];
  for (const [title, text, category] of notices) {
    await Notice.findOneAndUpdate({ title }, { title, text, category }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  const achievements = [
    ['MU wins at Sylhet University Games', 'Our student-athletes represented Metropolitan University with determination and teamwork.', 'Multi-sport', 'University Games', '2026-07-30'],
    ['Inter-Department Cricket Champions', 'A memorable season of discipline, teamwork, and competitive cricket.', 'Cricket', 'Campus Championship', '2026-06-18'],
    ['Women’s Football Initiative Celebrated', 'The club organized a successful friendly football exhibition promoting participation and unity.', 'Football', 'Campus Initiative', '2026-08-10'],
    ['Badminton Excellence Week Highlights', 'Students demonstrated high-level skill and sportsmanship across the annual tournament.', 'Badminton', 'Club Showcase', '2026-08-12']
  ];
  for (const [title, summary, sport, awardLevel, achievedOn] of achievements) {
    await Achievement.findOneAndUpdate({ title }, { title, summary, sport, awardLevel, achievedOn: new Date(achievedOn) }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log('Sample club content is ready.');
}

if (require.main === module) {
  (async () => {
    try {
      await seedClubContent();
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  })();
}

module.exports = { seedClubContent };
