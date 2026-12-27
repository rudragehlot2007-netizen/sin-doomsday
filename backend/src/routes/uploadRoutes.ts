import { Router } from 'express';
import multer from 'multer';
import { handleMediaUpload, handleMediaDelete } from '../controllers/uploadController.js';
import { authenticate } from '../middleware/authenticate.js';
import { MAX_UPLOAD_SIZE_BYTES } from '../services/cloudinaryService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
});

const router = Router();

router.post('/', authenticate, upload.single('file'), handleMediaUpload);
router.delete('/:publicId', authenticate, handleMediaDelete);

export default router;
