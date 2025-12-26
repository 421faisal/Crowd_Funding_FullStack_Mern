const express = require('express');
const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const { verifyToken } = require('../middleware/auth');
const { validateDonation } = require('../middleware/validation');
const router = express.Router();

// @desc    Create a new donation
// @route   POST /api/donations
// @access  Private
router.post('/', verifyToken, validateDonation, async (req, res) => {
  try {
    const { amount, campaign, paymentMethod, message, isAnonymous } = req.body;

    // Check if campaign exists and can receive donations
    const campaignDoc = await Campaign.findById(campaign);
    if (!campaignDoc) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (!campaignDoc.canReceiveDonations()) {
      return res.status(400).json({ message: 'Campaign cannot receive donations at this time' });
    }

    // Check if user is donating to their own campaign
    if (campaignDoc.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot donate to your own campaign' });
    }

    // Generate transaction ID
    const transactionId = `CF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Calculate processing fee (2.5% for Easypaisa/JazzCash)
    const processingFee = paymentMethod === 'easypaisa' || paymentMethod === 'jazzcash'
      ? amount * 0.025
      : 0;

    // Create donation
    const donation = new Donation({
      amount,
      currency: campaignDoc.currency,
      donor: req.user._id,
      campaign,
      paymentMethod,
      message,
      isAnonymous: isAnonymous || false,
      transactionId,
      processingFee,
      netAmount: amount - processingFee,
      donorInfo: {
        name: `${req.user.firstName} ${req.user.lastName}`,
        email: req.user.email,
        phone: req.user.phone
      }
    });

    await donation.save();

    // Add donation to campaign
    await campaignDoc.addDonation(donation._id);

    // Update campaign amount
    await campaignDoc.updateCurrentAmount();

    res.status(201).json({
      message: 'Donation initiated successfully',
      donation: {
        _id: donation._id,
        amount: donation.amount,
        transactionId: donation.transactionId,
        paymentMethod: donation.paymentMethod,
        status: donation.status,
        netAmount: donation.netAmount
      }
    });
  } catch (error) {
    console.error('Create donation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Process payment (mock implementation)
// @route   POST /api/donations/:id/process-payment
// @access  Private
router.post('/:id/process-payment', verifyToken, async (req, res) => {
  try {
    const { paymentDetails } = req.body;

    const donation = await Donation.findById(req.params.id)
      .populate('campaign')
      .populate('donor');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.donor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (donation.status !== 'pending') {
      return res.status(400).json({ message: 'Donation has already been processed' });
    }

    // Mock payment processing - in real implementation, integrate with Easypaisa/JazzCash APIs
    const paymentResult = await processPayment(donation, paymentDetails);

    if (paymentResult.success) {
      // Mark donation as completed
      await donation.markAsCompleted(paymentResult.gatewayResponse);

      // Update campaign amount
      await donation.campaign.updateCurrentAmount();

      res.json({
        message: 'Payment processed successfully',
        donation: donation.getPublicDetails()
      });
    } else {
      // Mark donation as failed
      await donation.markAsFailed(paymentResult.error);

      res.status(400).json({
        message: 'Payment failed',
        error: paymentResult.error
      });
    }
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get donation details
// @route   GET /api/donations/:id
// @access  Private
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('campaign', 'title description images')
      .populate('donor', 'firstName lastName email profileImage');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Check if user is the donor or admin
    if (donation.donor._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(donation);
  } catch (error) {
    console.error('Get donation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get campaign donations
// @route   GET /api/donations/campaign/:campaignId
// @access  Public
router.get('/campaign/:campaignId', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Verify campaign exists and is approved
    const campaign = await Campaign.findById(req.params.campaignId);
    if (!campaign || campaign.status !== 'approved') {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const donations = await Donation.find({
      campaign: req.params.campaignId,
      status: 'completed'
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('donor', 'firstName lastName profileImage')
      .select('amount message isAnonymous createdAt');

    const total = await Donation.countDocuments({
      campaign: req.params.campaignId,
      status: 'completed'
    });

    res.json({
      donations: donations.map(donation => donation.getPublicDetails()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get campaign donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get donation statistics
// @route   GET /api/donations/stats/campaign/:campaignId
// @access  Public
router.get('/stats/campaign/:campaignId', async (req, res) => {
  try {
    const stats = await Donation.getCampaignStats(req.params.campaignId);
    res.json({ stats });
  } catch (error) {
    console.error('Get donation stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mock payment processing function
async function processPayment(donation, paymentDetails) {
  // In a real implementation, this would integrate with:
  // - Easypaisa API
  // - JazzCash API
  // - Credit card processors

  // For demo purposes, we'll simulate a successful payment
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        gatewayResponse: {
          transactionId: donation.transactionId,
          status: 'completed',
          responseCode: '00',
          responseMessage: 'Transaction successful',
          timestamp: new Date()
        }
      });
    }, 2000); // Simulate 2 second processing time
  });
}

// @desc    Refund donation (admin only)
// @route   POST /api/donations/:id/refund
// @access  Private (admin only)
router.post('/:id/refund', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { reason } = req.body;

    const donation = await Donation.findById(req.params.id)
      .populate('campaign');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'completed') {
      return res.status(400).json({ message: 'Can only refund completed donations' });
    }

    // Process refund
    await donation.refund(reason, req.user._id);

    // Update campaign amount
    await donation.campaign.updateCurrentAmount();

    res.json({
      message: 'Donation refunded successfully',
      donation
    });
  } catch (error) {
    console.error('Refund donation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's donations
// @route   GET /api/donations/user
// @access  Private
router.get('/user', verifyToken, async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate('campaign', 'title description images')
      .sort({ createdAt: -1 });

    const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);

    res.json({
      donations,
      totalDonated,
      count: donations.length
    });
  } catch (error) {
    console.error('Get user donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
