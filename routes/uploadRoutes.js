import express from 'express';
import multer from 'multer';
import { uploadFile } from '../controllers/uploadController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const uploadRouter = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = /^image\/(jpeg|png|gif|webp)|application\/pdf$/i;
    if (allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG, GIF, WebP) and PDF are allowed'), false);
    }
  },
});

uploadRouter.get('/', (_req, res) => {
  res.json({ success: true, message: 'Upload API ready. POST with form field "file" and Bearer token.' });
});
uploadRouter.post('/', protectAdmin, upload.single('file'), uploadFile);

export default uploadRouter;
