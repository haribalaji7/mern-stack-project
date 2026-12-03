import { Router } from 'express';
import multer from 'multer';
import {
  applyToJob,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
  exportApplicantsCSV,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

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

router.post('/:jobId', protect, authorize('student'), upload.single('resume'), applyToJob);
router.get('/my', protect, authorize('student'), getMyApplications);
router.get('/job/:jobId', protect, authorize('admin'), getApplicantsForJob);
router.patch('/:id/status', protect, authorize('admin'), updateApplicationStatus);
router.get('/job/:jobId/export', protect, authorize('admin'), exportApplicantsCSV);

export default router;
