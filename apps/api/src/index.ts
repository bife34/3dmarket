import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import { config } from './config';
import { logger } from './lib/logger';
import { connectDatabase } from '@adify/database';
import { setupRoutes } from './routes';
import { errorHandler } from './middleware/error-handler';

async function startServer() {
  const fastify = Fastify({
    logger: logger,
    trustProxy: true,
    bodyLimit: 10 * 1024 * 1024, // 10MB
  });

  try {
    // Connect to database
    await connectDatabase();

    // Register plugins
    await fastify.register(cors, {
      origin: config.cors.origins,
      credentials: true,
    });

    await fastify.register(helmet, {
      contentSecurityPolicy: false, // Configure as needed
    });

    await fastify.register(rateLimit, {
      max: config.rateLimit.max,
      timeWindow: config.rateLimit.timeWindow,
      redis: config.redis.url,
    });

    await fastify.register(jwt, {
      secret: config.jwt.secret,
      sign: {
        expiresIn: config.jwt.expiresIn,
      },
    });

    await fastify.register(multipart, {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    });

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Setup routes
    await setupRoutes(fastify);

    // Error handler
    fastify.setErrorHandler(errorHandler);

    // Start server
    await fastify.listen({
      port: config.port,
      host: config.host,
    });

    logger.info(`✓ API server running on ${config.host}:${config.port}`);
  } catch (error) {
    logger.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

startServer();
