const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabase() {
    try {
        console.log('🔍 Checking database...\n');

        // Connect
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024');
        console.log('✅ Connected to MongoDB\n');

        // Get database info
        const db = mongoose.connection.db;
        const dbName = db.databaseName;
        console.log(`📊 Database Name: ${dbName}\n`);

        // List collections
        const collections = await db.listCollections().toArray();
        console.log(`📁 Collections (${collections.length}):`);

        for (const coll of collections) {
            const count = await db.collection(coll.name).countDocuments();
            console.log(`   - ${coll.name}: ${count} documents`);
        }

        console.log('\n📈 Database Stats:');

        // Users
        const User = require('./models/User');
        const users = await User.find();
        const admins = users.filter(u => u.role === 'admin');
        console.log(`   - Total Users: ${users.length}`);
        console.log(`   - Admins: ${admins.length}`);
        console.log(`   - Regular Users: ${users.length - admins.length}`);

        // Campaigns
        const Campaign = require('./models/Campaign');
        const campaigns = await Campaign.find();
        const approved = campaigns.filter(c => c.status === 'approved');
        const pending = campaigns.filter(c => c.status === 'pending');
        console.log(`   - Total Campaigns: ${campaigns.length}`);
        console.log(`   - Approved: ${approved.length}`);
        console.log(`   - Pending: ${pending.length}`);

        // Donations
        const Donation = require('./models/Donation');
        const donations = await Donation.find();
        const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);
        console.log(`   - Total Donations: ${donations.length}`);
        console.log(`   - Total Amount: Rs ${totalAmount.toLocaleString()}`);

        console.log('\n✅ Database is working perfectly!\n');

        // Show sample users
        console.log('👥 Sample Users:');
        users.slice(0, 3).forEach(u => {
            console.log(`   - ${u.email} (${u.role})`);
        });

        console.log('\n📢 Sample Campaigns:');
        campaigns.slice(0, 3).forEach(c => {
            console.log(`   - ${c.title} (${c.status}) - Rs ${c.currentAmount || 0}/${c.targetAmount}`);
        });

        await mongoose.connection.close();
        console.log('\n🔌 Connection closed');

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkDatabase();
