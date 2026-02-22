import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { sendError } from '../helpers/response';

const authService = new AuthService();

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    // Log token reception
    console.log('🔐 Auth Middleware - Request URL:', req.originalUrl);
    console.log('🔐 Auth Middleware - Authorization Header:', authHeader ? 'Present' : 'Missing');
    console.log('🔐 Auth Middleware - Token Extracted:', token ? 'Yes' : 'No');

    if (!token) {
      console.log('❌ Auth Middleware - No token provided');
      return sendError(res, 'Access token required', 401);
    }

    const payload = await authService.validateToken(token);
    req.user = payload;
    
    console.log('✅ Auth Middleware - Token validated successfully');
    console.log('✅ Auth Middleware - User ID:', payload.userId);
    console.log('✅ Auth Middleware - User Email:', payload.email);
    
    next();
  } catch (error: any) {
    console.log('❌ Auth Middleware - Token validation failed:', error.message);
    return sendError(res, error.message || 'Invalid token', 401);
  }
};
