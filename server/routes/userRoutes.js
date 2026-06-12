import express from 'express';
import { searchUsers, getUserProfile, updateAvatar } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', protect, searchUsers);
router.get('/:id', protect, getUserProfile);
router.put('/avatar', protect, upload.single('avatar'), updateAvatar);

export default router;
