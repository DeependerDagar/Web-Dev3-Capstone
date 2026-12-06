import fs from 'fs';
import path from 'path';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { calculateSkillMatch } from '../utils/skillMatcher.js';
import { createNotification } from '../services/notificationService.js';
import { RESUME_DIR } from '../middleware/upload.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverLetter = '' } = req.body;

  const job = await Job.findById(jobId).populate('companyId', 'companyName');
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }

  if (job.status !== 'Published') {
    throw new AppError('Applications are not open for unpublished or closed listings.', 400);
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (new Date(job.deadline) < startOfToday) {
    throw new AppError('The application deadline for this opportunity has passed.', 400);
  }

  const profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile || !profile.resumePath) {
    throw new AppError(
      'Please upload your PDF resume in Resume Management before applying.',
      400
    );
  }

  const existing = await Application.findOne({ jobId: job._id, candidateId: req.user._id });
  if (existing) {
    throw new AppError('You have already applied to this opportunity.', 409);
  }

  const application = await Application.create({
    jobId: job._id,
    candidateId: req.user._id,
    resumeSnapshot: {
      path: profile.resumePath,
      originalName: profile.resumeOriginalName || 'resume.pdf',
    },
    coverLetter: String(coverLetter).trim(),
    status: 'Applied',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Applied',
        updatedBy: req.user._id,
        updatedByRole: 'Candidate',
        note: 'Application submitted by candidate.',
      },
    ],
  });

  await createNotification({
    recipientId: job.recruiterId,
    title: 'New Candidate Application',
    message: `${req.user.name} applied for ${job.title}.`,
    notificationType: 'ApplicationSubmitted',
    relatedEntityId: application._id,
    link: `/recruiter/applicants/${application._id}`,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully!',
    data: {
      application: await Application.findById(application._id).select('-recruiterNotes'),
    },
  });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 10 } = req.query;
  const query = { candidateId: req.user._id };
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * pageSize;

  const [applications, total] = await Promise.all([
    Application.find(query)
      .select('-recruiterNotes')
      .populate({
        path: 'jobId',
        select: 'title jobType workMode location salaryOrStipend deadline status companyId',
        populate: {
          path: 'companyId',
          select: 'companyName logo location verificationStatus',
        },
      })
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Application.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const getRecruiterApplications = asyncHandler(async (req, res) => {
  const { jobId = '', status = '', page = 1, limit = 12 } = req.query;
  const recruiterJobs = await Job.find({ recruiterId: req.user._id }).select('_id title skills');
  const jobIds = recruiterJobs.map((j) => j._id);

  const query = { jobId: { $in: jobIds } };
  if (jobId) {
    const ownsRequestedJob = jobIds.some((id) => id.toString() === jobId);
    if (!ownsRequestedJob) {
      throw new AppError('Access denied for the requested job listing.', 403);
    }
    query.jobId = jobId;
  }
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * pageSize;

  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate('candidateId', 'name email accountStatus')
      .populate('jobId', 'title jobType workMode location skills')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Application.countDocuments(query),
  ]);

  const candidateIds = applications.map((a) => a.candidateId?._id).filter(Boolean);
  const profiles = await CandidateProfile.find({ userId: { $in: candidateIds } }).select(
    'userId headline skills personalDetails.city education portfolioUrl githubUrl linkedinUrl'
  );
  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

  const enriched = applications.map((app) => {
    const obj = app.toObject();
    const profile = profileMap.get(obj.candidateId?._id?.toString());
    obj.candidateProfile = profile || null;
    obj.skillMatch = calculateSkillMatch(profile?.skills || [], obj.jobId?.skills || []);
    return obj;
  });

  res.status(200).json({
    success: true,
    data: {
      applications: enriched,
      jobs: recruiterJobs,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('candidateId', 'name email')
    .populate({
      path: 'jobId',
      populate: { path: 'companyId', select: 'companyName logo location verificationStatus' },
    });

  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  const isCandidateOwner = application.candidateId._id.toString() === req.user._id.toString();
  const isRecruiterOwner = application.jobId?.recruiterId?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'Admin';

  if (!isCandidateOwner && !isRecruiterOwner && !isAdmin) {
    throw new AppError('Access denied. You are not authorized to view this application.', 403);
  }

  const obj = application.toObject();
  const profile = await CandidateProfile.findOne({ userId: application.candidateId._id });
  obj.candidateProfile = profile || null;
  obj.skillMatch = calculateSkillMatch(profile?.skills || [], application.jobId?.skills || []);

  // Strictly hide internal recruiter notes from candidates
  if (req.user.role === 'Candidate') {
    delete obj.recruiterNotes;
  }

  res.status(200).json({
    success: true,
    data: { application: obj },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, candidateNote = '', recruiterNotes } = req.body;

  if (!APPLICATION_STATUSES.includes(status)) {
    throw new AppError(`Invalid status. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`, 400);
  }

  const application = await Application.findById(req.params.id).populate('jobId', 'title recruiterId');
  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only manage applicants for your own jobs.', 403);
  }

  const previousStatus = application.status;
  application.status = status;

  if (recruiterNotes !== undefined) {
    application.recruiterNotes = String(recruiterNotes).trim();
  }

  if (previousStatus !== status || candidateNote.trim()) {
    application.statusHistory.push({
      previousStatus,
      newStatus: status,
      updatedBy: req.user._id,
      updatedByRole: req.user.role,
      note: String(candidateNote).trim() || `Status updated to ${status}.`,
      timestamp: new Date(),
    });
  }

  await application.save();

  if (previousStatus !== status) {
    await createNotification({
      recipientId: application.candidateId,
      title: `Application ${status}`,
      message: `Your application for "${application.jobId.title}" is now ${status}.`,
      notificationType: 'StatusUpdated',
      relatedEntityId: application._id,
      link: `/candidate/applications/${application._id}`,
    });
  }

  res.status(200).json({
    success: true,
    message: `Application status updated to ${status}.`,
    data: { application },
  });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const { date, time, mode, meetingLinkOrLocation, instructions = '' } = req.body;

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError('Please provide a valid interview date.', 400);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsedDate < today) {
    throw new AppError('Interview date cannot be in the past.', 400);
  }

  if (!['Online', 'Offline'].includes(mode)) {
    throw new AppError('Interview mode must be Online or Offline.', 400);
  }

  const application = await Application.findById(req.params.id).populate('jobId', 'title recruiterId');
  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only schedule interviews for your own jobs.', 403);
  }

  const previousStatus = application.status;
  application.status = 'Interview Scheduled';
  application.interviewDetails = {
    date: String(date).trim(),
    time: String(time).trim(),
    mode,
    meetingLinkOrLocation: String(meetingLinkOrLocation).trim(),
    instructions: String(instructions).trim(),
    scheduledAt: new Date(),
    scheduledBy: req.user._id,
  };

  application.statusHistory.push({
    previousStatus,
    newStatus: 'Interview Scheduled',
    updatedBy: req.user._id,
    updatedByRole: req.user.role,
    note: `${mode} interview scheduled for ${date} at ${time}.`,
    timestamp: new Date(),
  });

  await application.save();

  await createNotification({
    recipientId: application.candidateId,
    title: 'Interview Scheduled',
    message: `Your ${mode} interview for "${application.jobId.title}" is scheduled on ${date} at ${time}.`,
    notificationType: 'InterviewScheduled',
    relatedEntityId: application._id,
    link: `/candidate/applications/${application._id}`,
  });

  res.status(200).json({
    success: true,
    message: 'Interview scheduled and candidate notified.',
    data: { application },
  });
});

export const downloadApplicationResume = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId');
  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  const isCandidateOwner = application.candidateId.toString() === req.user._id.toString();
  const isRecruiterOwner = application.jobId?.recruiterId?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'Admin';

  if (!isCandidateOwner && !isRecruiterOwner && !isAdmin) {
    throw new AppError('Access denied. You are not authorized to access this resume.', 403);
  }

  const safeName = path.basename(application.resumeSnapshot?.path || '');
  const resolved = path.join(RESUME_DIR, safeName);
  if (!safeName || !fs.existsSync(resolved)) {
    throw new AppError('Resume file is no longer available on disk.', 404);
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${(application.resumeSnapshot?.originalName || 'resume.pdf').replace(/"/g, '')}"`
  );
  fs.createReadStream(resolved).pipe(res);
});
