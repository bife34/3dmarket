import { FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from './error-handler';
import { ERROR_CODES } from '@adify/shared';
import { prisma, UserRole } from '@adify/database';

export interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: string;
    email: string;
    roles: UserRole[];
  };
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
    const payload = request.user as any;

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, roles: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError(401, ERROR_CODES.AUTH_UNAUTHORIZED, 'User not found or inactive');
    }

    (request as AuthenticatedRequest).user = {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  } catch (error) {
    throw new AppError(401, ERROR_CODES.AUTH_UNAUTHORIZED, 'Invalid or expired token');
  }
}

export function requireRoles(...roles: UserRole[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const authRequest = request as AuthenticatedRequest;

    if (!authRequest.user) {
      throw new AppError(401, ERROR_CODES.AUTH_UNAUTHORIZED, 'Authentication required');
    }

    const hasRole = roles.some((role) => authRequest.user.roles.includes(role));

    if (!hasRole) {
      throw new AppError(
        403,
        ERROR_CODES.AUTH_UNAUTHORIZED,
        `Required roles: ${roles.join(', ')}`
      );
    }
  };
}

export const requireAdmin = requireRoles('SUPER_ADMIN', 'MODERATOR', 'OPS');
export const requireModerator = requireRoles('SUPER_ADMIN', 'MODERATOR');
export const requireSuperAdmin = requireRoles('SUPER_ADMIN');
