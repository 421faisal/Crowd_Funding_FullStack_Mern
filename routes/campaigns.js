const express = require('express');
const Campaign = require('../models/Campaign');
const { verifyToken, authorize, optionalAuth } = require('../middleware/auth');
const { validateCampaignCreation, validateCampaignUpdate } = require('../middleware/validation');
const router = express.Router();

// @desc    Get all public campaigns
// @route   GET /api/campaigns
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      urgency,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    let query = {
      status: 'approved',
      isActive: true,
      isDeleted: false,
      endDate: { $gt: new Date() }
    };

    if (category) {
      query.category = category;
    }

    if (urgency) {
      query.urgency = urgency;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const campaigns = await Campaign.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'firstName lastName profileImage organizationName')
      .select('-verification -donations -updates');

    const total = await Campaign.countDocuments(query);

    res.json({
      campaigns: campaigns.map(campaign => campaign.getPublicDetails()),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      },
      filters: {
        category,
        urgency,
        search
      }
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get approved campaigns only
// @route   GET /api/campaigns/approved
// @access  Public
router.get('/approved', async (req, res) => {
  try {
    const campaigns = await Campaign.find({
      status: 'approved',
      isActive: true,
      isDeleted: false,
      endDate: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .populate('creator', 'firstName lastName profileImage organizationName')
      .select('-verification -donations -updates');

    res.json({ campaigns: campaigns.map(c => c.getPublicDetails()) });
  } catch (error) {
    console.error('Get approved campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's own campaigns
// @route   GET /api/campaigns/user
// @access  Private
router.get('/user', verifyToken, async (req, res) => {
  try {
    const campaigns = await Campaign.find({ creator: req.user._id })
      .sort({ createdAt: -1 })
      .populate('creator', 'firstName lastName profileImage');

    res.json({ campaigns: campaigns.map(c => c.getPublicDetails()) });
  } catch (error) {
    console.error('Get user campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get single campaign by ID
// @route   GET /api/campaigns/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('creator', 'firstName lastName email profileImage organizationName userType')
      .populate('updates', 'title content images createdAt');

    if (!campaign || campaign.isDeleted) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Check if campaign is public or user is the creator
    if (
      campaign.status !== 'approved'
      && (!req.user || (req.user.role !== 'admin' && campaign.creator._id.toString() !== req.user._id.toString()))
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get campaign statistics
    const stats = await Campaign.aggregate([
      { $match: { _id: campaign._id } },
      {
        $lookup: {
          from: 'donations',
          localField: 'donations',
          foreignField: '_id',
          as: 'donationDetails'
        }
      },
      {
        $addFields: {
          completedDonations: {
            $filter: {
              input: '$donationDetails',
              cond: { $eq: ['$$this.status', 'completed'] }
            }
          }
        }
      },
      {
        $addFields: {
          totalDonations: { $size: '$completedDonations' },
          recentDonations: {
            $slice: [
              { $sortArray: { input: '$completedDonations', sortBy: { createdAt: -1 } } },
              5
            ]
          }
        }
      }
    ]);

    const campaignData = campaign.getPublicDetails();

    if (stats.length > 0) {
      campaignData.recentDonations = stats[0].recentDonations.map(donation => ({
        amount: donation.amount,
        isAnonymous: donation.isAnonymous,
        message: donation.message,
        createdAt: donation.createdAt,
        donor: donation.isAnonymous ? null : {
          firstName: donation.donor?.firstName,
          lastName: donation.donor?.lastName,
          profileImage: donation.donor?.profileImage
        }
      }));
    }

    res.json(campaignData);
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create new campaign
// @route   POST /api/campaigns
// @access  Private
router.post('/', verifyToken, validateCampaignCreation, async (req, res) => {
  try {
    const campaignData = {
      ...req.body,
      creator: req.user._id
    };

    const campaign = new Campaign(campaignData);
    await campaign.save();

    // Populate creator info
    await campaign.populate('creator', 'firstName lastName email profileImage');

    res.status(201).json({
      message: 'Campaign created successfully and submitted for verification',
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
// @access  Private (owner only)
router.put('/:id', verifyToken, validateCampaignUpdate, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Check if user is the creator or admin
    if (campaign.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if campaign can be updated
    if (campaign.status === 'approved' && req.user.role !== 'admin') {
      return res.status(400).json({ message: 'Cannot update approved campaign. Contact admin for changes.' });
    }

    // Update allowed fields
    const updatableFields = ['title', 'description', 'targetAmount', 'endDate', 'beneficiary', 'story', 'images', 'urgency', 'tags'];
    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) {
        campaign[field] = req.body[field];
      }
    });

    await campaign.save();

    res.json({
      message: 'Campaign updated successfully',
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
// @access  Private (owner only)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Check if user is the creator or admin
    if (campaign.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if campaign has donations
    if (campaign.currentAmount > 0) {
      return res.status(400).json({ message: 'Cannot delete campaign with donations' });
    }

    // Soft delete
    campaign.isDeleted = true;
    campaign.isActive = false;
    await campaign.save();

    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Approve campaign (Admin)
// @route   PATCH /api/campaigns/:id/approve
// @access  Private (admin only)
router.patch('/:id/approve', verifyToken, authorize('admin'), async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    campaign.status = 'approved';
    campaign.verification.status = 'verified';
    campaign.verification.verifiedBy = req.user._id;
    campaign.verification.verifiedAt = new Date();
    await campaign.save();

    res.json({
      message: 'Campaign approved successfully',
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Approve campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Reject campaign (Admin)
// @route   PATCH /api/campaigns/:id/reject
// @access  Private (admin only)
router.patch('/:id/reject', verifyToken, authorize('admin'), async (req, res) => {
  try {
    const { reason } = req.body;
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    campaign.status = 'rejected';
    campaign.verification.status = 'rejected';
    campaign.verification.rejectionReason = reason;
    campaign.verification.verifiedBy = req.user._id;
    campaign.verification.verifiedAt = new Date();
    await campaign.save();

    res.json({
      message: 'Campaign rejected',
      campaign: campaign.getPublicDetails()
    });
  } catch (error) {
    console.error('Reject campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add campaign update
// @route   POST /api/campaigns/:id/updates
// @access  Private (owner only)
router.post('/:id/updates', verifyToken, async (req, res) => {
  try {
    const { title, content, images } = req.body;

    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Check if user is the creator
    if (campaign.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if campaign is approved
    if (campaign.status !== 'approved') {
      return res.status(400).json({ message: 'Can only add updates to approved campaigns' });
    }

    // Add update
    campaign.updates.push({
      title,
      content,
      images: images || []
    });

    await campaign.save();

    res.status(201).json({
      message: 'Campaign update added successfully',
      update: campaign.updates[campaign.updates.length - 1]
    });
  } catch (error) {
    console.error('Add campaign update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get campaign categories
// @route   GET /api/campaigns/categories
// @access  Public
router.get('/meta/categories', (req, res) => {
  const categories = [
    { value: 'education', label: 'Education' },
    { value: 'medical', label: 'Medical' },
    { value: 'business', label: 'Business' },
    { value: 'charity', label: 'Charity' },
    { value: 'disaster_relief', label: 'Disaster Relief' },
    { value: 'other', label: 'Other' }
  ];

  res.json({ categories });
});

// @desc    Get featured campaigns
// @route   GET /api/campaigns/featured
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const campaigns = await Campaign.find({
      status: 'approved',
      featured: true,
      isActive: true,
      isDeleted: false,
      endDate: { $gt: new Date() }
    })
      .sort({ featured: -1, createdAt: -1 })
      .limit(6)
      .populate('creator', 'firstName lastName profileImage')
      .select('-verification -donations -updates');

    res.json({
      campaigns: campaigns.map(campaign => campaign.getPublicDetails())
    });
  } catch (error) {
    console.error('Get featured campaigns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
