const mongoose = require('mongoose');
const User = require('./models/User');
const Campaign = require('./models/Campaign');
const Donation = require('./models/Donation');

async function quickCheck() {
    try {
        await mongoose.connect('mongodb://localhost:27017/crowd_platform_2024');

        const userCount = await User.countDocuments();
        const campaignCount = await Campaign.countDocuments();
        const donationCount = await Donation.countDocuments();

        console.log('\n=== DATABASE STATUS ===');
        console.log('Database: crowd_platform_2024');
        console.log('Users:', userCount);
        console.log('Campaigns:', campaignCount);
        console.log('Donations:', donationCount);
        console.log('======================\n');

        if (userCount === 0) {
            console.log('⚠️  Database is EMPTY! Need to seed data.\n');
        } else {
            console.log('✅ Database has data!\n');

            // Show samples
            const users = await User.find().limit(2);
            console.log('Sample Users:');
            users.forEach(u => console.log(`  - ${u.email} (${u.role})`));

            const campaigns = await Campaign.find().limit(2);
            console.log('\nSample Campaigns:');
            campaigns.forEach(c => console.log(`  - ${c.title} (${c.status})`));
        }

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

quickCheck();
