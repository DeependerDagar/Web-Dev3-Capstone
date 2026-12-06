import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Application from '../models/Application.js';
import CandidateProfile from '../models/CandidateProfile.js';
import SavedJob from '../models/SavedJob.js';
import Report from '../models/Report.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { calculateSkillMatch } from '../utils/skillMatcher.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseListField(value) {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export const getJobs = asyncHandler(async (req, res) => {
  const {
    keyword = '',
    title = '',
    company = '',
    location = '',
    jobType = '',
    workMode = '',
    experienceLevel = '',
    fresherFriendly = '',
    skills = '',
    category = '',
    minSalary = '',
    maxSalary = '',
    includeExpired = 'false',
    sort = 'newest',
    page = 1,
    limit = 9,
  } = req.query;

  const query = { status: 'Published' };

  if (includeExpired !== 'true') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    query.deadline = { $gte: startOfToday };
  }

  if (jobType) query.jobType = jobType;
  if (workMode) query.workMode = workMode;
  if (experienceLevel) query.experienceLevel = experienceLevel;
  if (category) query.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
  if (fresherFriendly === 'true') query.fresherFriendly = true;

  if (location.trim()) {
    query.location = new RegExp(escapeRegex(location.trim()), 'i');
  }

  if (title.trim()) {
    query.title = new RegExp(escapeRegex(title.trim()), 'i');
  }

  if (skills.trim()) {
    const skillList = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length > 0) {
      query.skills = {
        $in: skillList.map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i')),
      };
    }
  }

  if (minSalary !== '' && !Number.isNaN(Number(minSalary))) {
    query['salaryOrStipend.max'] = { $gte: Number(minSalary) };
  }
  if (maxSalary !== '' && !Number.isNaN(Number(maxSalary))) {
    query['salaryOrStipend.min'] = { $lte: Number(maxSalary) };
  }

  if (company.trim()) {
    const matchingCompanies = await Company.find({
      companyName: new RegExp(escapeRegex(company.trim()), 'i'),
    }).select('_id');
    query.companyId = { $in: matchingCompanies.map((c) => c._id) };
  }

  if (keyword.trim()) {
    const regex = new RegExp(escapeRegex(keyword.trim()), 'i');
    const matchingCompanies = await Company.find({ companyName: regex }).select('_id');
    query.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { location: regex },
      { skills: regex },
      ...(matchingCompanies.length > 0
        ? [{ companyId: { $in: matchingCompanies.map((c) => c._id) } }]
        : []),
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'deadline') sortOption = { deadline: 1 };
  if (sort === 'salaryHigh') sortOption = { 'salaryOrStipend.max': -1, createdAt: -1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 9));
  const skip = (pageNum - 1) * pageSize;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('companyId', 'companyName logo location industry verificationStatus')
      .sort(sortOption)
      .skip(skip)
      .limit(pageSize),
    Job.countDocuments(query),
  ]);

  let candidateSkills = [];
  let savedJobSet = new Set();
  let appliedJobSet = new Set();

  if (req.user && req.user.role === 'Candidate') {
    const jobIds = jobs.map((j) => j._id);
    const [profile, savedDocs, appliedDocs] = await Promise.all([
      CandidateProfile.findOne({ userId: req.user._id }).select('skills'),
      SavedJob.find({ candidateId: req.user._id, jobId: { $in: jobIds } }).select('jobId'),
      Application.find({ candidateId: req.user._id, jobId: { $in: jobIds } }).select('jobId'),
    ]);
    candidateSkills = profile?.skills || [];
    savedJobSet = new Set(savedDocs.map((s) => s.jobId.toString()));
    appliedJobSet = new Set(appliedDocs.map((a) => a.jobId.toString()));
  }

  const enrichedJobs = jobs.map((job) => {
    const obj = job.toObject();
    if (req.user?.role === 'Candidate') {
      obj.skillMatch = calculateSkillMatch(candidateSkills, obj.skills);
      obj.isSaved = savedJobSet.has(obj._id.toString());
      obj.hasApplied = appliedJobSet.has(obj._id.toString());
    }
    return obj;
  });

  res.status(200).json({
    success: true,
    data: {
      jobs: enrichedJobs,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate(
    'companyId',
    'companyName description website logo location industry companySize verificationStatus'
  );

  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }

  const isOwner = req.user && job.recruiterId.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'Admin';
  if (job.status !== 'Published' && !isOwner && !isAdmin) {
    throw new AppError('This job listing is not publicly available.', 404);
  }

  const result = job.toObject();

  if (req.user?.role === 'Candidate') {
    const [profile, existingApp, savedDoc, existingReport] = await Promise.all([
      CandidateProfile.findOne({ userId: req.user._id }).select('skills resumePath'),
      Application.findOne({ jobId: job._id, candidateId: req.user._id }).select('_id status appliedAt'),
      SavedJob.findOne({ candidateId: req.user._id, jobId: job._id }).select('_id'),
      Report.findOne({ reporterId: req.user._id, jobId: job._id }).select('_id status'),
    ]);

    result.skillMatch = calculateSkillMatch(profile?.skills || [], job.skills);
    result.hasResume = Boolean(profile?.resumePath);
    result.hasApplied = Boolean(existingApp);
    result.myApplication = existingApp || null;
    result.isSaved = Boolean(savedDoc);
    result.hasReported = Boolean(existingReport);
  }

  res.status(200).json({
    success: true,
    data: { job: result },
  });
});

