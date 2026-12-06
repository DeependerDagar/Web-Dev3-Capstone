import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import fs from 'fs';
import path from 'path';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_careerbridge_123456';

import app from '../app.js';
import User from '../models/User.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import SavedJob from '../models/SavedJob.js';
import Report from '../models/Report.js';
import { calculateSkillMatch } from '../utils/skillMatcher.js';
import { calculateCareerReadiness } from '../utils/careerReadiness.js';

const TEST_MONGO_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/careerbridge_test';

test('Smart Skill Match computes exact rule-based percentages and handles missing skills', () => {
  const res = calculateSkillMatch(
    ['HTML', 'CSS', 'JavaScript', 'React'],
    ['HTML', 'CSS', 'JavaScript', 'React', 'Git']
  );
  assert.equal(res.available, true);
  assert.equal(res.percentage, 80);
  assert.equal(res.matchedCount, 4);
  assert.equal(res.totalRequired, 5);
  assert.deepEqual(res.missingSkills, ['Git']);

  const emptyRes = calculateSkillMatch([], ['React', 'Node.js']);
  assert.equal(emptyRes.available, false);
  assert.equal(emptyRes.percentage, null);
});

test('Career Readiness Meter calculates checklist-based completion accurately', () => {
  const user = { name: 'Aarav Sharma' };
  const partialProfile = {
    headline: 'B.Tech CSE',
    personalDetails: { city: 'Bengaluru' },
    education: [{ institution: 'NIT', degree: 'B.Tech' }],
    skills: ['HTML', 'CSS', 'JS'],
    experience: [],
    resumePath: '',
    githubUrl: 'https://github.com/example',
  };
  const meter = calculateCareerReadiness(user, partialProfile);
  assert.equal(meter.percentage, 65);
  assert.equal(meter.completedCount, 4);
  assert.equal(meter.missingSections.length, 2);
});

let dbConnected = false;

test.before(async () => {
  try {
    await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    dbConnected = true;
    await mongoose.connection.dropDatabase();
  } catch (err) {
    console.warn('MongoDB not reachable for integration suite:', err.message);
  }
});

