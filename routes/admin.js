const express = require('express');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const { verifyToken, authorize } = require('../middleware/auth');
const { validateAdminVerification } = require('../middleware/validation');
const router = express.Router();

// All admin routes require admin role
router.use(verifyToken, authorize('admin'));

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (admin only)
router.get('/dashboard', async (req, res) => {
  try {
    // Get user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$userType',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get campaign statistics
    const campaignStats = await Campaign.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$currentAmount' }
        }
      }
    ]);

    // Get donation statistics
    const donationStats = await Donation.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalDonations: { $sum: 1 },
          averageDonation: { $avg: '$amount' }
        }
      }
    ]);

    // Get recent pending campaigns
    const pendingCampaigns = await Campaign.find({
      'verification.status': 'pending'
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('creator', 'firstName lastName email userType')
      .select('title targetAmount currentAmount createdAt verification');

    // Get recent donations
    const recentDonations = await Donation.find({ status: 'completed' })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('donor', 'firstName lastName email')
      .populate('campaign', 'title');

    res.json({
      userStats,
      campaignStats,
      donationStats,
      totalUsers: Object.values(userStats).reduce((sum, count) => sum + count, 0),
      totalCampaigns: Object.values(campaignStats).reduce((sum, stat) => sum + stat.count, 0),
      totalRaised: Object.values(campaignStats).reduce((sum, stat) => sum + (stat.totalAmount || 0), 0),
      pendingCampaigns,
      recentDonations
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all pending campaigns
// @route   GET /api/admin/campaigns/pending
// @access  Private (admin only)
router.get('/campaigns/pending', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const campaigns = await Campaign.find({
      'verification.status': 'pending',
      isDeleted: false
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'firstName lastName email phone userType institution organizationName');

    const total = await Campaign.countDocuments({
      'verification.status': 'pending',
      isDeleted: false
    });

    res.json({
      campaigns: campaigns.map(campaign => campaign.getPublicDetails()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get pending campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Verify campaign (approve/reject/request info)
// @route   POST /api/admin/campaigns/:id/verify
// @access  Private (admin only)
router.post('/campaigns/:id/verify', validateAdminVerification, async (req, res) => {
  try {
    const { action, rejectionReason, additionalInfoRequested, adminNotes, googleMeetScheduled } = req.body;

    const campaign = await Campaign.findById(req.params.id)
      .populate('creator', 'firstName lastName email');

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.verification.status !== 'pending') {
      return res.status(400).json({ message: 'Campaign has already been verified' });
    }

    // Update verification details
    campaign.verification.verifiedBy = req.user._id;
    campaign.verification.verifiedAt = new Date();
    campaign.verification.adminNotes = adminNotes;

    switch (action) {
      case 'approve':
        campaign.verification.status = 'verified';
        campaign.status = 'approved';
        break;

      case 'reject':
        campaign.verification.status = 'rejected';
        campaign.status = 'rejected';
        campaign.verification.rejectionReason = rejectionReason;
        break;

      case 'request_info':
        campaign.verification.additionalInfoRequested = additionalInfoRequested;
        if (googleMeetScheduled) {
          campaign.verification.googleMeetScheduled = new Date(googleMeetScheduled);
        }
        break;

      default:
        return res.status(400).json({ message: 'Invalid action' });
    }

    await campaign.save();

    // Send notification to campaign creator (in real implementation)
    // await sendVerificationNotification(campaign.creator, action, campaign);

    res.json({
      message: `Campaign ${action}d successfully`,
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Verify campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin only)
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, userType, role, search } = req.query;

    let query = {};

    if (userType) {
      query.userType = userType;
    }

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-password');

    const total = await User.countDocuments(query);

    res.json({
      users: users.map(user => user.getPublicProfile()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all campaigns (admin view)
// @route   GET /api/admin/campaigns
// @access  Private (admin only)
router.get('/campaigns', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category, search } = req.query;

    let query = { isDeleted: false };

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const campaigns = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'firstName lastName email userType')
      .select('-verification -donations -updates');

    const total = await Campaign.countDocuments(query);

    res.json({
      campaigns: campaigns.map(campaign => campaign.getPublicDetails()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all donations (admin view)
// @route   GET /api/admin/donations
// @access  Private (admin only)
router.get('/donations', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentMethod, search } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }

    if (search) {
      query.$or = [
        { transactionId: { $regex: search, $options: 'i' } }
      ];
    }

    const donations = await Donation.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('donor', 'firstName lastName email')
      .populate('campaign', 'title');

    const total = await Donation.countDocuments(query);

    res.json({
      donations,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (admin only)
router.put('/users/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot deactivate admin users' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Toggle campaign status (pause/unpause)
// @route   PUT /api/admin/campaigns/:id/toggle-status
// @access  Private (admin only)
router.put('/campaigns/:id/toggle-status', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.status !== 'approved') {
      return res.status(400).json({ message: 'Can only toggle approved campaigns' });
    }

    campaign.isActive = !campaign.isActive;
    await campaign.save();

    res.json({
      message: `Campaign ${campaign.isActive ? 'activated' : 'paused'} successfully`,
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Toggle campaign status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Feature/unfeature campaign
// @route   PUT /api/admin/campaigns/:id/feature
// @access  Private (admin only)
router.put('/campaigns/:id/feature', async (req, res) => {
  try {
    const { featured } = req.body;

    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.status !== 'approved') {
      return res.status(400).json({ message: 'Can only feature approved campaigns' });
    }

    campaign.featured = featured;
    await campaign.save();

    res.json({
      message: `Campaign ${featured ? 'featured' : 'unfeatured'} successfully`,
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Feature campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get system statistics
// @route   GET /api/admin/stats
// @access  Private (admin only)
router.get('/stats', async (req, res) => {
  try {
    const { period = '30' } = req.query; // period in days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const [
      totalUsers,
      totalCampaigns,
      totalDonations,
      recentUsers,
      recentCampaigns,
      recentDonations
    ] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: startDate } }),
      Campaign.countDocuments({ createdAt: { $gte: startDate } }),
      Donation.countDocuments({ createdAt: { $gte: startDate } }),
      User.countDocuments(),
      Campaign.countDocuments(),
      Donation.countDocuments()
    ]);

    const revenueStats = await Donation.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalFees: { $sum: '$processingFee' },
          netAmount: { $sum: '$netAmount' }
        }
      }
    ]);

    res.json({
      period: `${period} days`,
      overview: {
        totalUsers,
        totalCampaigns,
        totalDonations
      },
      recent: {
        users: recentUsers,
        campaigns: recentCampaigns,
        donations: recentDonations
      },
      revenue: revenueStats.length > 0 ? revenueStats[0] : {
        totalAmount: 0,
        totalFees: 0,
        netAmount: 0
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Make user admin
// @route   PATCH /api/admin/users/:id/make-admin
// @access  Private (admin only)
router.patch('/users/:id/make-admin', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = 'admin';
    await user.save();

    res.json({
      message: 'User promoted to admin successfully',
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Make admin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin only)
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