export const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user._id });
  if (!company) {
    throw new AppError('Please create your company profile before posting opportunities.', 400);
  }

  const requestedStatus = req.body.status === 'Published' ? 'Published' : 'Draft';
  if (requestedStatus === 'Published' && company.verificationStatus !== 'Verified') {
    throw new AppError(
      `Your company verification status is "${company.verificationStatus}". Only Admin-verified companies can publish listings (you can save as Draft).`,
      403
    );
  }

  const skills = parseListField(req.body.skills);
  if (skills.length === 0) {
    throw new AppError('Please specify at least one required skill.', 400);
  }

  const job = await Job.create({
    companyId: company._id,
    recruiterId: req.user._id,
    title: req.body.title.trim(),
    category: req.body.category?.trim() || 'Software Development',
    description: req.body.description.trim(),
    responsibilities: parseListField(req.body.responsibilities),
    requirements: parseListField(req.body.requirements),
    educationRequirement: req.body.educationRequirement?.trim() || 'Any Graduate / B.Tech',
    skills,
    location: req.body.location.trim(),
    salaryOrStipend: {
      min: Number(req.body.salaryOrStipend?.min) || 0,
      max: Number(req.body.salaryOrStipend?.max) || 0,
      currency: req.body.salaryOrStipend?.currency || 'INR',
      period: req.body.salaryOrStipend?.period || (req.body.jobType === 'Internship' ? 'month' : 'year'),
      displayText: req.body.salaryOrStipend?.displayText?.trim() || '',
    },
    jobType: req.body.jobType,
    workMode: req.body.workMode,
    experienceLevel: req.body.experienceLevel || 'Fresher',
    fresherFriendly: Boolean(req.body.fresherFriendly),
    deadline: new Date(req.body.deadline),
    status: requestedStatus,
  });

  res.status(201).json({
    success: true,
    message:
      requestedStatus === 'Published'
        ? 'Opportunity published successfully.'
        : 'Opportunity saved as draft.',
    data: { job },
  });
});

