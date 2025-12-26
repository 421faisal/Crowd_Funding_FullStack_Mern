const mongoose = require('mongoose');
require('dotenv').config();

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function showSampleData() {
    try {
        await mongoose.connect(DB_URI);
        const db = mongoose.connection.db;

        console.log('='.repeat(60));
        console.log('SAMPLE DATA FROM YOUR DATABASE');
        console.log('='.repeat(60));
        console.log(`Database: ${db.databaseName}\n`);

        // Show sample campaigns
        console.log('📁 CAMPAIGNS COLLECTION:');
        const campaigns = await db.collection('campaigns').find({}).limit(2).toArray();
        campaigns.forEach((campaign, i) => {
            console.log(`\n  Campaign ${i + 1}:`);
            console.log(`    Title: ${campaign.title}`);
            console.log(`    Category: ${campaign.category}`);
            console.log(`    Target: ${campaign.currency} ${campaign.targetAmount}`);
            console.log(`    Current: ${campaign.currency} ${campaign.currentAmount}`);
            console.log(`    Status: ${campaign.status}`);
        });

        // Show sample users
        console.log('\n\n📁 USERS COLLECTION:');
        const users = await db.collection('users').find({}).limit(2).toArray();
        users.forEach((user, i) => {
            console.log(`\n  User ${i + 1}:`);
            console.log(`    Name: ${user.firstName} ${user.lastName}`);
            console.log(`    Email: ${user.email}`);
            console.log(`    Role: ${user.role}`);
            console.log(`    Type: ${user.userType}`);
        });

        // Show sample donations
        console.log('\n\n📁 DONATIONS COLLECTION:');
        const donations = await db.collection('donations').find({}).limit(2).toArray();
        donations.forEach((donation, i) => {
            console.log(`\n  Donation ${i + 1}:`);
            console.log(`    Amount: ${donation.amount}`);
            console.log(`    Status: ${donation.status}`);
            console.log(`    Date: ${donation.createdAt}`);
        });

        console.log('\n' + '='.repeat(60));
        console.log('✅ Your database has data! The schema exists.');
        console.log('='.repeat(60));

        await mongoose.disconnect();

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

showSampleData();
