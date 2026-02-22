import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { sendSuccess, sendError } from '../helpers/response';
import Joi from 'joi';

const authService = new AuthService();

const sendOTPSchema = Joi.object({
  email: Joi.string().email().required(),
});

const verifyOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).pattern(/^\d+$/).required(),
});

export class AuthController {
  async sendOTP(req: Request, res: Response) {
    try {
      const { error } = sendOTPSchema.validate(req.body);
      if (error) {
        return sendError(res, 'Invalid email format', 400, error.details[0].message);
      }

      const { email } = req.body;
      const result = await authService.sendOTP(email);
      
      return sendSuccess(res, 'OTP sent successfully', result);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to send OTP', 500);
    }
  }

  async verifyOTP(req: Request, res: Response) {
    try {
      const { error } = verifyOTPSchema.validate(req.body);
      if (error) {
        return sendError(res, 'Invalid request data', 400, error.details[0].message);
      }

      const { email, otp } = req.body;
      const result = await authService.verifyOTP(email, otp);
      
      return sendSuccess(res, 'OTP verified successfully', result);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to verify OTP', 401);
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return sendError(res, 'User not authenticated', 401);
      }

      const user = await authService.getUserById(userId);
      return sendSuccess(res, 'Profile retrieved successfully', user);
    } catch (error: any) {
      return sendError(res, error.message || 'Failed to get profile', 500);
    }
  }
}
