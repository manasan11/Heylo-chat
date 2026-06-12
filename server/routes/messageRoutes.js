import express from 'express';
import { sendMessage, allMessages } from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/:chatId', protect, allMessages);
router.post('/', protect, upload.single('image'), sendMessage);

export default router;
