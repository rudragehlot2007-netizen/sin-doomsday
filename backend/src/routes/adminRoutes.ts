import { Router } from 'express';
import {
  getDashboardStats,
  listAllRegistrations,
  listAllPayments,
  adminVerifyPayment,
  adminUpdateEvent,
  adminListExhibitors,
  adminUpdateExhibitor,
  adminCreateAnnouncement,
} from '../controllers/adminController.js';
import { checkInParticipant } from '../controllers/checkInController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { adminVerifyPaymentSchema } from '../validators/paymentValidator.js';
import { adminExhibitorUpdateSchema } from '../validators/exhibitorValidator.js';

const router = Router();

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/dashboard', getDashboardStats);
router.get('/registrations', listAllRegistrations);
router.get('/payments', listAllPayments);
router.patch('/payments/:id/verify', validate(adminVerifyPaymentSchema), adminVerifyPayment);
router.patch('/events/:id', adminUpdateEvent);
router.get('/exhibitors', adminListExhibitors);
router.patch('/exhibitors/:id', validate(adminExhibitorUpdateSchema), adminUpdateExhibitor);
router.post('/announcements', adminCreateAnnouncement);
router.post('/check-in', checkInParticipant);

export default router;
