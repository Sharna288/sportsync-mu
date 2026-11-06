const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const { createApp } = require('../server/app');
const User = require('../server/models/User');
const Event = require('../server/models/Event');
const EventRegistration = require('../server/models/EventRegistration');

jest.setTimeout(120000);

let replicaSet;
let app;
let student;
let student2;
let teacher;
let admin;
const tokenFor = (user) => jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);
const studentToken = () => tokenFor(student);
const teacherToken = () => tokenFor(teacher);
const adminToken = () => tokenFor(admin);

async function makeUser(overrides = {}) {
  const n = Math.random().toString(36).slice(2, 10);
  return User.create({ name: `Test ${n}`, email: `${n}@example.edu`, password: 'TestPassword123', phone: '0123456789', studentId: n, department: 'CSE', batch: '62', session: '2025-26', status: 'Approved', ...overrides });
}

async function makeEvent(overrides = {}) {
  return Event.create({ name: 'Test Cup', description: 'Integration test event', date: new Date('2030-06-01T10:00:00Z'), endDate: new Date('2030-06-01T11:00:00Z'), category: 'Cricket', location: 'Field', capacity: 10, status: 'Open', createdBy: teacher._id, ...overrides });
}

beforeAll(async () => {
  process.env.JWT_SECRET = 'integration-test-secret';
  replicaSet = await MongoMemoryReplSet.create({ binary: { version: '7.0.14', downloadDir: path.resolve(__dirname, '..', '.cache', 'mongodb-binaries') }, replSet: { count: 1 } });
  process.env.MONGODB_URI = replicaSet.getUri();
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 30000 });
  await mongoose.connection.db.admin().ping();
  app = createApp();
  student = await makeUser();
  student2 = await makeUser();
  teacher = await makeUser({ role: 'teacher' });
  admin = await makeUser({ role: 'admin' });
});

afterEach(async () => {
  await Promise.all([Event.deleteMany({}), EventRegistration.deleteMany({})]);
  await User.updateMany({}, { $set: { registeredEvents: [] } });
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replicaSet) await replicaSet.stop();
});

