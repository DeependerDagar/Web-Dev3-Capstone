import { Router } from 'express';
import { body } from 'express-validator';
import {
  applyToJob,
  getMyApplications,
  getRecruiterApplications,
  getApplicationById,
  updateApplicationStatus,
  scheduleInterview,
  downloadApplicationResume,
} from '../controllers/applicationController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import { APPLICATION_STATUSES } from '../models/Application.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorizeRoles('Candidate'),
  [
    body('jobId').isMongoId().withMessage('Valid jobId is required.'),
    body('coverLetter').optional().isLength({ max: 2500 }).withMessage('Cover note max 2500 chars.'),
  ],
  handleValidationErrors,
  applyToJob
);

router.get('/my', authorizeRoles('Candidate'), getMyApplications);
router.get('/recruiter', authorizeRoles('Recruiter'), getRecruiterApplications);
router.get('/:id', authorizeRoles('Candidate', 'Recruiter', 'Admin'), getApplicationById);
router.get('/:id/resume', authorizeRoles('Candidate', 'Recruiter', 'Admin'), downloadApplicationResume);

router.patch(
  '/:id/status',
  authorizeRoles('Recruiter'),
  [
    body('status').isIn(APPLICATION_STATUSES).withMessage('Invalid application status.'),
    body('candidateNote').optional().isLength({ max: 500 }).withMessage('Note max 500 characters.'),
    body('recruiterNotes').optional().isLength({ max: 2000 }).withMessage('Internal notes max 2000 characters.'),
  ],
  handleValidationErrors,
  updateApplicationStatus
);

router.patch(
  '/:id/interview',
  authorizeRoles('Recruiter'),
  [
    body('date').notEmpty().withMessage('Interview date is required.'),
    body('time').trim().notEmpty().withMessage('Interview time is required.'),
    body('mode').isIn(['Online', 'Offline']).withMessage('Mode must be Online or Offline.'),
    body('meetingLinkOrLocation')
      .trim()
      .notEmpty()
      .withMessage('Meeting link or physical location is required.'),
  ],
  handleValidationErrors,
  scheduleInterview
);

export default router;
