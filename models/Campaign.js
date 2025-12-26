const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Campaign title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Campaign description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    enum: ['education', 'medical', 'business', 'charity', 'disaster_relief', 'other'],
    required: [true, 'Campaign category is required']
  },
  targetAmount: {
    type: Number,
    required: [true, 'Target amount is required'],
    min: [100, 'Target amount must be at least 100']
  },
  currentAmount: {
    type: Number,
    default: 0,
    min: [0, 'Current amount cannot be negative']
  },
  currency: {
    type: String,
    enum: ['PKR', 'USD', 'EUR'],
    default: 'PKR'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed', 'paused'],
    default: 'pending'
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  endDate: {
    type: Date,
    required: [true, 'Campaign end date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'End date must be in the future'
    }
  },
  images: [{
    type: String,
    trim: true
  }],
  documents: [{
    name: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  beneficiary: {
    name: {
      type: String,
      required: [true, 'Beneficiary name is required'],
      trim: true
    },
    relationship: {
      type: String,
      trim: true
    },
    age: Number,
    location: String
  },
  story: {
    problem: {
      type: String,
      required: [true, 'Problem description is required'],
      maxlength: [1000, 'Problem description cannot exceed 1000 characters']
    },
    solution: {
      type: String,
      required: [true, 'Solution description is required'],
      maxlength: [1000, 'Solution description cannot exceed 1000 characters']
    },
    impact: {
      type: String,
      maxlength: [500, 'Impact description cannot exceed 500 characters']
    }
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  verification: {
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    rejectionReason: String,
    additionalInfoRequested: String,
    googleMeetScheduled: Date,
    adminNotes: String
  },
  donations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation'
  }],
  updates: [{
    title: String,
    content: String,
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  featured: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public'
  },
  socialLinks: {
    facebook: String,
    twitter: String,
    instagram: String,
    website: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Virtual for progress percentage
campaignSchema.virtual('progressPercentage').get(function() {
  if (this.targetAmount === 0) return 0;
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for days remaining
campaignSchema.virtual('daysRemaining').get(function() {
  const today = new Date();
  const endDate = new Date(this.endDate);
  const diffTime = endDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0);
});

// Virtual for donation count
campaignSchema.virtual('donationCount').get(function() {
  return this.donations ? this.donations.length : 0;
});

// Index for search functionality
campaignSchema.index({ title: 'text', description: 'text', 'story.problem': 'text' });
campaignSchema.index({ status: 1, isActive: 1 });
campaignSchema.index({ creator: 1 });
campaignSchema.index({ category: 1 });
campaignSchema.index({ createdAt: -1 });

// Method to check if campaign can receive donations
campaignSchema.methods.canReceiveDonations = function() {
  return this.status === 'approved' && 
         this.isActive && 
         !this.isDeleted && 
         new Date() < this.endDate &&
         this.currentAmount < this.targetAmount;
};

// Method to add donation
campaignSchema.methods.addDonation = function(donationId) {
  if (!this.donations) this.donations = [];
  this.donations.push(donationId);
  return this.save();
};

// Method to update current amount
campaignSchema.methods.updateCurrentAmount = async function() {
  const Donation = mongoose.model('Donation');
  const totalDonations = await Donation.aggregate([
    { $match: { campaign: this._id, status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  this.currentAmount = totalDonations.length > 0 ? totalDonations[0].total : 0;
  
  // Auto-complete campaign if target reached
  if (this.currentAmount >= this.targetAmount && this.status === 'approved') {
    this.status = 'completed';
  }
  
  return this.save();
};

// Get public campaign details
campaignSchema.methods.getPublicDetails = function() {
  return {
    _id: this._id,
    title: this.title,
    description: this.description,
    category: this.category,
    targetAmount: this.targetAmount,
    currentAmount: this.currentAmount,
    currency: this.currency,
    status: this.status,
    urgency: this.urgency,
    endDate: this.endDate,
    images: this.images,
    beneficiary: this.beneficiary,
    story: this.story,
    creator: this.creator,
    tags: this.tags,
    featured: this.featured,
    createdAt: this.createdAt,
    progressPercentage: this.progressPercentage,
    daysRemaining: this.daysRemaining,
    donationCount: this.donationCount
  };
};

module.exports = mongoose.model('Campaign', campaignSchema);
