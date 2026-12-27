import { Request, Response, NextFunction } from 'express';
import { Event } from '../models/Event.js';
import { Announcement } from '../models/Announcement.js';

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, status, registrationOpen } = req.query;
    const filter: Record<string, unknown> = {};
    if (typeof category === 'string' && category) {
      filter.category = category;
    }
    if (typeof status === 'string' && status) {
      filter.status = status;
    }
    if (registrationOpen === 'true') {
      filter.registrationOpen = true;
    }

    const events = await Event.find(filter).sort({ date: 1, name: 1 }).lean();
    res.json({ success: true, events });
  } catch (err) {
    next(err);
  }
}

export async function getEventBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const slug = String(req.params.slug || '').toLowerCase();
    const event = await Event.findOne({ slug }).lean();
    if (!event) {
      res.status(404).json({ success: false, message: 'Event not found' });
      return;
    }
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
}

export async function listPublishedAnnouncements(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const announcements = await Announcement.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, announcements });
  } catch (err) {
    next(err);
  }
}
