import express from 'express';
import multer from 'multer';
import { uploadCertificates, getCertificateById, getCertificates, updateCertificate, deleteCertificate } from '../controllers/certificateController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Setup Multer for memory storage (file buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.route('/')
  .get(protect, getCertificates);

router.post('/upload', protect, upload.single('file'), uploadCertificates);

router.route('/:id')
  .get(getCertificateById)
  .put(protect, updateCertificate)
  .delete(protect, deleteCertificate);

export default router;

