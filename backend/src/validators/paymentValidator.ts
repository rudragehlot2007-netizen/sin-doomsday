import { z } from 'zod';

export const createOrderSchema = z.object({
  registrationId: z.string().trim().min(1),
  paymentMethod: z.enum(['online', 'offline']).default('online'),
  transactionReference: z.string().trim().max(100).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().trim().min(1),
  razorpayPaymentId: z.string().trim().min(1),
  razorpaySignature: z.string().trim().min(1),
});

export const adminVerifyPaymentSchema = z.object({
  status: z.enum(['successful', 'failed']),
  transactionReference: z.string().trim().max(100).optional(),
});
