import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCompany,
  getMyCompany,
  updateMyCompany,
  uploadCompanyLogo,
  getCompanyLogo,
  listCompanies,
  getCompanyById,
} from '../controllers/companyController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadLogoMulter } from '../middleware/upload.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

// Public routes
router.get('/', listCompanies);
router.get('/:id/logo', getCompanyLogo);

// Recruiter-protected routes
router.get('/my/profile', authenticate, authorizeRoles('Recruiter'), getMyCompany);

router.post(
  '/',
  authenticate,
  authorizeRoles('Recruiter'),
  [
    body('companyName').trim().isLength({ min: 2, max: 120 }).withMessage('Company name is required.'),
    body('description').trim().isLength({ min: 10, max: 2500 }).withMessage('Description must be at least 10 characters.'),
    body('location').trim().notEmpty().withMessage('Company location is required.'),
    body('industry').trim().notEmpty().withMessage('Industry is required.'),
    body('website').optional({ values: 'falsy' }).isURL().withMessage('Please enter a valid website URL.'),
  ],
  handleValidationErrors,
  createCompany
);

router.put(
  '/my/profile',
  authenticate,
  authorizeRoles('Recruiter'),
  [
    body('companyName').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Invalid company name.'),
    body('description').optional().trim().isLength({ min: 10, max: 2500 }).withMessage('Description must be at least 10 characters.'),
    body('website').optional({ values: 'falsy' }).isURL().withMessage('Please enter a valid website URL.'),
  ],
  handleValidationErrors,
  updateMyCompany
);

router.post(
  '/my/logo',
  authenticate,
  authorizeRoles('Recruiter'),
  uploadLogoMulter.single('logo'),
  uploadCompanyLogo
);

// Public company detail (keep after /my/... so 'my' isn't matched as :id)
router.get('/:id', getCompanyById);

export default router;
