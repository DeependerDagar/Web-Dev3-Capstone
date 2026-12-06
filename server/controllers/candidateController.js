import fs from 'fs';
import path from 'path';
import CandidateProfile from '../models/CandidateProfile.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import SavedJob from '../models/SavedJob.js';
import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { calculateCareerReadiness } from '../utils/careerReadiness.js';
import { calculateSkillMatch } from '../utils/skillMatcher.js';
import { RESUME_DIR, removeFileSafely, verifyPdfMagicBytes } from '../middleware/upload.js';

async function getOrCreateProfile(userId) {
  let profile = await CandidateProfile.findOne({ userId });
  if (!profile) {
    profile = await CandidateProfile.create({ userId });
  }
  return profile;
}

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await getOrCreateProfile(req.user._id);
  const careerReadiness = calculateCareerReadiness(req.user, profile);

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      profile,
      careerReadiness,
    },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const {
    name,
    headline,
    personalDetails,
    education,
    skills,
    experience,
    portfolioUrl,
    githubUrl,
    linkedinUrl,
  } = req.body;

  if (name && name.trim().length >= 2) {
    await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    req.user.name = name.trim();
  }

  const profile = await getOrCreateProfile(req.user._id);

  if (headline !== undefined) profile.headline = String(headline).trim();
  if (personalDetails !== undefined) {
    profile.personalDetails = {
      phone: personalDetails.phone?.trim() || '',
      city: personalDetails.city?.trim() || '',
      state: personalDetails.state?.trim() || '',
      bio: personalDetails.bio?.trim() || '',
      graduationYear: personalDetails.graduationYear
        ? Number(personalDetails.graduationYear)
        : undefined,
    };
  }
  if (Array.isArray(education)) profile.education = education;
  if (Array.isArray(skills)) {
    const uniqueSkills = [];
    const seen = new Set();
    for (const s of skills) {
      const trimmed = String(s).trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.add(trimmed.toLowerCase());
        uniqueSkills.push(trimmed);
      }
    }
    profile.skills = uniqueSkills;
  }
  if (Array.isArray(experience)) profile.experience = experience;
  if (portfolioUrl !== undefined) profile.portfolioUrl = String(portfolioUrl).trim();
  if (githubUrl !== undefined) profile.githubUrl = String(githubUrl).trim();
  if (linkedinUrl !== undefined) profile.linkedinUrl = String(linkedinUrl).trim();

  await profile.save();
  const careerReadiness = calculateCareerReadiness(req.user, profile);

  res.status(200).json({
    success: true,
    message: 'Candidate profile saved successfully.',
    data: {
      user: req.user,
      profile,
      careerReadiness,
    },
  });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please select a PDF resume file to upload.', 400);
  }

  const uploadedPath = req.file.path;
  if (!verifyPdfMagicBytes(uploadedPath)) {
    removeFileSafely(uploadedPath);
    throw new AppError('Invalid PDF content. Only genuine PDF files are accepted.', 400);
  }

  const profile = await getOrCreateProfile(req.user._id);
  const oldResumeFilename = profile.resumePath;

  profile.resumePath = req.file.filename;
  profile.resumeOriginalName = req.file.originalname;
  profile.resumeUpdatedAt = new Date();
  await profile.save();

  if (oldResumeFilename && oldResumeFilename !== req.file.filename) {
    removeFileSafely(path.join(RESUME_DIR, path.basename(oldResumeFilename)));
  }

  const careerReadiness = calculateCareerReadiness(req.user, profile);

  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully.',
    data: {
      resumeOriginalName: profile.resumeOriginalName,
      resumeUpdatedAt: profile.resumeUpdatedAt,
      hasResume: Boolean(profile.resumePath),
      careerReadiness,
    },
  });
});

function streamResumeFile(res, filename, originalName) {
  const safeName = path.basename(filename || '');
  const resolved = path.join(RESUME_DIR, safeName);
  if (!safeName || !fs.existsSync(resolved)) {
    throw new AppError('Resume file not found on server.', 404);
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${(originalName || 'resume.pdf').replace(/"/g, '')}"`
  );
  return fs.createReadStream(resolved).pipe(res);
}

export const downloadMyResume = asyncHandler(async (req, res) => {
  const profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile || !profile.resumePath) {
    throw new AppError('You have not uploaded a resume yet.', 404);
  }
  streamResumeFile(res, profile.resumePath, profile.resumeOriginalName);
});

export const downloadAuthorizedResume = asyncHandler(async (req, res) => {
  const { candidateId } = req.params;

  if (req.user.role === 'Candidate' && req.user._id.toString() !== candidateId) {
    throw new AppError('You are not authorized to access another candidate’s resume.', 403);
  }

  if (req.user.role === 'Recruiter') {
    const recruiterJobs = await Job.find({ recruiterId: req.user._id }).select('_id');
    const jobIds = recruiterJobs.map((j) => j._id);
    const hasApplication = await Application.exists({
      candidateId,
      jobId: { $in: jobIds },
    });

    if (!hasApplication) {
      throw new AppError(
        'Access denied. You can only view resumes of candidates who applied to your job listings.',
        403
      );
    }
  }

  const profile = await CandidateProfile.findOne({ userId: candidateId });
  if (!profile || !profile.resumePath) {
    throw new AppError('Candidate resume not found.', 404);
  }

  streamResumeFile(res, profile.resumePath, profile.resumeOriginalName);
});

export const getCandidateDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const profile = await getOrCreateProfile(userId);
  const careerReadiness = calculateCareerReadiness(req.user, profile);

  const [applications, savedJobsCount, recentNotifications, publishedJobs] = await Promise.all([
    Application.find({ candidateId: userId })
      .populate({
        path: 'jobId',
        select: 'title jobType workMode location companyId deadline status',
        populate: { path: 'companyId', select: 'companyName logo verificationStatus' },
      })
      .sort({ appliedAt: -1 })
      .select('-recruiterNotes'),
    SavedJob.countDocuments({ candidateId: userId }),
    Notification.find({ recipientId: userId }).sort({ createdAt: -1 }).limit(5),
    Job.find({ status: 'Published', deadline: { $gte: new Date() } })
      .populate('companyId', 'companyName logo location verificationStatus')
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  const stats = {
    totalApplications: applications.length,
    underReview: applications.filter((a) => ['Applied', 'Under Review'].includes(a.status)).length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    interviewsScheduled: applications.filter((a) => a.status === 'Interview Scheduled').length,
    hired: applications.filter((a) => a.status === 'Hired').length,
    savedJobs: savedJobsCount,
  };

  const upcomingInterviews = applications
    .filter((a) => a.status === 'Interview Scheduled' && a.interviewDetails)
    .slice(0, 5);

  const recommendedJobs = publishedJobs
    .map((job) => {
      const skillMatch = calculateSkillMatch(profile.skills, job.skills);
      return {
        ...job.toObject(),
        skillMatch,
      };
    })
    .sort((a, b) => (b.skillMatch.percentage ?? -1) - (a.skillMatch.percentage ?? -1))
    .slice(0, 4);

  res.status(200).json({
    success: true,
    data: {
      stats,
      careerReadiness,
      recentApplications: applications.slice(0, 5),
      upcomingInterviews,
      recentNotifications,
      recommendedJobs,
    },
  });
});
