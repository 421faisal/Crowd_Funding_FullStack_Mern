const express = require('express');
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// @desc    Upload campaign image
// @route   POST /api/uploads/campaign-image
// @access  Private
router.post('/campaign-image', verifyToken, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const fileUrl = `/uploads/campaigns/${req.file.filename}`;

        res.json({
            message: 'Image uploaded successfully',
            url: fileUrl,
            filename: req.file.filename,
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Upload multiple campaign images
// @route   POST /api/uploads/campaign-images
// @access  Private
router.post('/campaign-images', verifyToken, upload.array('images', 5), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        const fileUrls = req.files.map(file => `/uploads/campaigns/${file.filename}`);

        res.json({
            message: 'Images uploaded successfully',
            urls: fileUrls,
            count: req.files.length,
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
