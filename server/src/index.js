import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import errorHandler from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import connectDB from './config/db.js';
import { uploadsRoot } from './utils/uploadResume.js';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));
app.use(cookieParser());

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({
  origin: (origin, cb) => {
    if (
      !origin ||
      origin === allowedOrigin ||
      (process.env.VERCEL_URL && origin === `https://${process.env.VERCEL_URL}`) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
      (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    ) {
      return cb(null, true);
    }
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsRoot));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Internship Portal API is running',
    env: process.env.VERCEL
      ? 'vercel'
      : process.env.RENDER
      ? 'render'
      : (process.env.NODE_ENV || 'development'),
    dbConfigured: Boolean(process.env.MONGO_URI),
  });
});

// Ensure MongoDB is connected before database-backed API routes
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

app.use(errorHandler);

if (!process.env.VERCEL) {
  connectDB().catch((err) => {
    console.error(`Initial DB connection deferred: ${err.message}`);
  });
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}

export default app;