test.after(async () => {
  if (dbConnected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('End-to-End CareerBridge API Workflow, Security & Business Rules', async (t) => {
  if (!dbConnected) {
    t.skip('MongoDB server not running on 127.0.0.1:27017');
    return;
  }

  // 1. Admin registration must be blocked publicly
  const adminSignup = await request(app).post('/api/auth/register').send({
    name: 'Fake Admin',
    email: 'fakeadmin@test.com',
    password: 'Password123',
    role: 'Admin',
  });
  assert.equal(adminSignup.status, 403);

  // 2. Register Candidate & Recruiter
  const candReg = await request(app).post('/api/auth/register').send({
    name: 'Test Candidate',
    email: 'cand@test.com',
    password: 'Password123',
    role: 'Candidate',
  });
  assert.equal(candReg.status, 201);
  assert.equal(candReg.body.data.user.passwordHash, undefined);
  const candToken = candReg.body.data.token;
  const candId = candReg.body.data.user._id;

  const recReg = await request(app).post('/api/auth/register').send({
    name: 'Test Recruiter',
    email: 'rec@test.com',
    password: 'Password123',
    role: 'Recruiter',
  });
  assert.equal(recReg.status, 201);
  const recToken = recReg.body.data.token;

  // Seed Admin directly in DB
  const adminPass = await User.hashPassword('AdminPass123');
  await User.create({
    name: 'System Admin',
    email: 'sysadmin@test.com',
    passwordHash: adminPass,
    role: 'Admin',
  });
  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'sysadmin@test.com',
    password: 'AdminPass123',
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.data.token;

  // 3. RBAC check: Candidate cannot access Admin dashboard or create job
  const forbiddenAdmin = await request(app)
    .get('/api/admin/dashboard')
    .set('Authorization', `Bearer ${candToken}`);
  assert.equal(forbiddenAdmin.status, 403);

  // 4. Candidate updates profile & uploads PDF resume (invalid file rejected, valid PDF accepted)
  const profUpdate = await request(app)
    .put('/api/candidates/profile')
    .set('Authorization', `Bearer ${candToken}`)
    .send({
      headline: 'CSE Student',
      skills: ['JavaScript', 'React', 'Node.js', 'Git'],
      education: [{ institution: 'ABC Tech', degree: 'B.Tech' }],
    });
  assert.equal(profUpdate.status, 200);

  const tmpDir = path.resolve('uploads/resumes');
  fs.mkdirSync(tmpDir, { recursive: true });
  const fakePdfPath = path.join(tmpDir, 'temp-fake.pdf');
  const validPdfPath = path.join(tmpDir, 'temp-valid.pdf');
  fs.writeFileSync(fakePdfPath, 'NOT_A_PDF_FILE');
  fs.writeFileSync(validPdfPath, '%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF');

  const fakeUpload = await request(app)
    .post('/api/candidates/resume')
    .set('Authorization', `Bearer ${candToken}`)
    .attach('resume', fakePdfPath);
  assert.equal(fakeUpload.status, 400);

  const validUpload = await request(app)
    .post('/api/candidates/resume')
    .set('Authorization', `Bearer ${candToken}`)
    .attach('resume', validPdfPath);
  assert.equal(validUpload.status, 200);
  assert.equal(validUpload.body.data.hasResume, true);

  if (fs.existsSync(fakePdfPath)) fs.unlinkSync(fakePdfPath);
  if (fs.existsSync(validPdfPath)) fs.unlinkSync(validPdfPath);

  // 5. Recruiter creates Company (Pending) -> cannot Publish job until Admin verifies
  const compRes = await request(app)
    .post('/api/companies')
    .set('Authorization', `Bearer ${recToken}`)
    .send({
      companyName: 'TestCorp Systems',
      description: 'Software engineering demo company for automated verification tests.',
      location: 'Bengaluru',
      industry: 'Software',
    });
  assert.equal(compRes.status, 201);
  assert.equal(compRes.body.data.company.verificationStatus, 'Pending');
  const companyId = compRes.body.data.company._id;

  const blockedPublish = await request(app)
    .post('/api/jobs')
    .set('Authorization', `Bearer ${recToken}`)
    .send({
      title: 'React Intern',
      description: 'Build clean UI features using React and Tailwind CSS.',
      skills: ['React', 'JavaScript', 'Git'],
      location: 'Remote',
      jobType: 'Internship',
      workMode: 'Remote',
      fresherFriendly: true,
      deadline: '2027-06-01',
      status: 'Published',
    });
  assert.equal(blockedPublish.status, 403);

  // 6. Admin verifies Company -> Recruiter publishes job
  const verifyRes = await request(app)
    .patch(`/api/admin/companies/${companyId}/verification`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ verificationStatus: 'Verified' });
  assert.equal(verifyRes.status, 200);

  const jobRes = await request(app)
    .post('/api/jobs')
    .set('Authorization', `Bearer ${recToken}`)
    .send({
      title: 'Frontend React Intern',
      description: 'Build clean UI features using React, JavaScript, and Git.',
      skills: ['React', 'JavaScript', 'Git', 'TypeScript'],
      location: 'Remote',
      jobType: 'Internship',
      workMode: 'Remote',
      fresherFriendly: true,
      deadline: '2027-06-01',
      status: 'Published',
    });
  assert.equal(jobRes.status, 201);
  const jobId = jobRes.body.data.job._id;

  // 7. Job search, skill match, and Save Job
  const searchRes = await request(app)
    .get('/api/jobs?jobType=Internship&fresherFriendly=true')
    .set('Authorization', `Bearer ${candToken}`);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.data.jobs.length, 1);
  assert.equal(searchRes.body.data.jobs[0].skillMatch.percentage, 75);

  const saveRes = await request(app)
    .post('/api/saved-jobs')
    .set('Authorization', `Bearer ${candToken}`)
    .send({ jobId });
  assert.equal(saveRes.status, 201);

  // 8. Candidate applies + Duplicate application prevented (409)
  const applyRes = await request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${candToken}`)
    .send({ jobId, coverLetter: 'Interested in this React internship.' });
  assert.equal(applyRes.status, 201);
  const appId = applyRes.body.data.application._id;

  const dupApply = await request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${candToken}`)
    .send({ jobId });
  assert.equal(dupApply.status, 409);

  // 9. Recruiter updates status with private recruiterNotes + schedules interview
  const statusRes = await request(app)
    .patch(`/api/applications/${appId}/status`)
    .set('Authorization', `Bearer ${recToken}`)
    .send({
      status: 'Shortlisted',
      candidateNote: 'Great React skills!',
      recruiterNotes: 'INTERNAL SECRET: Check availability for May.',
    });
  assert.equal(statusRes.status, 200);

  const interviewRes = await request(app)
    .patch(`/api/applications/${appId}/interview`)
    .set('Authorization', `Bearer ${recToken}`)
    .send({
      date: '2027-05-10',
      time: '11:00 AM IST',
      mode: 'Online',
      meetingLinkOrLocation: 'https://meet.example.com/test',
    });
  assert.equal(interviewRes.status, 200);

  // Candidate views application: recruiterNotes MUST NOT be exposed
  const candAppView = await request(app)
    .get(`/api/applications/${appId}`)
    .set('Authorization', `Bearer ${candToken}`);
  assert.equal(candAppView.status, 200);
  assert.equal(candAppView.body.data.application.recruiterNotes, undefined);
  assert.equal(candAppView.body.data.application.status, 'Interview Scheduled');

  // Authorized resume download by Recruiter works, while unrelated Recruiter is 403
  const recResume = await request(app)
    .get(`/api/candidates/${candId}/resume`)
    .set('Authorization', `Bearer ${recToken}`);
  assert.equal(recResume.status, 200);

  const rec2Reg = await request(app).post('/api/auth/register').send({
    name: 'Other Recruiter',
    email: 'rec2@test.com',
    password: 'Password123',
    role: 'Recruiter',
  });
  const unauthResume = await request(app)
    .get(`/api/candidates/${candId}/resume`)
    .set('Authorization', `Bearer ${rec2Reg.body.data.token}`);
  assert.equal(unauthResume.status, 403);

  // 10. Notifications persisted and readable
  const notifRes = await request(app)
    .get('/api/notifications')
    .set('Authorization', `Bearer ${candToken}`);
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.body.data.notifications.length >= 2);

  // 11. Job Report & Duplicate Report Prevention
  const repRes = await request(app)
    .post('/api/reports')
    .set('Authorization', `Bearer ${candToken}`)
    .send({
      jobId,
      reason: 'Other',
      description: 'Testing automated job reporting moderation flow.',
    });
  assert.equal(repRes.status, 201);

  const dupRep = await request(app)
    .post('/api/reports')
    .set('Authorization', `Bearer ${candToken}`)
    .send({
      jobId,
      reason: 'Other',
      description: 'Duplicate report attempt should be blocked.',
    });
  assert.equal(dupRep.status, 409);

  // 12. Admin suspends candidate -> login blocked
  const suspRes = await request(app)
    .patch(`/api/admin/users/${candId}/status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ accountStatus: 'Suspended' });
  assert.equal(suspRes.status, 200);

  const blockedLogin = await request(app).post('/api/auth/login').send({
    email: 'cand@test.com',
    password: 'Password123',
  });
  assert.equal(blockedLogin.status, 403);

  // Cleanup uploaded test resume file
  const profileDoc = await CandidateProfile.findOne({ userId: candId });
  if (profileDoc?.resumePath) {
    const p = path.resolve('uploads/resumes', path.basename(profileDoc.resumePath));
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
});
