import fs from 'fs';
import path from 'path';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { LOGO_DIR, removeFileSafely } from '../middleware/upload.js';
import { createNotification } from '../services/notificationService.js';

export const createCompany = asyncHandler(async (req, res) => {
  const existing = await Company.findOne({ ownerId: req.user._id });
  if (existing) {
    throw new AppError('You already have a company profile. Please update it instead.', 409);
  }

  const { companyName, description, website, location, industry, companySize } = req.body;

  const company = await Company.create({
    ownerId: req.user._id,
    companyName: companyName.trim(),
    description: description.trim(),
    website: website?.trim() || '',
    location: location.trim(),
    industry: industry.trim(),
    companySize: companySize || '11-50',
    verificationStatus: 'Pending',
  });

  // Notify admins of new verification request
  const admins = await User.find({ role: 'Admin', accountStatus: 'Active' }).select('_id');
  await Promise.all(
    admins.map((admin) =>
      createNotification({
        recipientId: admin._id,
        title: 'New Company Verification Request',
        message: `${company.companyName} submitted their company profile for verification.`,
        notificationType: 'CompanyVerification',
        relatedEntityId: company._id,
        link: '/admin/companies',
      })
    )
  );

  res.status(201).json({
    success: true,
    message: 'Company profile created and submitted for admin verification.',
    data: { company },
  });
});

export const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user._id });
  res.status(200).json({
    success: true,
    data: { company },
  });
});

export const updateMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found. Create your company first.', 404);
  }

  const { companyName, description, website, location, industry, companySize, submitForVerification } =
    req.body;

  if (companyName !== undefined) company.companyName = companyName.trim();
  if (description !== undefined) company.description = description.trim();
  if (website !== undefined) company.website = website.trim();
  if (location !== undefined) company.location = location.trim();
  if (industry !== undefined) company.industry = industry.trim();
  if (companySize !== undefined) company.companySize = companySize;

  if (submitForVerification && ['Unverified', 'Rejected'].includes(company.verificationStatus)) {
    company.verificationStatus = 'Pending';
    company.verificationNotes = '';
  }

  await company.save();

  res.status(200).json({
    success: true,
    message: 'Company profile updated successfully.',
    data: { company },
  });
});

export const uploadCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please choose a PNG, JPG, or WEBP image file.', 400);
  }

  const company = await Company.findOne({ ownerId: req.user._id });
  if (!company) {
    removeFileSafely(req.file.path);
    throw new AppError('Create your company profile before uploading a logo.', 404);
  }

  const oldLogo = company.logo;
  company.logo = req.file.filename;
  await company.save();

  if (oldLogo && oldLogo !== req.file.filename) {
    removeFileSafely(path.join(LOGO_DIR, path.basename(oldLogo)));
  }

  res.status(200).json({
    success: true,
    message: 'Company logo updated successfully.',
    data: { company },
  });
});

export const getCompanyLogo = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).select('logo');
  if (!company || !company.logo) {
    throw new AppError('Company logo not found.', 404);
  }

  const safeName = path.basename(company.logo);
  const resolved = path.join(LOGO_DIR, safeName);
  if (!fs.existsSync(resolved)) {
    throw new AppError('Logo file missing.', 404);
  }

  const ext = path.extname(safeName).toLowerCase();
  const mime =
    ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.webp'
        ? 'image/webp'
        : 'image/png';

  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  fs.createReadStream(resolved).pipe(res);
});

export const listCompanies = asyncHandler(async (req, res) => {
  const { keyword = '', verifiedOnly = 'true', page = 1, limit = 12 } = req.query;
  const query = {};

  if (verifiedOnly === 'true') {
    query.verificationStatus = 'Verified';
  }
  if (keyword.trim()) {
    const regex = new RegExp(keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ companyName: regex }, { industry: regex }, { location: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * pageSize;

  const [companies, total] = await Promise.all([
    Company.find(query).sort({ verificationStatus: -1, createdAt: -1 }).skip(skip).limit(pageSize),
    Company.countDocuments(query),
  ]);

  // Fetch active job counts in one aggregation
  const companyIds = companies.map((c) => c._id);
  const jobCounts = await Job.aggregate([
    {
      $match: {
        companyId: { $in: companyIds },
        status: 'Published',
        deadline: { $gte: new Date() },
      },
    },
    { $group: { _id: '$companyId', activeJobs: { $sum: 1 } } },
  ]);

  const countMap = new Map(jobCounts.map((jc) => [jc._id.toString(), jc.activeJobs]));
  const enriched = companies.map((c) => ({
    ...c.toObject(),
    activeJobsCount: countMap.get(c._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      companies: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).populate('ownerId', 'name');
  if (!company) {
    throw new AppError('Company not found.', 404);
  }

  const openJobs = await Job.find({
    companyId: company._id,
    status: 'Published',
    deadline: { $gte: new Date() },
  })
    .populate('companyId', 'companyName logo location verificationStatus')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      company,
      openJobs,
    },
  });
});
