const ExcelJS = require('exceljs');

const exportDefinitions = {
  users: {
    title: 'Users',
    columns: [
      ['Name', 'name'], ['Email', 'email'], ['Student ID', 'studentId'], ['Department', 'department'],
      ['Phone', 'phone'], ['Batch', 'batch'], ['Session', 'session'], ['Status', 'status'], ['Joined Date', 'joinedAt']
    ]
  },
  members: {
    title: 'Members',
    columns: [
      ['Name', 'name'], ['Student ID', 'studentId'], ['Department', 'department'], ['Phone', 'phone'],
      ['Email', 'email'], ['Status', 'status'], ['Joined Date', 'joinedAt']
    ]
  },
  registrations: {
    title: 'Event Registrations',
    columns: [
      ['Student Name', 'studentName'], ['Student ID', 'studentId'], ['Department', 'department'], ['Phone', 'phone'],
      ['Event Name', 'eventName'], ['Registration Date', 'registrationDate'], ['Registration Status', 'registrationStatus'], ['Participation Status', 'participationStatus']
    ]
  },
  logins: {
    title: 'Login History',
    columns: [
      ['User Name', 'userName'], ['Email', 'email'], ['Student ID', 'studentId'], ['Login Time', 'loginTime'],
      ['IP Address', 'ipAddress'], ['Browser', 'browser'], ['Device', 'device'], ['Operating System', 'operatingSystem']
    ]
  },
  committee: {
    title: 'Executive Committee',
    columns: [
      ['Full Name', 'fullName'], ['Position', 'position'], ['Department', 'department'], ['Student ID', 'studentId'],
      ['Phone Number', 'phoneNumber'], ['Email', 'email'], ['Facebook Link', 'facebookLink'], ['LinkedIn Link', 'linkedInLink'], ['Short Bio', 'shortBio']
    ]
  },
  events: {
    title: 'Events',
    columns: [['Name', 'name'], ['Description', 'description'], ['Date', 'date'], ['End Date', 'endDate'], ['Category', 'category'], ['Location', 'location'], ['Capacity', 'capacity'], ['Status', 'status']]
  },
  notices: {
    title: 'Notices',
    columns: [['Title', 'title'], ['Text', 'text'], ['Category', 'category'], ['Published Date', 'publishedDate']]
  },
  gallery: {
    title: 'Gallery',
    columns: [['Event Name', 'eventName'], ['Event Description', 'eventDescription'], ['Event Date', 'eventDate'], ['Category', 'category'], ['Image Count', 'imageCount'], ['Created At', 'createdAt']]
  }
  ,
  achievements: {
    title: 'Achievements',
    columns: [['Title', 'title'], ['Summary', 'summary'], ['Sport', 'sport'], ['Award Level', 'awardLevel'], ['Achieved On', 'achievedOn'], ['Created At', 'createdAt']]
  }
};

function formatValue(value) {
  if (value instanceof Date) return value.toISOString();
  return value ?? '';
}

async function sendExcel(response, type, records) {
  const definition = exportDefinitions[type];
  if (!definition) throw Object.assign(new Error('Unsupported export type.'), { statusCode: 404 });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SportsSync MU';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet(definition.title);
  sheet.columns = definition.columns.map(([header, key]) => ({ header, key, width: Math.max(header.length + 4, 20) }));
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1D3A' } };
  records.forEach((record) => {
    const row = {};
    definition.columns.forEach(([, key]) => { row[key] = formatValue(record[key]); });
    sheet.addRow(row);
  });
  sheet.autoFilter = `A1:${String.fromCharCode(64 + definition.columns.length)}1`;
  response.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  response.setHeader('Content-Disposition', `attachment; filename="sportsync-${type}-${new Date().toISOString().slice(0, 10)}.xlsx"`);
  await workbook.xlsx.write(response);
  response.end();
}

module.exports = { sendExcel };
