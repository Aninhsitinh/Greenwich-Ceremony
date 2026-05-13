import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { protect } from '../middleware/auth.js';
import { bucket } from '../config/firebase.js';

const router = express.Router();

// Configure storage (in memory instead of disk)
const storage = multer.memoryStorage();

// File filter - Strict MIME type check
const fileFilter = (req, file, cb) => {
    // Check MIME type to prevent extension spoofing
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(new Error('Invalid file type! Only JPG, PNG, GIF, and WEBP images are allowed.'), false);
    }
    
    // Extra safety: still check extension
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
        return cb(new Error('Invalid file extension!'), false);
    }
    
    cb(null, true);
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Upload endpoint - Protected
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        if (!bucket) {
            return res.status(500).json({ success: false, message: 'Firebase Storage is not configured on the server.' });
        }

        // Create unique filename: timestamp-originalName
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(req.file.originalname);
        const filename = 'uploads/upload-' + uniqueSuffix + ext;

        const file = bucket.file(filename);
        const token = uuidv4();

        // Upload the file to Firebase Storage with a download token
        await file.save(req.file.buffer, {
            metadata: {
                contentType: req.file.mimetype,
                metadata: {
                    firebaseStorageDownloadTokens: token
                }
            }
        });

        // Get the public URL using the token
        const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filename)}?alt=media&token=${token}`;

        res.json({
            success: true,
            message: 'Image uploaded successfully to Firebase',
            url: publicUrl
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
});

export default router;
