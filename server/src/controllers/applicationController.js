import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadResumeBuffer } from '../utils/uploadResume.js';

export const applyToJob = asyncHandler(async (req, res, next) => {
  const { jobId } = req.params;
  const { coverNote } = req.body;

  const job = await Job.findById(jobId);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.status !== 'Active') {
    const error = new Error('This job is not currently active');
    error.statusCode = 400;
    throw error;
  }

  const student = await User.findById(req.user.id);
  if (student.cgpa && job.minCgpa && student.cgpa < job.minCgpa) {
    const error = new Error(
      `You do not meet the minimum CGPA requirement of ${job.minCgpa}`
    );
    error.statusCode = 400;
    throw error;
  }

  const existing = await Application.findOne({ jobId, studentId: req.user.id });
  if (existing) {
    const error = new Error('You have already applied to this job');
    error.statusCode = 400;
    throw error;
  }

  let resumeUrl = student.resumeUrl;
  if (req.file) {
    resumeUrl = await uploadResumeBuffer(req.file, 'applications');
  }
  if (!resumeUrl) {
    const error = new Error('No resume provided. Please upload a resume or add one to your profile.');
    error.statusCode = 400;
    throw error;
  }

  const application = await Application.create({
    jobId,
    studentId: req.user.id,
    resumeUrl,
    coverNote,
    status: 'Submitted',
    timeline: [
      {
        status: 'Submitted',
        timestamp: new Date(),
        notes: 'Application successfully lodged.',
      },
    ],
  });

  job.applicantCount = (job.applicantCount || 0) + 1;
  await job.save();

  res.status(201).json({ success: true, data: application });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ studentId: req.user.id })
    .populate('jobId', 'title companyName companyLogo type category workplaceType location stipend deadline status')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: applications.length, data: applications });
});

export const getApplicantsForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to view applicants for this job');
    error.statusCode = 403;
    throw error;
  }

  const applications = await Application.find({ jobId })
    .populate('studentId', 'name email collegeId department cgpa graduationYear skills resumeUrl links')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: applications.length, data: applications });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, adminFeedback } = req.body;

  const application = await Application.findById(req.params.id);
  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  const job = await Job.findById(application.jobId);
  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to update this application');
    error.statusCode = 403;
    throw error;
  }

  application.status = status;
  if (adminFeedback) application.adminFeedback = adminFeedback;

  application.timeline.push({
    status,
    timestamp: new Date(),
    notes: adminFeedback || `Status updated to ${status}`,
  });

  await application.save();

  res.status(200).json({ success: true, data: application });
});

export const exportApplicantsCSV = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Not authorized to export applicants for this job');
    error.statusCode = 403;
    throw error;
  }

  const applications = await Application.find({ jobId })
    .populate('studentId', 'name email collegeId department cgpa graduationYear skills resumeUrl')
    .sort({ createdAt: -1 });

  const headers = [
    'Student Name',
    'Email',
    'College ID',
    'Department',
    'CGPA',
    'Graduation Year',
    'Skills',
    'Status',
    'Applied At',
    'Resume URL',
    'Admin Feedback',
  ];

  const rows = applications.map((app) => [
    app.studentId.name || '',
    app.studentId.email || '',
    app.studentId.collegeId || '',
    app.studentId.department || '',
    app.studentId.cgpa || '',
    app.studentId.graduationYear || '',
    (app.studentId.skills || []).join('; '),
    app.status,
    app.createdAt.toISOString(),
    app.resumeUrl || '',
    app.adminFeedback || '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=applicants_${jobId}.csv`);
  res.status(200).send(csv);
});
