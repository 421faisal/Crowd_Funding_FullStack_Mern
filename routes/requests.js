const express = require('express');
const Request = require('../models/Request');
const Campaign = require('../models/Campaign');
const { verifyToken, authorize } = require('../middleware/auth');
const router = express.Router();

// @desc    Create meeting request
// @route   POST /api/requests/meeting
// @access  Private
router.post('/meeting', verifyToken, async (req, res) => {
    try {
        const { campaignId, message } = req.body;

        // Verify campaign exists
        const campaign = await Campaign.findById(campaignId);
        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        const request = await Request.create({
            type: 'meeting',
            campaignId,
            userId: req.user._id,
            message
        });

        await request.populate('userId campaignId');

        res.status(201).json({
            message: 'Meeting request created',
            request
        });
    } catch (error) {
        console.error('Create meeting request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Create chat request
// @route   POST /api/requests/chat
// @access  Private
router.post('/chat', verifyToken, async (req, res) => {
    try {
        const { campaignId, message } = req.body;

        const campaign = await Campaign.findById(campaignId);
        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found' });
        }

        const request = await Request.create({
            type: 'chat',
            campaignId,
            userId: req.user._id,
            message
        });

        await request.populate('userId campaignId');

        res.status(201).json({
            message: 'Chat request created',
            request
        });
    } catch (error) {
        console.error('Create chat request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Get all requests (Admin only)
// @route   GET /api/requests
// @access  Private (admin)
router.get('/', verifyToken, authorize('admin'), async (req, res) => {
    try {
        const requests = await Request.find()
            .sort({ createdAt: -1 })
            .populate('userId', 'firstName lastName email')
            .populate('campaignId', 'title')
            .populate('respondedBy', 'firstName lastName');

        res.json({ requests });
    } catch (error) {
        console.error('Get all requests error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Get user's requests
// @route   GET /api/requests/user
// @access  Private
router.get('/user', verifyToken, async (req, res) => {
    try {
        const requests = await Request.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .populate('campaignId', 'title description')
            .populate('respondedBy', 'firstName lastName');

        res.json({ requests });
    } catch (error) {
        console.error('Get user requests error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Handle request (approve/reject)
// @route   PATCH /api/requests/:id
// @access  Private (admin)
router.patch('/:id', verifyToken, authorize('admin'), async (req, res) => {
    try {
        const { status, adminResponse } = req.body;

        const request = await Request.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        request.status = status;
        request.adminResponse = adminResponse;
        request.respondedBy = req.user._id;
        request.respondedAt = new Date();
        await request.save();

        await request.populate('userId campaignId respondedBy');

        res.json({
            message: `Request ${status}`,
            request
        });
    } catch (error) {
        console.error('Handle request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
