const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Root ফোল্ডারে থাকা .env লোড করার জন্য Path সেট করা হয়েছে
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') }); 

// একই ফোল্ডারে (server/models) থাকা Member Model ইম্পোর্ট করা হলো
const Member = require('./Member'); 

const membersData = [
  // --- ADVISERS & PATRONS ---
  { name: "Dr. Toqfique Rahman Chowdhury", designation: "Chief Patron", department: "", mobile: "", category: "Adviser", priorityOrder: 1 },
  { name: "Tanwir M. O. Rahman Chowdhury", designation: "Patron", department: "", mobile: "", category: "Adviser", priorityOrder: 2 },
  { name: "Professor Mohammad Ishrat Ibne Ismail", designation: "Chief Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 3 },
  { name: "Professor Dr. Mohammad Jamal Uddin", designation: "Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 4 },
  { name: "KH. Md. Rajin Saleh Alam", designation: "Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 5 },
  { name: "Rishad Amin Pulok", designation: "Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 6 },
  { name: "MZ Fozle Rabby", designation: "Student Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 7 },
  { name: "Sultanul Arifin Emon", designation: "Student Adviser", department: "", mobile: "", category: "Adviser", priorityOrder: 8 },

  // --- EXECUTIVE COMMITTEE ---
  { name: "Abu Sufian", designation: "President", department: "CSE - 57", mobile: "01741197388", category: "Executive", priorityOrder: 10 },
  { name: "Shahriyar Rifat", designation: "General Secretary", department: "CSE - 58", mobile: "01308893939", category: "Executive", priorityOrder: 11 },
  { name: "Abdul Basit Jahid", designation: "Vice-President", department: "BBA", mobile: "01797915389", category: "Executive", priorityOrder: 12 },
  { name: "Faiaz Mahmud", designation: "Vice-President", department: "BBA", mobile: "01302701599", category: "Executive", priorityOrder: 13 },
  { name: "Tahsin Ahmed", designation: "Joint Secretary", department: "CSE - 59", mobile: "01334409618", category: "Executive", priorityOrder: 14 },
  { name: "Imon Islam", designation: "Joint Secretary", department: "BBA", mobile: "01747966046", category: "Executive", priorityOrder: 15 },
  { name: "Adnan Wahdi", designation: "Treasurer", department: "CSE - 59", mobile: "01724926802", category: "Executive", priorityOrder: 16 },

  // --- SECRETARIES & COORDINATORS ---
  { name: "Abdullah Jabid", designation: "Organizing Secretary", department: "CSE - 58", mobile: "01317242586", category: "Secretary & Coordinator", priorityOrder: 20 },
  { name: "Chaity Upadhyay", designation: "Organizing Secretary", department: "CSE - 59", mobile: "01313638093", category: "Secretary & Coordinator", priorityOrder: 21 },
  { name: "Saiful Islam", designation: "Organizing Secretary", department: "CSE - 59", mobile: "01607896330", category: "Secretary & Coordinator", priorityOrder: 22 },
  { name: "Md. Salman", designation: "Organizing Secretary", department: "CSE - 59", mobile: "01737599603", category: "Secretary & Coordinator", priorityOrder: 23 },
  { name: "Sodrul Hasan Sohi", designation: "Office Secretary", department: "CSE - 60", mobile: "01316586392", category: "Secretary & Coordinator", priorityOrder: 24 },
  { name: "Md. Ismail Hossain", designation: "Office Secretary", department: "CSE - 60", mobile: "01869518682", category: "Secretary & Coordinator", priorityOrder: 25 },
  { name: "Shahiduzzaman Shahid", designation: "Office Secretary", department: "Department of English", mobile: "01748600022", category: "Secretary & Coordinator", priorityOrder: 26 },
  { name: "Sharna Akther", designation: "Office Secretary", department: "CSE - 59", mobile: "01707180004", category: "Secretary & Coordinator", priorityOrder: 27 },
  { name: "Ishrath Mahzhabin Khan", designation: "Office Secretary", department: "CSE - 59", mobile: "0160220721", category: "Secretary & Coordinator", priorityOrder: 28 },
  { name: "Miftahur Rahman Omi", designation: "Logistics Secretary", department: "CSE", mobile: "01887457293", category: "Secretary & Coordinator", priorityOrder: 29 },
  { name: "Mifrat Hussain Chahat", designation: "Public Relation Secretary", department: "Law Department", mobile: "01761054775", category: "Secretary & Coordinator", priorityOrder: 30 },
  { name: "Tajul Islam", designation: "Press Secretary", department: "BBA Department", mobile: "01316161529", category: "Secretary & Coordinator", priorityOrder: 31 },
  { name: "Mahiyan Noor Mahi", designation: "Press Secretary", department: "CSE", mobile: "01756510942", category: "Secretary & Coordinator", priorityOrder: 32 },
  { name: "Samir Ahmed", designation: "Executive for Design", department: "CSE", mobile: "01798414050", category: "Secretary & Coordinator", priorityOrder: 33 },
  { name: "Rahat Hossain", designation: "Executive for Design", department: "CSE", mobile: "01961686738", category: "Secretary & Coordinator", priorityOrder: 34 },
  { name: "Ahmed Muhtasim Labib", designation: "Head of Esports Wing", department: "CSE - 60", mobile: "01307663761", category: "Secretary & Coordinator", priorityOrder: 35 },
  { name: "Mazharul Islam Tahmid", designation: "Head of Esports Wing", department: "CSE - 58", mobile: "01721585009", category: "Secretary & Coordinator", priorityOrder: 36 },
  { name: "Masrura Balayet Chowdhury", designation: "Core Executive Lead", department: "EEE", mobile: "01796764327", category: "Secretary & Coordinator", priorityOrder: 37 },
  { name: "Mansur Rahman Manna", designation: "Volunteer Coordinator", department: "CSE - 62", mobile: "01614037970", category: "Secretary & Coordinator", priorityOrder: 38 },
  { name: "Shamsunnahar Nupur", designation: "Volunteer Coordinator", department: "CSE - 62", mobile: "01855403533", category: "Secretary & Coordinator", priorityOrder: 39 },
  { name: "Sadia Begum", designation: "Volunteer Coordinator", department: "CSE - 62", mobile: "01612359602", category: "Secretary & Coordinator", priorityOrder: 40 },
  { name: "Mubarrat Rahman", designation: "Volunteer Coordinator", department: "CSE - 62", mobile: "01603165252", category: "Secretary & Coordinator", priorityOrder: 41 },
  { name: "Anika Anjum", designation: "Volunteer Coordinator", department: "CSE - 59", mobile: "01754753230", category: "Secretary & Coordinator", priorityOrder: 42 },
  { name: "Sunjida Siddiqua", designation: "Female Event Coordinator", department: "CSE - 59", mobile: "01750507652", category: "Secretary & Coordinator", priorityOrder: 43 },
  { name: "Fatiha Farijana", designation: "Female Event Coordinator", department: "CSE - 60", mobile: "01621018074", category: "Secretary & Coordinator", priorityOrder: 44 },
  { name: "Farida Rahman Julie", designation: "Female Event Coordinator", department: "CSE - 60", mobile: "01719649395", category: "Secretary & Coordinator", priorityOrder: 45 },
  { name: "Syed Hassan", designation: "Event Coordinator", department: "CSE - 59", mobile: "01957636327", category: "Secretary & Coordinator", priorityOrder: 46 }
];

const seedDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI;
    if (!dbUri) {
      console.error("Error: MONGODB_URI is undefined. Check your .env path!");
      process.exit(1);
    }

    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(dbUri);
    console.log("Database connected successfully!");

    await Member.deleteMany({});
    console.log("Cleared existing members.");

    await Member.insertMany(membersData);
    console.log("All MU Sports Club members added successfully!");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Database Seeding Failed:", error);
    process.exit(1);
  }
};

seedDB();