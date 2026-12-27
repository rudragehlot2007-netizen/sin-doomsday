import crypto from 'node:crypto';
import mongoose, { Types } from 'mongoose';
import { env } from '../config/env.js';
import { getRazorpayClient, isRazorpayConfigured } from '../config/razorpay.js';
import { supportsTransactions } from '../config/database.js';
import { Registration } from '../models/Registration.js';
import { Payment, IPayment } from '../models/Payment.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import { sendRegistrationConfirmationEmail } from './emailService.js';

export async function createPaymentOrder(params: {
  registrationId: string;
  userId: string;
  paymentMethod: 'online' | 'offline';
  transactionReference?: string;
}): Promise<{
  payment: IPayment;
  razorpayOrder?: { id: string; amount: number; currency: string; keyId: string };
}> {
  const registration = await Registration.findOne({ registrationId: params.registrationId });
  if (!registration) {
    throw Object.assign(new Error('Registration not found'), { statusCode: 404 });
  }
  if (registration.userId.toString() !== params.userId) {
    throw Object.assign(new Error('Forbidden: not registration owner'), { statusCode: 403 });
  }
  if (registration.registrationStatus === 'cancelled') {
    throw Object.assign(new Error('Cannot pay for a cancelled registration'), { statusCode: 400 });
  }
  if (registration.paymentStatus === 'successful') {
    throw Object.assign(new Error('Registration is already paid'), { statusCode: 409 });
  }

  // Offline payment flow: create pending record for admin verification
  if (params.paymentMethod === 'offline') {
    const existingPending = await Payment.findOne({
      registrationId: registration._id,
      paymentMethod: 'offline',
      paymentStatus: 'pending',
    });
    if (existingPending) {
      return { payment: existingPending };
    }

    const payment = await Payment.create({
      registrationId: registration._id,
      userId: new Types.ObjectId(params.userId),
      paymentMethod: 'offline',
      paymentGateway: 'offline',
      amount: registration.totalAmount,
      currency: 'INR',
      transactionReference:
        params.transactionReference || `OFFLINE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      paymentStatus: 'pending',
    });

    return { payment };
  }

  // Online Razorpay flow — amount is strictly calculated on backend (in paise)
  const amountInPaise = registration.totalAmount * 100;
  let razorpayOrderId: string;

  const client = getRazorpayClient();
  if (client && isRazorpayConfigured()) {
    const order = await client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: registration.registrationId,
      notes: {
        registrationId: registration.registrationId,
        userId: params.userId,
      },
    });
    razorpayOrderId = order.id;
  } else {
    razorpayOrderId = `order_sim_${crypto.randomBytes(8).toString('hex')}`;
  }

  const payment = await Payment.create({
    registrationId: registration._id,
    userId: new Types.ObjectId(params.userId),
    paymentMethod: 'online',
    paymentGateway: 'razorpay',
    amount: registration.totalAmount,
    currency: 'INR',
    razorpayOrderId,
    razorpaySignatureVerified: false,
    paymentStatus: 'pending',
  });

  return {
    payment,
    razorpayOrder: {
      id: razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
      keyId: env.razorpay.keyId,
    },
  };
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpaySignature));
}

export function verifyWebhookSignature(rawBody: string | Buffer, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function confirmPaymentAndRegistration(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  skipSignatureCheck?: boolean;
}): Promise<{ payment: IPayment; alreadyProcessed: boolean }> {
  const payment = await Payment.findOne({ razorpayOrderId: params.razorpayOrderId });
  if (!payment) {
    throw Object.assign(new Error('Payment order not found'), { statusCode: 404 });
  }

  // Idempotency: if already successful, return without re-processing
  if (payment.paymentStatus === 'successful') {
    return { payment, alreadyProcessed: true };
  }

  if (!params.skipSignatureCheck) {
    if (!params.razorpaySignature) {
      throw Object.assign(new Error('Missing Razorpay signature'), { statusCode: 400 });
    }
    const isValid = verifyRazorpaySignature(
      params.razorpayOrderId,
      params.razorpayPaymentId,
      params.razorpaySignature
    );
    if (!isValid) {
      payment.paymentStatus = 'failed';
      await payment.save();
      throw Object.assign(new Error('Invalid Razorpay payment signature'), { statusCode: 400 });
    }
  }

  const useTx = await supportsTransactions();
  const session = useTx ? await mongoose.startSession() : null;

  const updateDocs = async (sess: mongoose.ClientSession | null) => {
    const opts = sess ? { session: sess } : {};

    payment.razorpayPaymentId = params.razorpayPaymentId;
    payment.razorpaySignatureVerified = true;
    payment.paymentStatus = 'successful';
    payment.verifiedAt = new Date();
    await payment.save(opts);

    const registration = await Registration.findByIdAndUpdate(
      payment.registrationId,
      {
        $set: {
          paymentStatus: 'successful',
          registrationStatus: 'confirmed',
        },
      },
      { new: true, ...opts }
    );

    return registration;
  };

  let registration;
  try {
    if (session) {
      await session.withTransaction(async () => {
        registration = await updateDocs(session);
      });
    } else {
      registration = await updateDocs(null);
    }
  } finally {
    if (session) await session.endSession();
  }

  if (registration) {
    const [user, event] = await Promise.all([
      User.findById(registration.userId),
      Event.findById(registration.eventId),
    ]);
    if (user && event) {
      sendRegistrationConfirmationEmail({
        to: user.email,
        fullName: user.fullName,
        registrationId: registration.registrationId,
        eventName: event.name,
        totalAmount: registration.totalAmount,
        participantCount: registration.participantCount,
      }).catch((err) => console.error('[Email] Failed:', err));
    }
  }

  return { payment, alreadyProcessed: false };
}

export async function verifyOfflinePaymentByAdmin(params: {
  paymentId: string;
  adminId: string;
  status: 'successful' | 'failed';
  transactionReference?: string;
}): Promise<IPayment> {
  const payment = await Payment.findById(params.paymentId);
  if (!payment) {
    throw Object.assign(new Error('Payment record not found'), { statusCode: 404 });
  }
  if (payment.paymentStatus === 'successful') {
    throw Object.assign(new Error('Payment is already verified'), { statusCode: 409 });
  }

  payment.paymentStatus = params.status;
  payment.verifiedBy = new Types.ObjectId(params.adminId);
  payment.verifiedAt = new Date();
  if (params.transactionReference) {
    payment.transactionReference = params.transactionReference;
  }
  await payment.save();

  await Registration.findByIdAndUpdate(payment.registrationId, {
    $set: {
      paymentStatus: params.status,
      registrationStatus: params.status === 'successful' ? 'confirmed' : 'pending',
    },
  });

  return payment;
}
