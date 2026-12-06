import { Router } from 'express';
import { body } from 'express-validator';
import {
  getJobs,
  getJobById,
  createJob,
  getRecruiterJobs,
  updateJob,
  updateJobStatus,
  deleteJob,
  getRecruiterDashboard,
} from '../controllers/jobController.js';
import { authenticate, authorizeRoles, optionalAuth } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

// Recruiter-specific routes (placed before /:id)
router.get('/recruiter/dashboard', authenticate, authorizeRoles('Recruiter'), getRecruiterDashboard);
router.get('/recruiter/my', authenticate, authorizeRoles('Recruiter'), getRecruiterJobs);

// Public listing routes with optional candidate match enrichment
router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);

const jobValidators = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Job title must be 3-120 characters.'),
  body('description').trim().isLength({ min: 20, max: 5000 }).withMessage('Job description must be at least 20 characters.'),
  body('location').trim().notEmpty().withMessage('Location is required.'),
  body('jobType').isIn(['Internship', 'Full-time', 'Part-time']).withMessage('Invalid job type.'),
  body('workMode').isIn(['Remote', 'Hybrid', 'On-site']).withMessage('Invalid work mode.'),
  body('deadline').isISO8601().withMessage('Please provide a valid deadline date.'),
];

router.post('/', authenticate, authorizeRoles('Recruiter'), jobValidators, handleValidationErrors, createJob);
router.put('/:id', authenticate, authorizeRoles('Recruiter'), handleValidationErrors, updateJob);
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('Recruiter'),
  [body('status').isIn(['Draft', 'Published', 'Closed']).withMessage('Invalid status.')],
  handleValidationErrors,
  updateJobStatus
);
router.delete('/:id', authenticate, authorizeRoles('Recruiter', 'Admin'), deleteJob);

export default router;
