import { Router } from 'express';
import { body } from 'express-validator';
import {
  getMyProfile,
  updateMyProfile,
  uploadResume,
  downloadMyResume,
  downloadAuthorizedResume,
  getCandidateDashboard,
} from '../controllers/candidateController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadResumeMulter } from '../middleware/upload.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', authorizeRoles('Candidate'), getCandidateDashboard);
router.get('/profile', authorizeRoles('Candidate'), getMyProfile);

router.put(
  '/profile',
  authorizeRoles('Candidate'),
  [
    body('headline').optional().isLength({ max: 140 }).withMessage('Headline max 140 characters.'),
    body('portfolioUrl').optional({ values: 'falsy' }).isURL().withMessage('Invalid portfolio URL.'),
    body('githubUrl').optional({ values: 'falsy' }).isURL().withMessage('Invalid GitHub URL.'),
    body('linkedinUrl').optional({ values: 'falsy' }).isURL().withMessage('Invalid LinkedIn URL.'),
  ],
  handleValidationErrors,
  updateMyProfile
);

router.post(
  '/resume',
  authorizeRoles('Candidate'),
  uploadResumeMulter.single('resume'),
  uploadResume
);

router.get('/resume/me', authorizeRoles('Candidate'), downloadMyResume);
router.get(
  '/:candidateId/resume',
  authorizeRoles('Candidate', 'Recruiter', 'Admin'),
  downloadAuthorizedResume
);

export default router;
