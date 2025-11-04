import { FastifyInstance } from 'fastify';
import { authenticate, requireAdmin } from '../middleware/auth';
import { OrderService } from '../services/order.service';
import { createOrderSchema } from '@adify/shared';

export async function orderRoutes(fastify: FastifyInstance) {
  const orderService = new OrderService();

  // Create order
  fastify.post('/', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const data = createOrderSchema.parse(request.body);
    const order = await orderService.createOrder(authRequest.user.id, data);
    return reply.send({ success: true, data: order });
  });

  // Get order by ID
  fastify.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const order = await orderService.getOrder(id, authRequest.user.id);
    return reply.send({ success: true, data: order });
  });

  // Get my orders
  fastify.get('/my/orders', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const orders = await orderService.getUserOrders(authRequest.user.id);
    return reply.send({ success: true, data: orders });
  });

  // Process refund (admin only)
  fastify.post('/:id/refund', { preHandler: [authenticate, requireAdmin] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { reason } = request.body as { reason: string };
    const refund = await orderService.refundOrder(id, reason);
    return reply.send({ success: true, data: refund });
  });

  // Stripe webhook
  fastify.post('/webhook/stripe', async (request, reply) => {
    const signature = request.headers['stripe-signature'] as string;
    const rawBody = request.body as any;
    await orderService.handleStripeWebhook(rawBody, signature);
    return reply.send({ success: true });
  });
}
