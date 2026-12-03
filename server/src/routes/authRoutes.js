import { Router } from 'express';
import { z } from 'zod';
import { register, login, logout, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'admin']).optional(),
  collegeId: z.string().optional(),
  department: z.string().optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  graduationYear: z.coerce.number().optional(),
  skills: z.array(z.string()).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

router.post('/register', (req, res, next) => {
  try {
    req.body = registerSchema.parse(req.body);
    next();
  } catch (err) {
    next(err);
  }
}, register);

router.post('/login', (req, res, next) => {
  try {
    req.body = loginSchema.parse(req.body);
    next();
  } catch (err) {
    next(err);
  }
}, login);

router.get('/me', protect, getMe);
router.post('/logout', logout);

export default router;
