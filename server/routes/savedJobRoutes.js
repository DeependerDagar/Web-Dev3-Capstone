import { Router } from 'express';
import { body } from 'express-validator';
import { getSavedJobs, saveJob, removeSavedJob } from '../controllers/savedJobController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate, authorizeRoles('Candidate'));

router.get('/', getSavedJobs);
router.post(
  '/',
  [body('jobId').isMongoId().withMessage('Valid jobId is required.')],
  handleValidationErrors,
  saveJob
);
router.delete('/:jobId', removeSavedJob);

export default router;
