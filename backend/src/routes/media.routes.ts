import { Router } from 'express';
import multer from 'multer';
import * as path from 'path';
import { uploadMedia, getMedia, deleteMedia } from '../controllers/media.controller';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Configure multer disk storage
const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, path.join(__dirname, '../../../uploads'));
  },
  filename: (req: any, file: any, cb: any) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // limit to 10MB
  fileFilter: (req: any, file: any, cb: any) => {
    const filetypes = /jpeg|jpg|png|gif|svg|webp|mp4|webm/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images and video files are allowed!'));
  },
});

// Admin upload route
router.post('/upload', authenticateJWT, requireAdmin, upload.single('file'), uploadMedia);

// Additional Media CRUD
router.get('/', authenticateJWT, requireAdmin, getMedia);
router.delete('/:id', authenticateJWT, requireAdmin, deleteMedia);

export default router;