describe('event registration and role integration', () => {
  test('rejects unauthenticated access to member registrations', async () => {
    const response = await request(app).get('/api/registrations/mine');
    expect(response.status).toBe(401);
  });

  test('public student signup cannot assign a privileged role', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Signup Student', email: 'signup@example.edu', password: 'Password123', phone: '0123', studentId: 'SIGNUP1', department: 'CSE', batch: '62', session: '2025-26', role: 'admin'
    });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('member');
  });

  test('student cannot create events while a teacher can create one', async () => {
    const eventData = { name: 'Teacher Cup', description: 'Organized event', date: '2030-06-01T10:00:00Z', endDate: '2030-06-01T11:00:00Z', category: 'Football', capacity: 5 };
    expect((await request(app).post('/api/events').set('Authorization', `Bearer ${studentToken()}`).send(eventData)).status).toBe(403);
    expect((await request(app).post('/api/events').set('Authorization', `Bearer ${teacherToken()}`).send(eventData)).status).toBe(201);
  });

  test('student can reserve a seat while capacity is available', async () => {
    const event = await makeEvent({ capacity: 2 });
    const response = await request(app).post(`/api/events/${event._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    expect(response.status).toBe(201);
    expect(response.body.registration.registrationStatus).toBe('Pending');
    expect((await Event.findById(event._id)).confirmedCount).toBe(1);
  });

  test('prevents duplicate registration', async () => {
    const event = await makeEvent();
    const url = `/api/events/${event._id}/register`;
    expect((await request(app).post(url).set('Authorization', `Bearer ${studentToken()}`)).status).toBe(201);
    expect((await request(app).post(url).set('Authorization', `Bearer ${studentToken()}`)).status).toBe(409);
  });

  test('places an eligible student on the waitlist when event capacity is full', async () => {
    const event = await makeEvent({ capacity: 1 });
    await EventRegistration.create({ user: student._id, event: event._id, studentName: student.name, studentId: student.studentId, department: student.department, phone: student.phone, eventName: event.name, registrationStatus: 'Confirmed' });
    await Event.updateOne({ _id: event._id }, { confirmedCount: 1 });
    const response = await request(app).post(`/api/events/${event._id}/register`).set('Authorization', `Bearer ${tokenFor(student2)}`);
    expect(response.status).toBe(201);
    expect(response.body.registration.registrationStatus).toBe('Waitlisted');
  });

  test('simultaneous registrations cannot reserve more than the final available seat', async () => {
    const event = await makeEvent({ capacity: 1 });
    const url = `/api/events/${event._id}/register`;
    const [first, second] = await Promise.all([
      request(app).post(url).set('Authorization', `Bearer ${studentToken()}`),
      request(app).post(url).set('Authorization', `Bearer ${tokenFor(student2)}`)
    ]);
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect([first.body.registration.registrationStatus, second.body.registration.registrationStatus].sort()).toEqual(['Pending', 'Waitlisted']);
    expect((await Event.findById(event._id)).confirmedCount).toBe(1);
  });

  test('rejects overlapping event registration', async () => {
    const first = await makeEvent({ name: 'Morning match' });
    const second = await makeEvent({ name: 'Overlapping match', date: new Date('2030-06-01T10:30:00Z'), endDate: new Date('2030-06-01T11:30:00Z') });
    await request(app).post(`/api/events/${first._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    const response = await request(app).post(`/api/events/${second._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/overlaps/i);
  });

  test('allows adjacent non-overlapping event windows', async () => {
    const first = await makeEvent({ name: 'First', date: new Date('2030-06-01T10:00:00Z'), endDate: new Date('2030-06-01T11:00:00Z') });
    const second = await makeEvent({ name: 'Second', date: new Date('2030-06-01T11:00:00Z'), endDate: new Date('2030-06-01T12:00:00Z') });
    await request(app).post(`/api/events/${first._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    const response = await request(app).post(`/api/events/${second._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    expect(response.status).toBe(201);
  });

  test('uses a one-hour default window when an existing event has no end date', async () => {
    const first = await makeEvent({ name: 'No end time', endDate: undefined });
    const second = await makeEvent({ name: 'Within default hour', date: new Date('2030-06-01T10:30:00Z'), endDate: new Date('2030-06-01T11:30:00Z') });
    await request(app).post(`/api/events/${first._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    const response = await request(app).post(`/api/events/${second._id}/register`).set('Authorization', `Bearer ${studentToken()}`);
    expect(response.status).toBe(409);
  });

  test('teacher can approve and cancel a registration, promoting the FIFO waitlisted student', async () => {
    const event = await makeEvent({ capacity: 1 });
    const first = await EventRegistration.create({ user: student._id, event: event._id, studentName: student.name, studentId: student.studentId, department: student.department, phone: student.phone, eventName: event.name, registrationStatus: 'Pending' });
    const next = await EventRegistration.create({ user: student2._id, event: event._id, studentName: student2.name, studentId: student2.studentId, department: student2.department, phone: student2.phone, eventName: event.name, registrationStatus: 'Waitlisted' });
    await Event.updateOne({ _id: event._id }, { confirmedCount: 1 });
    const approval = await request(app).patch(`/api/registrations/${first._id}`).set('Authorization', `Bearer ${teacherToken()}`).send({ registrationStatus: 'Confirmed' });
    expect(approval.status).toBe(200);
    const cancelled = await request(app).patch(`/api/registrations/${first._id}`).set('Authorization', `Bearer ${teacherToken()}`).send({ registrationStatus: 'Cancelled' });
    expect(cancelled.status).toBe(200);
    expect((await EventRegistration.findById(next._id)).registrationStatus).toBe('Confirmed');
    expect((await Event.findById(event._id)).confirmedCount).toBe(1);
  });

  test('teacher cannot review registrations for another organizer event', async () => {
    const otherTeacher = await makeUser({ role: 'teacher' });
    const event = await makeEvent();
    const registration = await EventRegistration.create({ user: student._id, event: event._id, studentName: student.name, studentId: student.studentId, department: student.department, phone: student.phone, eventName: event.name });
    const response = await request(app).patch(`/api/registrations/${registration._id}`).set('Authorization', `Bearer ${tokenFor(otherTeacher)}`).send({ registrationStatus: 'Confirmed' });
    expect(response.status).toBe(403);
  });

  test('teacher can log in without member approval', async () => {
    teacher.password = await bcrypt.hash('TeacherPassword123', 12);
    teacher.status = 'Pending';
    await teacher.save();

    const response = await request(app).post('/api/auth/login').send({
      email: teacher.email, password: 'TeacherPassword123'
    });

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe('teacher');
    expect(response.body.token).toBeTruthy();
  });

  test('teacher cannot change event ownership or registration capacity', async () => {
    const event = await makeEvent({ capacity: 3, confirmedCount: 1 });
    const response = await request(app).patch(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${teacherToken()}`)
      .send({ name: 'Updated Cup', createdBy: admin._id.toString(), confirmedCount: 999, capacity: 3 });

    expect(response.status).toBe(200);
    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.name).toBe('Updated Cup');
    expect(String(updatedEvent.createdBy)).toBe(String(teacher._id));
    expect(updatedEvent.confirmedCount).toBe(1);
  });

  test('administrator can assign a teacher role; students cannot', async () => {
    const denied = await request(app).patch(`/api/admin/users/${student2._id}/role`).set('Authorization', `Bearer ${studentToken()}`).send({ role: 'teacher' });
    expect(denied.status).toBe(403);
    const allowed = await request(app).patch(`/api/admin/users/${student2._id}/role`).set('Authorization', `Bearer ${adminToken()}`).send({ role: 'teacher' });
    expect(allowed.status).toBe(200);
    expect(allowed.body.user.role).toBe('teacher');
    const listed = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${adminToken()}`);
    expect(listed.body.users.some((user) => String(user._id) === String(student2._id))).toBe(true);
  });
});
