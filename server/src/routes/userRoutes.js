import { Router } from 'express';
import multer from 'multer';
import { getProfile, updateProfile, getSavedJobs, toggleSavedJob } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('resume'), updateProfile);
router.get('/saved-jobs', protect, getSavedJobs);
router.post('/saved-jobs/:jobId', protect, toggleSavedJob);

export default router;
