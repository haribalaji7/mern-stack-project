import { Router } from 'express';
import {
  getJobs,
  getAdminStats,
  getJob,
  createJob,
  updateJob,
  patchJobStatus,
  deleteJob,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getJobs);
router.get('/admin/stats', protect, authorize('admin'), getAdminStats);
router.get('/:id', getJob);
router.post('/', protect, authorize('admin'), createJob);
router.put('/:id', protect, authorize('admin'), updateJob);
router.patch('/:id/status', protect, authorize('admin'), patchJobStatus);
router.delete('/:id', protect, authorize('admin'), deleteJob);

export default router;
