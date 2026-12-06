import { Router } from 'express';
import { body } from 'express-validator';
import { createReport } from '../controllers/reportController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorizeRoles('Candidate', 'Recruiter'),
  [
    body('jobId').isMongoId().withMessage('Valid jobId is required.'),
    body('reason')
      .isIn([
        'Misleading Job Details',
        'Fake Company or Scam',
        'Requests Money / Fee',
        'Spam or Duplicate',
        'Inappropriate Content',
        'Other',
      ])
      .withMessage('Please select a valid report reason.'),
    body('description')
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Please provide at least 10 characters describing the issue.'),
  ],
  handleValidationErrors,
  createReport
);

export default router;
