import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  database: {
    url: process.env.DB_URL || 'postgresql://username:password@localhost:5432/googlemeet',
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  // Email
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@googlemeet.com',
  },
  
  // Rate Limiting
  rateLimit: {
    otpWindowMs: parseInt(process.env.OTP_RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
    otpMaxRequests: parseInt(process.env.OTP_RATE_LIMIT_MAX || '5'),
  },
  
  // Meeting
  meeting: {
    roomCodeLength: parseInt(process.env.ROOM_CODE_LENGTH || '6'),
    defaultRoomExpiryHours: parseInt(process.env.DEFAULT_ROOM_EXPIRY_HOURS || '24'),
  },
};
