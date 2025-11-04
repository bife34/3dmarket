import { prisma } from '@adify/database';
import { RegisterInput, LoginInput } from '@adify/shared';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import { AppError } from '../middleware/error-handler';
import { ERROR_CODES } from '@adify/shared';

export class AuthService {
  async register(data: RegisterInput) {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(400, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        handle: data.handle,
        status: 'ACTIVE',
      },
    });

    // TODO: Send verification email
    // TODO: Generate JWT token
    return { userId: user.id, email: user.email };
  }

  async login(data: LoginInput) {
    // Find user
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.passwordHash) {
      throw new AppError(401, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid credentials');
    }

    // Verify password
    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid credentials');
    }

    // Check 2FA
    if (user.twoFactorEnabled && !data.twoFactorCode) {
      throw new AppError(401, ERROR_CODES.AUTH_2FA_REQUIRED, '2FA code required');
    }

    // TODO: Verify 2FA if enabled
    // TODO: Generate JWT tokens
    // TODO: Create session
    return { userId: user.id, email: user.email };
  }

  async sendMagicLink(email: string) {
    // TODO: Generate magic link token
    // TODO: Send email
    return true;
  }

  async verifyMagicLink(token: string) {
    // TODO: Verify token
    // TODO: Generate JWT tokens
    return { userId: 'user-id', email: 'user@example.com' };
  }

  async refreshToken(refreshToken: string) {
    // TODO: Verify refresh token
    // TODO: Generate new tokens
    return { accessToken: 'new-token', refreshToken: 'new-refresh' };
  }

  async logout(token: string) {
    // TODO: Invalidate token/session
    return true;
  }

  async getCurrentUser(userId: string) {
    return await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        handle: true,
        displayName: true,
        avatarUrl: true,
        roles: true,
        publicProfile: true,
        createdAt: true,
      },
    });
  }

  async enable2FA(userId: string) {
    const secret = speakeasy.generateSecret({ name: 'Adify' });
    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: secret.base32 },
    });
    return { secret: secret.base32, qrCode: secret.otpauth_url };
  }

  async verify2FA(userId: string, code: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret) {
      throw new AppError(400, ERROR_CODES.AUTH_INVALID_CREDENTIALS, '2FA not set up');
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: code,
    });

    if (!verified) {
      throw new AppError(401, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid 2FA code');
    }

    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
    });
  }

  async disable2FA(userId: string, code: string) {
    await this.verify2FA(userId, code);
    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: false, twoFactorSecret: null },
    });
  }
}
