import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Report from '../models/Report.js';
import SavedJob from '../models/SavedJob.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { createNotification } from '../services/notificationService.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalCompanies,
    pendingVerifications,
    verifiedCompanies,
    totalJobs,
    totalInternships,
    activeListings,
    totalApplications,
    pendingReports,
    recentUsers,
    recentJobs,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'Candidate' }),
    User.countDocuments({ role: 'Recruiter' }),
    Company.countDocuments(),
    Company.countDocuments({ verificationStatus: 'Pending' }),
    Company.countDocuments({ verificationStatus: 'Verified' }),
    Job.countDocuments({ jobType: { $ne: 'Internship' } }),
    Job.countDocuments({ jobType: 'Internship' }),
    Job.countDocuments({ status: 'Published' }),
    Application.countDocuments(),
    Report.countDocuments({ status: 'Pending' }),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email role accountStatus createdAt'),
    Job.find()
      .populate('companyId', 'companyName verificationStatus')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const applicationsByStatus = await Application.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const jobsByType = await Job.aggregate([
    { $group: { _id: '$jobType', count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalCandidates,
        totalRecruiters,
        totalCompanies,
        pendingVerifications,
        verifiedCompanies,
        totalJobs,
        totalInternships,
        totalOpportunities: totalJobs + totalInternships,
        activeListings,
        totalApplications,
        pendingReports,
      },
      analytics: {
        applicationsByStatus,
        jobsByType,
      },
      recentUsers,
      recentJobs,
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const { role = '', status = '', keyword = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (status) query.accountStatus = status;
  if (keyword.trim()) {
    const regex = new RegExp(keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * pageSize;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { accountStatus } = req.body;
  if (!['Active', 'Suspended'].includes(accountStatus)) {
    throw new AppError('accountStatus must be Active or Suspended.', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError('Administrators cannot suspend their own account.', 400);
  }
  if (user.role === 'Admin') {
    throw new AppError('Cannot change status of another Admin account.', 403);
  }

  user.accountStatus = accountStatus;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User account ${accountStatus === 'Suspended' ? 'suspended' : 'reactivated'}.`,
    data: { user },
  });
});

export const getAdminCompanies = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.verificationStatus = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * pageSize;

  const [companies, total] = await Promise.all([
    Company.find(query)
      .populate('ownerId', 'name email accountStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Company.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      companies,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const updateCompanyVerification = asyncHandler(async (req, res) => {
  const { verificationStatus, verificationNotes = '' } = req.body;
  if (!['Verified', 'Rejected', 'Pending'].includes(verificationStatus)) {
    throw new AppError('verificationStatus must be Verified, Rejected, or Pending.', 400);
  }

  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  company.verificationStatus = verificationStatus;
  company.verificationNotes = String(verificationNotes).trim();
  company.verifiedAt = verificationStatus === 'Verified' ? new Date() : null;
  company.verifiedBy = req.user._id;
  await company.save();

  await createNotification({
    recipientId: company.ownerId,
    title: `Company Verification ${verificationStatus}`,
    message:
      verificationStatus === 'Verified'
        ? `Congratulations! ${company.companyName} is now verified and can publish jobs.`
        : `Your company verification for ${company.companyName} was marked ${verificationStatus}. ${company.verificationNotes}`.trim(),
    notificationType: 'CompanyVerification',
    relatedEntityId: company._id,
    link: '/recruiter/company',
  });

  res.status(200).json({
    success: true,
    message: `Company verification updated to ${verificationStatus}.`,
    data: { company },
  });
});

export const getAdminJobs = asyncHandler(async (req, res) => {
  const { status = '', jobType = '', keyword = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (jobType) query.jobType = jobType;
  if (keyword.trim()) {
    const regex = new RegExp(keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { location: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * pageSize;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('companyId', 'companyName verificationStatus')
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Job.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      jobs,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const adminUpdateJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['Draft', 'Published', 'Closed'].includes(status)) {
    throw new AppError('Invalid job status.', 400);
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }

  job.status = status;
  await job.save();

  await createNotification({
    recipientId: job.recruiterId,
    title: 'Listing Status Updated by Admin',
    message: `An administrator updated "${job.title}" status to ${status}.`,
    notificationType: 'JobAction',
    relatedEntityId: job._id,
    link: '/recruiter/jobs',
  });

  res.status(200).json({
    success: true,
    message: `Job listing status changed to ${status}.`,
    data: { job },
  });
});

export const getAdminReports = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * pageSize;

  const [reports, total] = await Promise.all([
    Report.find(query)
      .populate('reporterId', 'name email')
      .populate({
        path: 'jobId',
        select: 'title status jobType location companyId recruiterId',
        populate: { path: 'companyId', select: 'companyName' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Report.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      reports,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const resolveReport = asyncHandler(async (req, res) => {
  const { action, adminNotes = '' } = req.body;
  if (!['Dismiss', 'RemoveListing'].includes(action)) {
    throw new AppError('Action must be Dismiss or RemoveListing.', 400);
  }

  const report = await Report.findById(req.params.id).populate('jobId');
  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  report.adminNotes = String(adminNotes).trim();
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();

  if (action === 'Dismiss') {
    report.status = 'Dismissed';
    await report.save();
  } else {
    report.status = 'Listing Removed';
    await report.save();

    if (report.jobId) {
      const job = report.jobId;
      await createNotification({
        recipientId: job.recruiterId,
        title: 'Job Listing Removed After Review',
        message: `Your listing "${job.title}" was removed by an administrator due to a policy report (${report.reason}).`,
        notificationType: 'JobAction',
        link: '/recruiter/jobs',
      });

      await Promise.all([
        Job.deleteOne({ _id: job._id }),
        SavedJob.deleteMany({ jobId: job._id }),
        Application.deleteMany({ jobId: job._id }),
        Report.updateMany(
          { jobId: job._id, status: 'Pending' },
          {
            $set: {
              status: 'Listing Removed',
              reviewedBy: req.user._id,
              reviewedAt: new Date(),
              adminNotes: report.adminNotes || 'Listing removed.',
            },
          }
        ),
      ]);
    }
  }

  res.status(200).json({
    success: true,
    message:
      action === 'Dismiss'
        ? 'Report dismissed.'
        : 'Reported job listing removed and report resolved.',
    data: { report },
  });
});
