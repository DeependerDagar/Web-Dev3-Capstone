import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAdminDashboard,
  getUsers,
  updateUserStatus,
  getAdminCompanies,
  updateCompanyVerification,
  getAdminJobs,
  adminUpdateJobStatus,
  getAdminReports,
  resolveReport,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate, authorizeRoles('Admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getUsers);
router.patch(
  '/users/:id/status',
  [body('accountStatus').isIn(['Active', 'Suspended']).withMessage('Invalid account status.')],
  handleValidationErrors,
  updateUserStatus
);

router.get('/companies', getAdminCompanies);
router.patch(
  '/companies/:id/verification',
  [
    body('verificationStatus')
      .isIn(['Verified', 'Rejected', 'Pending'])
      .withMessage('Invalid verification status.'),
  ],
  handleValidationErrors,
  updateCompanyVerification
);

router.get('/jobs', getAdminJobs);
router.patch(
  '/jobs/:id/status',
  [body('status').isIn(['Draft', 'Published', 'Closed']).withMessage('Invalid job status.')],
  handleValidationErrors,
  adminUpdateJobStatus
);

router.get('/reports', getAdminReports);
router.patch(
  '/reports/:id',
  [body('action').isIn(['Dismiss', 'RemoveListing']).withMessage('Invalid action.')],
  handleValidationErrors,
  resolveReport
);

export default router;
