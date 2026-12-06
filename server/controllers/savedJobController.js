import SavedJob from '../models/SavedJob.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { calculateSkillMatch } from '../utils/skillMatcher.js';

export const getSavedJobs = asyncHandler(async (req, res) => {
  const [savedDocs, profile] = await Promise.all([
    SavedJob.find({ candidateId: req.user._id })
      .populate({
        path: 'jobId',
        populate: {
          path: 'companyId',
          select: 'companyName logo location verificationStatus',
        },
      })
      .sort({ createdAt: -1 }),
    CandidateProfile.findOne({ userId: req.user._id }).select('skills'),
  ]);

  const validSaved = savedDocs
    .filter((doc) => doc.jobId !== null)
    .map((doc) => {
      const jobObj = doc.jobId.toObject();
      jobObj.skillMatch = calculateSkillMatch(profile?.skills || [], jobObj.skills);
      jobObj.isSaved = true;
      return {
        _id: doc._id,
        savedAt: doc.createdAt,
        job: jobObj,
      };
    });

  res.status(200).json({
    success: true,
    data: { savedJobs: validSaved },
  });
});

export const saveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.body;
  const job = await Job.findById(jobId);
  if (!job || job.status !== 'Published') {
    throw new AppError('Job listing not found or unavailable.', 404);
  }

  const existing = await SavedJob.findOne({ candidateId: req.user._id, jobId });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'Job is already in your saved list.',
      data: { savedJob: existing, isSaved: true },
    });
  }

  const savedJob = await SavedJob.create({
    candidateId: req.user._id,
    jobId,
  });

  res.status(201).json({
    success: true,
    message: 'Job saved to your bookmarks.',
    data: { savedJob, isSaved: true },
  });
});

export const removeSavedJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const deleted = await SavedJob.findOneAndDelete({
    candidateId: req.user._id,
    jobId,
  });

  if (!deleted) {
    throw new AppError('Saved job not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Removed from saved jobs.',
    data: { isSaved: false },
  });
});
