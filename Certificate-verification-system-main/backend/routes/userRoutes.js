import express from 'express';
import { registerUser, loginUser, getUserProfile, updateUserProfile, getAllUsers, deleteUser } from '../controllers/userController.js';
import { protect, protectUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public
router.post('/register', registerUser);
router.post('/login', loginUser);

// User-protected
router.get('/profile', protectUser, getUserProfile);
router.put('/profile', protectUser, updateUserProfile);

// Admin-protected
router.get('/', protect, getAllUsers);
router.delete('/:id', protect, deleteUser);

export default router;
