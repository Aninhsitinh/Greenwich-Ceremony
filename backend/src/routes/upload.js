import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storageReceipts = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'greenwich-ceremony/receipts',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1000, crop: 'limit' }]
  }
});

const storageCommunity = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'greenwich-ceremony/community',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1200, crop: 'limit' }]
  }
});

const storageChat = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'greenwich-ceremony/chat',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1000, crop: 'limit' }]
  }
});

const uploadReceipts = multer({ storage: storageReceipts, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadCommunity = multer({ storage: storageCommunity, limits: { fileSize: 10 * 1024 * 1024 } });
const uploadChat = multer({ storage: storageChat, limits: { fileSize: 10 * 1024 * 1024 } });

// Upload endpoint for receipts - Protected
router.post('/', protect, uploadReceipts.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        res.json({ success: true, message: 'Image uploaded successfully to Cloudinary', url: req.file.path });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
});

// Upload endpoint for community posts - Protected
router.post('/community', protect, uploadCommunity.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        res.json({ success: true, message: 'Image uploaded successfully', url: req.file.path });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
});

// Upload endpoint for chat attachments - Protected
router.post('/chat', protect, uploadChat.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        res.json({ success: true, message: 'Chat image uploaded successfully', url: req.file.path });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
});

export default router;