export const getRecruiterJobs = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 20 } = req.query;
  const query = { recruiterId: req.user._id };
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * pageSize;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('companyId', 'companyName verificationStatus logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Job.countDocuments(query),
  ]);

  const jobIds = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: '$jobId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const enriched = jobs.map((j) => ({
    ...j.toObject(),
    applicantCount: countMap.get(j._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      jobs: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }
  if (job.recruiterId.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only edit your own job listings.', 403);
  }

  const company = await Company.findById(job.companyId);
  if (req.body.status === 'Published' && company?.verificationStatus !== 'Verified') {
    throw new AppError('Only verified companies can publish job listings.', 403);
  }

  const fields = [
    'title',
    'category',
    'description',
    'educationRequirement',
    'location',
    'jobType',
    'workMode',
    'experienceLevel',
    'status',
  ];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      job[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    }
  }
  if (req.body.fresherFriendly !== undefined) {
    job.fresherFriendly = Boolean(req.body.fresherFriendly);
  }
  if (req.body.deadline !== undefined) {
    job.deadline = new Date(req.body.deadline);
  }
  if (req.body.skills !== undefined) {
    const parsed = parseListField(req.body.skills);
    if (parsed.length === 0) throw new AppError('Provide at least one skill.', 400);
    job.skills = parsed;
  }
  if (req.body.responsibilities !== undefined) {
    job.responsibilities = parseListField(req.body.responsibilities);
  }
  if (req.body.requirements !== undefined) {
    job.requirements = parseListField(req.body.requirements);
  }
  if (req.body.salaryOrStipend !== undefined) {
    job.salaryOrStipend = {
      min: Number(req.body.salaryOrStipend.min) || 0,
      max: Number(req.body.salaryOrStipend.max) || 0,
      currency: req.body.salaryOrStipend.currency || 'INR',
      period: req.body.salaryOrStipend.period || 'year',
      displayText: req.body.salaryOrStipend.displayText?.trim() || '',
    };
  }

  await job.save();

  res.status(200).json({
    success: true,
    message: 'Job listing updated successfully.',
    data: { job },
  });
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['Draft', 'Published', 'Closed'].includes(status)) {
    throw new AppError('Status must be Draft, Published, or Closed.', 400);
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }
  if (job.recruiterId.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only manage your own listings.', 403);
  }

  if (status === 'Published') {
    const company = await Company.findById(job.companyId);
    if (!company || company.verificationStatus !== 'Verified') {
      throw new AppError(
        'Company verification is required before publishing listings.',
        403
      );
    }
  }

  job.status = status;
  await job.save();

  res.status(200).json({
    success: true,
    message: `Listing status updated to ${status}.`,
    data: { job },
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new AppError('Job listing not found.', 404);
  }

  const isOwner = job.recruiterId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'Admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('Access denied. You cannot delete this job listing.', 403);
  }

  await Promise.all([
    Job.deleteOne({ _id: job._id }),
    SavedJob.deleteMany({ jobId: job._id }),
    Application.deleteMany({ jobId: job._id }),
    Report.deleteMany({ jobId: job._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Job listing removed successfully.',
  });
});

export const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id;
  const [company, jobs] = await Promise.all([
    Company.findOne({ ownerId: recruiterId }),
    Job.find({ recruiterId }).sort({ createdAt: -1 }),
  ]);

  const jobIds = jobs.map((j) => j._id);
  const applications = await Application.find({ jobId: { $in: jobIds } })
    .populate('candidateId', 'name email')
    .populate('jobId', 'title jobType')
    .sort({ appliedAt: -1 });

  const stats = {
    totalJobs: jobs.length,
    activeJobs: jobs.filter((j) => j.status === 'Published').length,
    draftJobs: jobs.filter((j) => j.status === 'Draft').length,
    closedJobs: jobs.filter((j) => j.status === 'Closed').length,
    totalApplications: applications.length,
    pendingApplications: applications.filter((a) => ['Applied', 'Under Review'].includes(a.status))
      .length,
    shortlistedCandidates: applications.filter((a) => a.status === 'Shortlisted').length,
    interviewsScheduled: applications.filter((a) => a.status === 'Interview Scheduled').length,
    hiredCount: applications.filter((a) => a.status === 'Hired').length,
  };

  res.status(200).json({
    success: true,
    data: {
      company,
      stats,
      recentApplications: applications.slice(0, 6),
      recentJobs: jobs.slice(0, 5),
    },
  });
});
