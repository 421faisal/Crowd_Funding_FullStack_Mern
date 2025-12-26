const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, 'Donation amount is required'],
    min: [1, 'Donation amount must be at least 1']
  },
  currency: {
    type: String,
    enum: ['PKR', 'USD', 'EUR'],
    default: 'PKR'
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['easypaisa', 'jazzcash', 'credit_card', 'bank_transfer'],
    required: [true, 'Payment method is required']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  gatewayResponse: {
    transactionId: String,
    status: String,
    responseCode: String,
    responseMessage: String,
    timestamp: Date,
    rawResponse: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    maxlength: [200, 'Message cannot exceed 200 characters']
  },
  refundReason: String,
  refundedAt: Date,
  refundedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processingFee: {
    type: Number,
    default: 0
  },
  netAmount: {
    type: Number,
    required: true
  },
  donorInfo: {
    name: String,
    email: String,
    phone: String
  },
  receiptSent: {
    type: Boolean,
    default: false
  },
  receiptSentAt: Date
}, {
  timestamps: true
});

// Pre-save middleware to calculate net amount
donationSchema.pre('save', function(next) {
  if (this.isModified('amount') || this.isModified('processingFee')) {
    this.netAmount = this.amount - (this.processingFee || 0);
  }
  next();
});

// Generate unique transaction ID
donationSchema.methods.generateTransactionId = function() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  this.transactionId = `CF-${timestamp}-${random}`.toUpperCase();
  return this.transactionId;
};

// Method to mark donation as completed
donationSchema.methods.markAsCompleted = function(gatewayResponse) {
  this.status = 'completed';
  this.paymentStatus = 'completed';
  if (gatewayResponse) {
    this.gatewayResponse = gatewayResponse;
  }
  return this.save();
};

// Method to mark donation as failed
donationSchema.methods.markAsFailed = function(reason) {
  this.status = 'failed';
  this.paymentStatus = 'failed';
  this.gatewayResponse = {
    responseMessage: reason,
    timestamp: new Date()
  };
  return this.save();
};

// Method to refund donation
donationSchema.methods.refund = function(reason, refundedBy) {
  this.status = 'refunded';
  this.paymentStatus = 'refunded';
  this.refundReason = reason;
  this.refundedAt = new Date();
  this.refundedBy = refundedBy;
  return this.save();
};

// Get public donation details (for campaign display)
donationSchema.methods.getPublicDetails = function() {
  return {
    _id: this._id,
    amount: this.amount,
    currency: this.currency,
    isAnonymous: this.isAnonymous,
    message: this.message,
    createdAt: this.createdAt,
    // Include donor info if not anonymous
    ...(this.isAnonymous ? {} : {
      donor: {
        _id: this.donor._id,
        firstName: this.donor.firstName,
        lastName: this.donor.lastName,
        profileImage: this.donor.profileImage
      }
    })
  };
};

// Static method to get campaign statistics
donationSchema.statics.getCampaignStats = async function(campaignId) {
  const stats = await this.aggregate([
    { $match: { campaign: mongoose.Types.ObjectId(campaignId), status: 'completed' } },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        totalDonations: { $sum: 1 },
        averageDonation: { $avg: '$amount' },
        highestDonation: { $max: '$amount' },
        lowestDonation: { $min: '$amount' }
      }
    }
  ]);
  
  return stats.length > 0 ? stats[0] : {
    totalAmount: 0,
    totalDonations: 0,
    averageDonation: 0,
    highestDonation: 0,
    lowestDonation: 0
  };
};

// Static method to get donor statistics
donationSchema.statics.getDonorStats = async function(donorId) {
  const stats = await this.aggregate([
    { $match: { donor: mongoose.Types.ObjectId(donorId), status: 'completed' } },
    {
      $group: {
        _id: null,
        totalDonated: { $sum: '$amount' },
        totalCampaigns: { $addToSet: '$campaign' },
        totalDonations: { $sum: 1 }
      }
    }
  ]);
  
  return stats.length > 0 ? {
    ...stats[0],
    totalCampaigns: stats[0].totalCampaigns.length
  } : {
    totalDonated: 0,
    totalCampaigns: 0,
    totalDonations: 0
  };
};

// Index for performance
donationSchema.index({ campaign: 1, status: 1 });
donationSchema.index({ donor: 1, status: 1 });
donationSchema.index({ transactionId: 1 });
donationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Donation', donationSchema);
