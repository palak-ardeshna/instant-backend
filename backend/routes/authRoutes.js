import express from 'express';
import { register, login, verifyOTP, resendOTP, googleAuth } from '../controllers/authController.js';
import { validateRegister, validateLogin } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/google-auth', googleAuth); // Add Google auth route

export default router;