import express from 'express';
import { registerApplicant, login, getCurrentUser, updateApplicantProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { registerApplicantValidation, loginValidation, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.post('/register', registerApplicantValidation, handleValidationErrors, registerApplicant);
router.post('/login', loginValidation, handleValidationErrors, login);
router.get('/me', authenticate, getCurrentUser);
router.put('/applicant/profile', authenticate, updateApplicantProfile);
export default router;
