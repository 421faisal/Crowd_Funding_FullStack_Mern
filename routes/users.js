const express = require('express');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const { verifyToken, authorize } = require('../middleware/auth');
const { validateProfileUpdate, validatePasswordChange } = require('../middleware/validation');
const router = express.Router();

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', verifyToken, validateProfileUpdate, async (req, res) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update allowed fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (address) user.address = address;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Change password
// @route   PUT /api/users/password
// @access  Private
router.put('/password', verifyToken, validatePasswordChange, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's campaigns
// @route   GET /api/users/campaigns
// @access  Private
router.get('/campaigns', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = { creator: req.user._id };
    if (status) {
      query.status = status;
    }

    const campaigns = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'firstName lastName email profileImage');

    const total = await Campaign.countDocuments(query);

    res.json({
      campaigns: campaigns.map(campaign => campaign.getPublicDetails()),
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get user campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's donations
// @route   GET /api/users/donations
// @access  Private
router.get('/donations', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = { donor: req.user._id };
    if (status) {
      query.status = status;
    }

    const donations = await Donation.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('campaign', 'title description images')
      .populate('donor', 'firstName lastName email profileImage');

    const total = await Donation.countDocuments(query);

    // Get donation statistics
    const stats = await Donation.getDonorStats(req.user._id);

    res.json({
      donations: donations.map(donation => donation.getPublicDetails()),
      stats,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get user donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
router.get('/dashboard', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Get campaign statistics
    const campaignStats = await Campaign.aggregate([
      { $match: { creator: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$currentAmount' }
        }
      }
    ]);

    // Get donation statistics
    const donationStats = await Donation.getDonorStats(user._id);

    // Get recent campaigns
    const recentCampaigns = await Campaign.find({ creator: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status targetAmount currentAmount createdAt endDate');

    // Get recent donations
    const recentDonations = await Donation.find({ donor: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('campaign', 'title')
      .select('amount currency createdAt status');

    res.json({
      user: user.getPublicProfile(),
      campaignStats: campaignStats.reduce((acc, stat) => {
        acc[stat._id] = { count: stat.count, totalAmount: stat.totalAmount };
        return acc;
      }, {}),
      donationStats,
      recentCampaigns,
      recentDonations
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
router.delete('/account', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has active campaigns
    const activeCampaigns = await Campaign.countDocuments({ 
      creator: user._id, 
      status: 'approved',
      isActive: true 
    });

    if (activeCampaigns > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete account with active campaigns. Please close or transfer your campaigns first.' 
      });
    }

    // Soft delete (deactivate account)
    user.isActive = false;
    await user.save();

    res.json({ message: 'Account deactivated successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
