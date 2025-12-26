const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function checkUsers() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to:', MONGODB_URI);

        const users = await User.find({}).select('email role firstName lastName');
        console.log('\n=== USERS IN DATABASE ===');
        console.log(JSON.stringify(users, null, 2));
        console.log(`\nTotal users found: ${users.length}`);

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkUsers();
