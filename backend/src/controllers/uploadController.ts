import { Request, Response, NextFunction } from 'express';
import { uploadMediaAsset, deleteMediaAsset } from '../services/cloudinaryService.js';
import { MediaCategory } from '../models/MediaAsset.js';

const VALID_CATEGORIES = new Set<MediaCategory>([
  'company_logo',
  'company_gallery',
  'cosplay_reference',
  'participant_submission',
  'event_media',
]);

export async function handleMediaUpload(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const category = (req.body.category || 'cosplay_reference') as MediaCategory;
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ success: false, message: 'Invalid media category' });
      return;
    }

    const asset = await uploadMediaAsset({
      file: req.file,
      category,
      uploadedBy: req.user?.userId,
      isPublic: req.body.isPublic !== 'false',
    });

    res.status(201).json({ success: true, asset });
  } catch (err) {
    next(err);
  }
}

export async function handleMediaDelete(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';
    await deleteMediaAsset(String(req.params.publicId), req.user.userId, isAdmin);
    res.json({ success: true, message: 'Media asset deleted' });
  } catch (err) {
    next(err);
  }
}
