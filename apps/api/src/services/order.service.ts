import { prisma } from '@adify/database';
import { CreateOrderInput } from '@adify/shared';
import Stripe from 'stripe';
import { config } from '../config';

const stripe = new Stripe(config.stripe.secretKey, { apiVersion: '2023-10-16' });

export class OrderService {
  async createOrder(userId: string, data: CreateOrderInput) {
    // TODO: Verify quote signature and expiry
    // TODO: Create order in database
    // TODO: Create Stripe payment intent
    // TODO: Return client secret for payment
    return { orderId: 'order-id', clientSecret: 'stripe-secret' };
  }

  async getOrder(orderId: string, userId: string) {
    return await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: { include: { tile: true } } },
    });
  }

  async getUserOrders(userId: string) {
    return await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { tile: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async refundOrder(orderId: string, reason: string) {
    // TODO: Process Stripe refund
    // TODO: Update order status
    // TODO: Update tiles status
    // TODO: Void certificates
    return { success: true };
  }

  async handleStripeWebhook(rawBody: any, signature: string) {
    // TODO: Verify webhook signature
    // TODO: Handle payment_intent.succeeded
    // TODO: Handle payment_intent.failed
    // TODO: Update order status
    // TODO: Trigger tile commit and certificate generation
    return true;
  }
}
