import { FastifyInstance } from 'fastify';
import { registerSchema, loginSchema, magicLinkSchema } from '@adify/shared';
import { AuthService } from '../services/auth.service';
import { authenticate } from '../middleware/auth';

export async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService();

  // Register
  fastify.post('/register', async (request, reply) => {
    const data = registerSchema.parse(request.body);
    const result = await authService.register(data);
    return reply.send({ success: true, data: result });
  });

  // Login
  fastify.post('/login', async (request, reply) => {
    const data = loginSchema.parse(request.body);
    const result = await authService.login(data);
    return reply.send({ success: true, data: result });
  });

  // Magic link
  fastify.post('/magic-link', async (request, reply) => {
    const data = magicLinkSchema.parse(request.body);
    await authService.sendMagicLink(data.email);
    return reply.send({
      success: true,
      message: 'Magic link sent to your email',
    });
  });

  // Verify magic link
  fastify.get('/magic-link/verify', async (request, reply) => {
    const { token } = request.query as { token: string };
    const result = await authService.verifyMagicLink(token);
    return reply.send({ success: true, data: result });
  });

  // Refresh token
  fastify.post('/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };
    const result = await authService.refreshToken(refreshToken);
    return reply.send({ success: true, data: result });
  });

  // Logout
  fastify.post('/logout', { preHandler: authenticate }, async (request, reply) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (token) {
      await authService.logout(token);
    }
    return reply.send({ success: true });
  });

  // Get current user
  fastify.get('/me', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const user = await authService.getCurrentUser(authRequest.user.id);
    return reply.send({ success: true, data: user });
  });

  // Enable 2FA
  fastify.post('/2fa/enable', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const result = await authService.enable2FA(authRequest.user.id);
    return reply.send({ success: true, data: result });
  });

  // Verify 2FA
  fastify.post('/2fa/verify', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { code } = request.body as { code: string };
    await authService.verify2FA(authRequest.user.id, code);
    return reply.send({ success: true });
  });

  // Disable 2FA
  fastify.post('/2fa/disable', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { code } = request.body as { code: string };
    await authService.disable2FA(authRequest.user.id, code);
    return reply.send({ success: true });
  });
}
