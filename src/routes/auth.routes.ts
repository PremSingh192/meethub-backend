import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config/env';

const router = Router();
const authController = new AuthController();

const otpRateLimit = rateLimit({
  windowMs: config.rateLimit.otpWindowMs,
  max: config.rateLimit.otpMaxRequests,
  message: 'Too many OTP requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/send-otp', otpRateLimit, authController.sendOTP.bind(authController));
router.post('/verify-otp', authController.verifyOTP.bind(authController));
router.get('/profile', authController.getProfile.bind(authController));

export { router as authRoutes };
