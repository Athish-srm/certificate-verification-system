import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Settings from '../models/Settings.js';

// Ensure uploads directory exists
const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `cert-template${path.extname(file.originalname)}`)
});

export const uploadTemplate = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (/image\/(jpeg|jpg|png|webp)/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files (jpg, png, webp) are allowed'));
  }
});

// @desc    Upload certificate template image
// @route   POST /api/settings/template
// @access  Private/Admin
export const setTemplate = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const url = `/uploads/${req.file.filename}`;
    await Settings.findOneAndUpdate(
      { key: 'certificateTemplate' },
      { key: 'certificateTemplate', value: url },
      { upsert: true, new: true }
    );
    res.json({ message: 'Template uploaded successfully', templateUrl: url });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get current certificate template
// @route   GET /api/settings/template
// @access  Public
export const getTemplate = async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'certificateTemplate' });
    res.json({ templateUrl: setting ? setting.value : null });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete/reset certificate template (revert to default)
// @route   DELETE /api/settings/template
// @access  Private/Admin
export const deleteTemplate = async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'certificateTemplate' });
    if (setting) {
      // Try to delete the file from disk
      const filePath = `.${setting.value}`;
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      await setting.deleteOne();
    }
    res.json({ message: 'Template reset to default' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
