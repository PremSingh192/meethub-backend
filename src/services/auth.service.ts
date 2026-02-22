import { AppDataSource } from '../config/db';
import { User } from '../entities/user.entity';
import { OTP } from '../entities/otp.entity';
import { generateOTP } from '../helpers/generateOtp';
import { generateToken, verifyToken, JWTPayload } from '../helpers/jwt';
import { AUTH_CONSTANTS } from '../constants/auth.constants';
import { config } from '../config/env';
import nodemailer from 'nodemailer';
import { MoreThan } from 'typeorm';

const userRepository = AppDataSource.getRepository(User);
const otpRepository = AppDataSource.getRepository(OTP);

export class AuthService {
  private emailTransporter: nodemailer.Transporter;

  constructor() {
    this.emailTransporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }

  async sendOTP(email: string): Promise<{ message: string }> {
    let user = await userRepository.findOne({ where: { email } });

    if (!user) {
      user = userRepository.create({
        email,
        name: email.split('@')[0],
        is_verified: false,
      });
      await userRepository.save(user);
    }

    const otp = generateOTP(AUTH_CONSTANTS.OTP_LENGTH);
    const expiresAt = new Date(Date.now() + AUTH_CONSTANTS.OTP_EXPIRY_MINUTES * 60 * 1000);

    await otpRepository
      .createQueryBuilder()
      .update(OTP)
      .set({ is_used: true })
      .where('email = :email AND is_used = :isUsed', { email, isUsed: false })
      .execute();

    const otpRecord = otpRepository.create({
      email,
      otp,
      expires_at: expiresAt,
      is_used: false,
    });
    await otpRepository.save(otpRecord);

    try {
      await this.emailTransporter.sendMail({
        from: config.email.from,
        to: email,
        subject: AUTH_CONSTANTS.EMAIL_SUBJECT,
        html: AUTH_CONSTANTS.EMAIL_TEMPLATE(otp),
      });
    } catch (error) {
      console.error('Failed to send email:', error);
      throw new Error('Failed to send OTP email');
    }

    return { message: 'OTP sent successfully' };
  }

  async verifyOTP(email: string, otp: string): Promise<{ token: string; user: any }> {
    const otpRecord = await otpRepository.findOne({
      where: {
        email,
        otp,
        is_used: false,
        expires_at: MoreThan(new Date()),
      },
    });

    if (!otpRecord) {
      throw new Error('Invalid or expired OTP');
    }

    await otpRepository.update(otpRecord.id, { is_used: true });

    let user = await userRepository.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.is_verified) {
      await userRepository.update(user.id, { is_verified: true });
      user.is_verified = true;
    }

    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
    };

    const token = generateToken(payload);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        is_verified: user.is_verified,
      },
    };
  }

  async validateToken(token: string): Promise<JWTPayload> {
    try {
      return verifyToken(token);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async getUserById(userId: string): Promise<any> {
    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      is_verified: user.is_verified,
    };
  }
}
