import { Request, Response, NextFunction } from 'express';
import { Exhibitor } from '../models/Exhibitor.js';
import { ExhibitorApplication } from '../models/ExhibitorApplication.js';

export async function applyExhibitor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const application = await ExhibitorApplication.create({
      companyName: req.body.companyName,
      contactPerson: req.body.contactPerson,
      email: req.body.email,
      phone: req.body.phone,
      companyDescription: req.body.companyDescription,
      industry: req.body.industry,
      website: req.body.website || undefined,
      socialLinks: req.body.socialLinks || {},
      logoUrl: req.body.logoUrl || undefined,
      exhibitionRequirements: req.body.exhibitionRequirements,
      boothRequirements: req.body.boothRequirements,
      applicationStatus: 'pending',
    });

    res.status(201).json({ success: true, application });
  } catch (err) {
    next(err);
  }
}

export async function listPublishedExhibitors(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || '24'), 10)));
    const skip = (page - 1) * limit;

    const filter = { isPublished: true, applicationStatus: 'approved' };
    const [exhibitors, total] = await Promise.all([
      Exhibitor.find(filter)
        .select('-email -phone')
        .sort({ boothNumber: 1, companyName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Exhibitor.countDocuments(filter),
    ]);

    res.json({
      success: true,
      exhibitors,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublishedExhibitorById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const exhibitor = await Exhibitor.findOne({
      _id: req.params.id,
      isPublished: true,
      applicationStatus: 'approved',
    })
      .select('-email -phone')
      .lean();

    if (!exhibitor) {
      res.status(404).json({ success: false, message: 'Exhibitor not found' });
      return;
    }
    res.json({ success: true, exhibitor });
  } catch (err) {
    next(err);
  }
}
