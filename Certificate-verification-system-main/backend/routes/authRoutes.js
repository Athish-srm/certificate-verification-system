import express from 'express';
import { authAdmin, registerAdmin } from '../controllers/authController.js';

const router = express.Router();

router.post('/login', authAdmin);
// Uncomment the below route initially to register an admin, then you can comment it out or secure it
router.post('/register', registerAdmin);

export default router;
