import { Request, Response, NextFunction } from 'express';
import { Registration } from '../models/Registration.js';
import { Participant } from '../models/Participant.js';
import { createRegistrationWithParticipants } from '../services/registrationService.js';
import { generateQrCodeDataUrl } from '../services/qrService.js';

export async function createRegistration(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const idempotencyKey =
      (req.headers['idempotency-key'] as string | undefined) || req.body.idempotencyKey;

    const result = await createRegistrationWithParticipants({
      userId: req.user.userId,
      eventSlugOrId: req.body.eventSlugOrId,
      registrationType: req.body.registrationType,
      teamName: req.body.teamName,
      participants: req.body.participants,
      idempotencyKey,
    });

    res.status(result.idempotentReplay ? 200 : 201).json({
      success: true,
      idempotentReplay: result.idempotentReplay,
      registration: result.registration,
      participants: result.participants,
      team: result.team,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyRegistrations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '20'), 10)));
    const skip = (page - 1) * limit;

    const [registrations, total] = await Promise.all([
      Registration.find({ userId: req.user.userId })
        .populate('eventId', 'name slug category date location startTime')
        .populate('teamId', 'teamName teamSize')
        .populate('participantIds')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Registration.countDocuments({ userId: req.user.userId }),
    ]);

    res.json({
      success: true,
      registrations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getRegistrationById(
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
    })
      .populate('eventId', 'name slug category date location startTime endTime')
      .populate('teamId', 'teamName teamSize')
      .populate('participantIds')
      .lean();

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

    // Generate QR data URLs for confirmed registrations
    let qrPasses: Array<{ participantId: string; fullName: string; qrCodeToken: string; qrImage: string }> = [];
    if (registration.registrationStatus === 'confirmed') {
      const participants = await Participant.find({ registrationId: registration._id }).lean();
      qrPasses = await Promise.all(
        participants.map(async (p) => ({
          participantId: p._id.toString(),
          fullName: p.fullName,
          qrCodeToken: p.qrCodeToken,
          qrImage: await generateQrCodeDataUrl({
            token: p.qrCodeToken,
            registrationId: registration.registrationId,
            participantId: p._id.toString(),
          }),
        }))
      );
    }

    res.json({ success: true, registration, qrPasses });
  } catch (err) {
    next(err);
  }
}

export async function cancelRegistration(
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

    if (registration.registrationStatus === 'cancelled') {
      res.status(400).json({ success: false, message: 'Registration is already cancelled' });
      return;
    }

    registration.registrationStatus = 'cancelled';
    await registration.save();

    res.json({ success: true, registration });
  } catch (err) {
    next(err);
  }
}
