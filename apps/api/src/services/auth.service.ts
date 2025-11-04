import { prisma } from '@adify/database';
import { RegisterInput, LoginInput, addHours, addDays, generateHandle } from '@adify/shared';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import crypto from 'crypto';
import { AppError } from '../middleware/error-handler';
import { ERROR_CODES, SECURITY_CONFIG } from '@adify/shared';

export class AuthService {
  async register(data: RegisterInput) {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(400, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Generate handle if not provided
    const handle = data.handle || generateHandle(data.email);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        handle,
        status: 'ACTIVE',
      },
    });

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id);

    // Create session
    await this.createSession(user.id, refreshToken);

    // TODO: Send verification email (requires email service)

    return {
      user: {
        id: user.id,
        email: user.email,
        handle: user.handle,
      },
      accessToken,
      refreshToken,
    };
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

    // Verify 2FA if enabled
    if (user.twoFactorEnabled && data.twoFactorCode) {
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret!,
        encoding: 'base32',
        token: data.twoFactorCode,
      });

      if (!verified) {
        throw new AppError(401, ERROR_CODES.AUTH_INVALID_CREDENTIALS, 'Invalid 2FA code');
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id);

    // Create session
    await this.createSession(user.id, refreshToken);

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        handle: user.handle,
        displayName: user.displayName,
        roles: user.roles,
      },
      accessToken,
      refreshToken,
    };
  }

  async sendMagicLink(email: string) {
    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal if email exists
      return { success: true };
    }

    // Generate magic link token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = addHours(new Date(), 1); // 1 hour expiry

    // Store token in session table
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // TODO: Send email with magic link (requires email service)
    // const magicLink = `${DOMAINS.CLIENT}/auth/magic-link?token=${token}`;

    return { success: true };
  }

  async verifyMagicLink(token: string) {
    // Find session with token
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new AppError(401, ERROR_CODES.AUTH_TOKEN_EXPIRED, 'Invalid or expired magic link');
    }

    // Delete used magic link token
    await prisma.session.delete({ where: { id: session.id } });

    // Generate new tokens
    const { accessToken, refreshToken } = await this.generateTokens(session.userId);

    // Create session
    await this.createSession(session.userId, refreshToken);

    return {
      user: {
        id: session.user.id,
        email: session.user.email,
        handle: session.user.handle,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    // Find session with refresh token
    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date() || session.revokedAt) {
      throw new AppError(401, ERROR_CODES.AUTH_TOKEN_EXPIRED, 'Invalid or expired refresh token');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(session.userId);

    // Update session with new refresh token
    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: tokens.refreshToken,
        expiresAt: addDays(new Date(), SECURITY_CONFIG.REFRESH_TOKEN_EXPIRY_DAYS),
      },
    });

    return tokens;
  }

  async logout(refreshToken: string) {
    // Find and revoke session
    const session = await prisma.session.findUnique({
      where: { refreshToken },
    });

    if (session) {
      await prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });
    }

    return { success: true };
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

  // Helper methods
  private async generateTokens(userId: string) {
    // Generate access token (JWT will be signed by Fastify JWT plugin in routes)
    const accessToken = crypto.randomBytes(32).toString('hex');

    // Generate refresh token
    const refreshToken = crypto.randomBytes(32).toString('hex');

    return { accessToken, refreshToken };
  }

  private async createSession(userId: string, refreshToken: string) {
    // Delete old sessions for user (keep only 5 most recent)
    const sessions = await prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: 5,
    });

    if (sessions.length > 0) {
      await prisma.session.deleteMany({
        where: { id: { in: sessions.map((s) => s.id) } },
      });
    }

    // Create new session
    return await prisma.session.create({
      data: {
        userId,
        token: refreshToken,
        refreshToken,
        expiresAt: addDays(new Date(), SECURITY_CONFIG.REFRESH_TOKEN_EXPIRY_DAYS),
      },
    });
  }
}
