import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadResumeBuffer } from '../utils/uploadResume.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  res.status(200).json({ success: true, user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, cgpa, graduationYear, skills, links } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (name) user.name = name;
  if (department !== undefined) user.department = department;
  if (cgpa !== undefined && cgpa !== '') user.cgpa = Number(cgpa);
  if (graduationYear !== undefined && graduationYear !== '') user.graduationYear = Number(graduationYear);
  if (skills !== undefined) {
    user.skills = Array.isArray(skills)
      ? skills
      : String(skills).split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (links) user.links = { ...(user.links?.toObject ? user.links.toObject() : user.links), ...links };

  if (req.file) {
    user.resumeUrl = await uploadResumeBuffer(req.file, 'resumes');
  }

  await user.save();

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      collegeId: user.collegeId,
      department: user.department,
      cgpa: user.cgpa,
      graduationYear: user.graduationYear,
      skills: user.skills,
      resumeUrl: user.resumeUrl,
      links: user.links,
      savedJobs: user.savedJobs || [],
    },
  });
});

export const getSavedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('savedJobs');
  res.status(200).json({
    success: true,
    data: user?.savedJobs || [],
  });
});

export const toggleSavedJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const user = await User.findById(req.user.id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const exists = user.savedJobs.some((id) => id.toString() === jobId);
  if (exists) {
    user.savedJobs = user.savedJobs.filter((id) => id.toString() !== jobId);
  } else {
    user.savedJobs.push(jobId);
  }
  await user.save();

  res.status(200).json({
    success: true,
    saved: !exists,
    savedJobs: user.savedJobs,
  });
});
