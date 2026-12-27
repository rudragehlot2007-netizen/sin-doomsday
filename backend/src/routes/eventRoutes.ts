import { Router } from 'express';
import {
  listEvents,
  getEventBySlug,
  listPublishedAnnouncements,
} from '../controllers/eventController.js';

const router = Router();

router.get('/', listEvents);
router.get('/announcements', listPublishedAnnouncements);
router.get('/:slug', getEventBySlug);

export default router;
