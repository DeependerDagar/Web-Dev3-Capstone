import Report from '../models/Report.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { createNotification } from '../services/notificationService.js';

export const createReport = asyncHandler(async (req, res) => {
  const { jobId, reason, description } = req.body;

  const job = await Job.findById(jobId).populate('companyId', 'companyName');
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }

  const existing = await Report.findOne({ reporterId: req.user._id, jobId });
  if (existing) {
    throw new AppError('You have already reported this listing. Our team is reviewing it.', 409);
  }

  const report = await Report.create({
    reporterId: req.user._id,
    jobId,
    reason,
    description: description.trim(),
  });

  const admins = await User.find({ role: 'Admin', accountStatus: 'Active' }).select('_id');
  await Promise.all(
    admins.map((admin) =>
      createNotification({
        recipientId: admin._id,
        title: 'New Job Listing Report',
        message: `"${job.title}" was reported for: ${reason}.`,
        notificationType: 'JobReported',
        relatedEntityId: report._id,
        link: '/admin/reports',
      })
    )
  );

  res.status(201).json({
    success: true,
    message: 'Thank you. Your report has been submitted to administrators for review.',
    data: { report },
  });
});
