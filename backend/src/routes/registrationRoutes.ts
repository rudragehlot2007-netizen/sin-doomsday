import { Router } from 'express';
import {
  createRegistration,
  getMyRegistrations,
  getRegistrationById,
  cancelRegistration,
} from '../controllers/registrationController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { sensitiveRateLimiter } from '../middleware/rateLimiter.js';
import { createRegistrationSchema } from '../validators/registrationValidator.js';

const router = Router();

router.use(authenticate);

router.post('/', sensitiveRateLimiter, validate(createRegistrationSchema), createRegistration);
router.get('/my', getMyRegistrations);
router.get('/:registrationId', getRegistrationById);
router.post('/:registrationId/cancel', cancelRegistration);

export default router;
