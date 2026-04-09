import express from 'express';
import { uploadTemplate, setTemplate, getTemplate, deleteTemplate } from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/template', getTemplate);
router.post('/template', protect, uploadTemplate.single('template'), setTemplate);
router.delete('/template', protect, deleteTemplate);

export default router;
