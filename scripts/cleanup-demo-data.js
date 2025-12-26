const mongoose = require('mongoose');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const Request = require('../models/Request');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

const PLACEHOLDER_IMAGE_REGEX = /^https:\/\/via\.placeholder\.com\/800x600\?text=/i;

async function cleanupDemoData() {
  try {
    await mongoose.connect(MONGODB_URI, { family: 4 });
    console.log('✓ Connected to database:', MONGODB_URI);

    const demoCampaigns = await Campaign.find({
      images: { $elemMatch: { $regex: PLACEHOLDER_IMAGE_REGEX } },
    }).select('_id title images');

    const demoCampaignIds = demoCampaigns.map((c) => c._id);

    console.log(`Found ${demoCampaigns.length} demo campaigns (placeholder images)`);
    demoCampaigns.forEach((c) => {
      console.log(`- ${c._id}: ${c.title}`);
    });

    if (demoCampaignIds.length === 0) {
      await mongoose.disconnect();
      console.log('Nothing to delete.');
      process.exit(0);
    }

    const donationsResult = await Donation.deleteMany({
      $or: [
        { campaign: { $in: demoCampaignIds } },
        { transactionId: { $regex: /^CF-DEMO-/i } },
      ],
    });

    const requestsResult = await Request.deleteMany({ campaignId: { $in: demoCampaignIds } });

    const campaignsResult = await Campaign.deleteMany({ _id: { $in: demoCampaignIds } });

    console.log('\n✓ Deleted:');
    console.log(`- Donations: ${donationsResult.deletedCount}`);
    console.log(`- Requests:  ${requestsResult.deletedCount}`);
    console.log(`- Campaigns: ${campaignsResult.deletedCount}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
    process.exit(1);
  }
}

cleanupDemoData();
