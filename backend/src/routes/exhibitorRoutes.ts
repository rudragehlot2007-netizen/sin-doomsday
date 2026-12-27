import { Router } from 'express';
import {
  applyExhibitor,
  listPublishedExhibitors,
  getPublishedExhibitorById,
} from '../controllers/exhibitorController.js';
import { validate } from '../middleware/validate.js';
import { sensitiveRateLimiter } from '../middleware/rateLimiter.js';
import { exhibitorApplicationSchema } from '../validators/exhibitorValidator.js';

const router = Router();

router.post('/apply', sensitiveRateLimiter, validate(exhibitorApplicationSchema), applyExhibitor);
router.get('/', listPublishedExhibitors);
router.get('/:id', getPublishedExhibitorById);

export default router;
