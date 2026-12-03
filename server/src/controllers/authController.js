import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const serializeUser = (user) => ({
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
});

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    user: serializeUser(user),
  });
};

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, collegeId, department, cgpa, graduationYear, skills } = req.body;

  let user = await User.findOne({ email });
  if (user) {
    const error = new Error('User already exists with this email');
    error.statusCode = 400;
    throw error;
  }

  user = await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: role || 'student',
    collegeId,
    department,
    cgpa: cgpa ? Number(cgpa) : undefined,
    graduationYear: graduationYear ? Number(graduationYear) : undefined,
    skills: Array.isArray(skills) ? skills : [],
  });

  sendTokenResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    const error = new Error('Please provide an email and password');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  sendTokenResponse(user, 200, res);
});

export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: 'Logged out' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({
    success: true,
    user: serializeUser(user),
  });
});
