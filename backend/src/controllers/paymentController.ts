import { Request, Response, NextFunction } from 'express';
import { Payment } from '../models/Payment.js';
import { Registration } from '../models/Registration.js';
import {
  createPaymentOrder,
  confirmPaymentAndRegistration,
  verifyWebhookSignature,
} from '../services/paymentService.js';

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const result = await createPaymentOrder({
      registrationId: req.body.registrationId,
      userId: req.user.userId,
      paymentMethod: req.body.paymentMethod,
      transactionReference: req.body.transactionReference,
    });

    res.status(201).json({
      success: true,
      payment: result.payment,
      razorpayOrder: result.razorpayOrder,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await confirmPaymentAndRegistration({
      razorpayOrderId: req.body.razorpayOrderId,
      razorpayPaymentId: req.body.razorpayPaymentId,
      razorpaySignature: req.body.razorpaySignature,
    });

    res.json({
      success: true,
      alreadyProcessed: result.alreadyProcessed,
      payment: result.payment,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleRazorpayWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const signature = req.headers['x-razorpay-signature'] as string | undefined;
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || JSON.stringify(req.body);

    if (!signature || !verifyWebhookSignature(rawBody, signature)) {
      res.status(400).json({ success: false, message: 'Invalid webhook signature' });
      return;
    }

    const eventType = req.body?.event;
    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const entity = req.body?.payload?.payment?.entity;
      const orderId = entity?.order_id;
      const paymentId = entity?.id;

      if (orderId && paymentId) {
        await confirmPaymentAndRegistration({
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          skipSignatureCheck: true,
        });
      }
    }

    res.json({ success: true, received: true });
  } catch (err) {
    next(err);
  }
}

export async function getPaymentsForRegistration(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const registration = await Registration.findOne({
      registrationId: req.params.registrationId,
    });
    if (!registration) {
      res.status(404).json({ success: false, message: 'Registration not found' });
      return;
    }

    const isOwner = registration.userId.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }

    const payments = await Payment.find({ registrationId: registration._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, payments });
  } catch (err) {
    next(err);
  }
}
