import { Router } from 'express';
import { body } from 'express-validator';
import { updateAccount, changePassword } from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.put(
  '/account',
  [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters.')],
  handleValidationErrors,
  updateAccount
);

router.patch(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long.')
      .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      .withMessage('New password must include at least one letter and one number.'),
  ],
  handleValidationErrors,
  changePassword
);

export default router;
