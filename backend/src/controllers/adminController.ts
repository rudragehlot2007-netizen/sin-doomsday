import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { Registration } from '../models/Registration.js';
import { Participant } from '../models/Participant.js';
import { Payment } from '../models/Payment.js';
import { Event } from '../models/Event.js';
import { Exhibitor } from '../models/Exhibitor.js';
import { ExhibitorApplication } from '../models/ExhibitorApplication.js';
import { Announcement } from '../models/Announcement.js';
import { CheckIn } from '../models/CheckIn.js';
import { AdminLog } from '../models/AdminLog.js';
import { verifyOfflinePaymentByAdmin } from '../services/paymentService.js';

async function logAdminAction(params: {
  adminId: string;
  action: string;
  targetCollection: string;
  targetId: string;
  details?: Record<string, unknown>;
  ipAddress: string;
}) {
  await AdminLog.create({
    adminId: new Types.ObjectId(params.adminId),
    action: params.action,
    targetCollection: params.targetCollection,
    targetId: params.targetId,
    details: params.details || {},
    ipAddress: params.ipAddress,
  });
}

export async function getDashboardStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalRegistrations,
      confirmedRegistrations,
      totalParticipants,
      checkedInCount,
      pendingOfflinePayments,
      revenueAgg,
      pendingExhibitorApps,
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ registrationStatus: 'confirmed' }),
      Participant.countDocuments(),
      CheckIn.countDocuments({ status: 'checked_in' }),
      Payment.countDocuments({ paymentMethod: 'offline', paymentStatus: 'pending' }),
      Payment.aggregate([
        { $match: { paymentStatus: 'successful' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
      ]),
      ExhibitorApplication.countDocuments({ applicationStatus: 'pending' }),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    res.json({
      success: true,
      stats: {
        totalRegistrations,
        confirmedRegistrations,
        totalParticipants,
        checkedInCount,
        pendingOfflinePayments,
        totalRevenue,
        pendingExhibitorApps,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAllRegistrations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '25'), 10)));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status) {
      filter.registrationStatus = req.query.status;
    }
    if (typeof req.query.paymentStatus === 'string' && req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }

    const [registrations, total] = await Promise.all([
      Registration.find(filter)
        .populate('userId', 'fullName email phone')
        .populate('eventId', 'name slug category')
        .populate('teamId', 'teamName teamSize')
        .populate('participantIds')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Registration.countDocuments(filter),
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

export async function listAllPayments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '25'), 10)));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (typeof req.query.paymentStatus === 'string' && req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }
    if (typeof req.query.paymentMethod === 'string' && req.query.paymentMethod) {
      filter.paymentMethod = req.query.paymentMethod;
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('userId', 'fullName email phone')
        .populate('registrationId', 'registrationId totalAmount registrationStatus')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Payment.countDocuments(filter),
    ]);

    res.json({
      success: true,
      payments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function adminVerifyPayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const payment = await verifyOfflinePaymentByAdmin({
      paymentId: String(req.params.id),
      adminId: req.user.userId,
      status: req.body.status,
      transactionReference: req.body.transactionReference,
    });

    await logAdminAction({
      adminId: req.user.userId,
      action: `VERIFY_PAYMENT_${req.body.status.toUpperCase()}`,
      targetCollection: 'payments',
      targetId: payment._id.toString(),
      details: { status: req.body.status, transactionReference: payment.transactionReference },
      ipAddress: req.ip || 'unknown',
    });

    res.json({ success: true, payment });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const allowedFields = [
      'name',
      'description',
      'startTime',
      'endTime',
      'date',
      'location',
      'maxParticipants',
      'registrationOpen',
      'status',
    ];
    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const event = await Event.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!event) {
      res.status(404).json({ success: false, message: 'Event not found' });
      return;
    }

    await logAdminAction({
      adminId: req.user.userId,
      action: 'UPDATE_EVENT',
      targetCollection: 'events',
      targetId: event._id.toString(),
      details: updates,
      ipAddress: req.ip || 'unknown',
    });

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
}

export async function adminListExhibitors(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [applications, exhibitors] = await Promise.all([
      ExhibitorApplication.find().sort({ createdAt: -1 }).lean(),
      Exhibitor.find().sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ success: true, applications, exhibitors });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateExhibitor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { applicationStatus, boothNumber, isPublished, adminNotes } = req.body;
    const id = String(req.params.id);

    // Check if id belongs to an ExhibitorApplication first
    const application = await ExhibitorApplication.findById(id);
    if (application) {
      if (applicationStatus) application.applicationStatus = applicationStatus;
      if (adminNotes !== undefined) application.adminNotes = adminNotes;
      await application.save();

      let exhibitor = null;
      if (applicationStatus === 'approved') {
        exhibitor = await Exhibitor.findOneAndUpdate(
          { email: application.email, companyName: application.companyName },
          {
            companyName: application.companyName,
            contactPerson: application.contactPerson,
            email: application.email,
            phone: application.phone,
            description: application.companyDescription,
            industry: application.industry,
            website: application.website,
            socialLinks: application.socialLinks,
            logoUrl: application.logoUrl,
            boothNumber: boothNumber || 'TBD',
            applicationStatus: 'approved',
            isPublished: isPublished ?? true,
          },
          { upsert: true, new: true }
        );
      }

      await logAdminAction({
        adminId: req.user.userId,
        action: 'UPDATE_EXHIBITOR_APPLICATION',
        targetCollection: 'exhibitorApplications',
        targetId: application._id.toString(),
        details: { applicationStatus, boothNumber, isPublished },
        ipAddress: req.ip || 'unknown',
      });

      res.json({ success: true, application, exhibitor });
      return;
    }

    const exhibitor = await Exhibitor.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(applicationStatus ? { applicationStatus } : {}),
          ...(boothNumber !== undefined ? { boothNumber } : {}),
          ...(isPublished !== undefined ? { isPublished } : {}),
        },
      },
      { new: true }
    );

    if (!exhibitor) {
      res.status(404).json({ success: false, message: 'Exhibitor or application not found' });
      return;
    }

    await logAdminAction({
      adminId: req.user.userId,
      action: 'UPDATE_EXHIBITOR',
      targetCollection: 'exhibitors',
      targetId: exhibitor._id.toString(),
      details: { applicationStatus, boothNumber, isPublished },
      ipAddress: req.ip || 'unknown',
    });

    res.json({ success: true, exhibitor });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateAnnouncement(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const announcement = await Announcement.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || 'general',
      isPublished: req.body.isPublished ?? true,
      publishedAt: new Date(),
    });

    await logAdminAction({
      adminId: req.user.userId,
      action: 'CREATE_ANNOUNCEMENT',
      targetCollection: 'announcements',
      targetId: announcement._id.toString(),
      details: { title: announcement.title },
      ipAddress: req.ip || 'unknown',
    });

    res.status(201).json({ success: true, announcement });
  } catch (err) {
    next(err);
  }
}
