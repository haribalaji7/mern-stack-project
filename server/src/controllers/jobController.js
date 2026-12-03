import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getJobs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    type,
    workplaceType,
    status = 'Active',
    minStipend,
    maxStipend,
    sort = 'newest',
  } = req.query;

  const query = {};

  if (status) query.status = status;
  if (category) query.category = category;
  if (type) query.type = type;
  if (workplaceType) query.workplaceType = workplaceType;

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { requiredSkills: { $regex: search, $options: 'i' } },
    ];
  }

  if (minStipend || maxStipend) {
    query['stipend.amount'] = {};
    if (minStipend) query['stipend.amount'].$gte = Number(minStipend);
    if (maxStipend) query['stipend.amount'].$lte = Number(maxStipend);
  }

  const sortMap = {
    newest: { createdAt: -1 },
    stipend_desc: { 'stipend.amount': -1, createdAt: -1 },
    deadline_asc: { deadline: 1, createdAt: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const skip = (Number(page) - 1) * Number(limit);

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .sort(sortOrder)
      .skip(skip)
      .limit(Number(limit)),
    Job.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: jobs.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    data: jobs,
  });
});

export const getAdminStats = asyncHandler(async (req, res) => {
  const [jobs, applications, recentApplications] = await Promise.all([
    Job.find().select('status requiredSkills applicantCount'),
    Application.find().select('status createdAt'),
    Application.find()
      .populate('studentId', 'name email collegeId department cgpa')
      .populate('jobId', 'title companyName')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const jobStats = {
    total: jobs.length,
    active: jobs.filter((j) => j.status === 'Active').length,
    closed: jobs.filter((j) => j.status === 'Closed').length,
    draft: jobs.filter((j) => j.status === 'Draft').length,
  };

  const stages = ['Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Accepted', 'Rejected'];
  const pipeline = stages.reduce((acc, stage) => {
    acc[stage] = applications.filter((a) => a.status === stage).length;
    return acc;
  }, { total: applications.length });

  const skillCounts = {};
  jobs.forEach((job) => {
    (job.requiredSkills || []).forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });

  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([skill, count]) => ({ skill, count }));

  res.status(200).json({
    success: true,
    data: {
      jobStats,
      pipeline,
      topSkills,
      recentApplications,
    },
  });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }
  res.status(200).json({ success: true, data: job });
});

export const createJob = asyncHandler(async (req, res) => {
  req.body.postedBy = req.user.id;
  const job = await Job.create(req.body);
  res.status(201).json({ success: true, data: job });
});

export const updateJob = asyncHandler(async (req, res) => {
  let job = await Job.findById(req.params.id);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to update this job');
    error.statusCode = 403;
    throw error;
  }

  job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: job });
});

export const patchJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  let job = await Job.findById(req.params.id);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to update this job');
    error.statusCode = 403;
    throw error;
  }

  job = await Job.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, data: job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to delete this job');
    error.statusCode = 403;
    throw error;
  }

  await job.deleteOne();
  res.status(200).json({ success: true, message: 'Job removed' });
});
