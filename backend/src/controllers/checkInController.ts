import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Participant } from '../models/Participant.js';
import { Registration } from '../models/Registration.js';
import { CheckIn } from '../models/CheckIn.js';

export async function checkInParticipant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { qrCodeToken } = req.body;
    if (!qrCodeToken || typeof qrCodeToken !== 'string') {
      res.status(400).json({ success: false, message: 'qrCodeToken is required' });
      return;
    }

    const participant = await Participant.findOne({ qrCodeToken: qrCodeToken.trim() });
    if (!participant) {
      res.status(404).json({ success: false, message: 'Invalid QR pass token' });
      return;
    }

    const registration = await Registration.findById(participant.registrationId);
    if (!registration || registration.registrationStatus !== 'confirmed') {
      res.status(400).json({
        success: false,
        message: 'Registration is not confirmed/paid for this pass',
      });
      return;
    }

    // Prevent duplicate check-ins
    const existingCheckIn = await CheckIn.findOne({ participantId: participant._id });
    if (existingCheckIn || participant.checkedIn) {
      res.status(409).json({
        success: false,
        message: 'Participant is already checked in',
        checkInTime: existingCheckIn?.checkInTime || participant.checkInTime,
      });
      return;
    }

    const now = new Date();
    const checkIn = await CheckIn.create({
      participantId: participant._id,
      registrationId: registration._id,
      qrCodeToken: participant.qrCodeToken,
      checkedInBy: new Types.ObjectId(req.user.userId),
      checkInTime: now,
      status: 'checked_in',
    });

    participant.checkedIn = true;
    participant.checkInTime = now;
    await participant.save();

    res.status(201).json({
      success: true,
      message: 'Participant checked in successfully',
      checkIn,
      participant: {
        id: participant._id,
        fullName: participant.fullName,
        email: participant.email,
        collegeOrOrganization: participant.collegeOrOrganization,
        checkedIn: participant.checkedIn,
        checkInTime: participant.checkInTime,
      },
    });
  } catch (err) {
    next(err);
  }
}
