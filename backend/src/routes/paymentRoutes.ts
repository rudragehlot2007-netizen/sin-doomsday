import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  handleRazorpayWebhook,
  getPaymentsForRegistration,
} from '../controllers/paymentController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { sensitiveRateLimiter } from '../middleware/rateLimiter.js';
import { createOrderSchema, verifyPaymentSchema } from '../validators/paymentValidator.js';

const router = Router();

// Webhook endpoint (verified via Razorpay HMAC signature)
router.post('/webhook', handleRazorpayWebhook);

router.use(authenticate);

router.post('/create-order', sensitiveRateLimiter, validate(createOrderSchema), createOrder);
router.post('/verify', sensitiveRateLimiter, validate(verifyPaymentSchema), verifyPayment);
router.get('/:registrationId', getPaymentsForRegistration);

export default router;
