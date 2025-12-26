const mongoose = require('mongoose');
const User = require('../models/User');
const fs = require('fs');
require('dotenv').config();

// Try the fallback DB name from server.js
const MONGODB_URI = 'mongodb://127.0.0.1:27017/crowd_platform_2024';

const usersToSeed = [
    {
        firstName: 'Faisal',
        lastName: 'Admin',
        email: '421faisal@gmail.com',
        password: 'admin123',
        role: 'admin',
        userType: 'individual',
        phone: '0000000000',
        isActive: true,
        isVerified: true,
        isEmailVerified: true
    },
    {
        firstName: 'Alpha',
        lastName: 'User',
        email: 'mafiatoaplha@gmail.com',
        password: 'user123',
        role: 'individual',
        userType: 'individual',
        phone: '1111111111',
        isActive: true,
        isVerified: true,
        isEmailVerified: true
    }
];

async function seedUsers() {
    try {
        console.log('Connecting to:', MONGODB_URI);
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
            family: 4
        });
        console.log('Connected');

        for (const userData of usersToSeed) {
            const existing = await User.findOne({ email: userData.email });
            if (existing) {
                console.log(`Deleting existing ${userData.email}`);
                await User.deleteOne({ _id: existing._id });
            }

            const user = new User(userData);
            await user.save();
            console.log(`Saved ${userData.email}`);
        }

        await mongoose.disconnect();
        fs.writeFileSync('seed-result.txt', 'SUCCESS_PLATFORM_2024');
        process.exit(0);

    } catch (error) {
        const errorLog = `NAME: ${error.name}\nMESSAGE: ${error.message}\nSTACK: ${error.stack}`;
        fs.writeFileSync('seed-result.txt', errorLog);
        process.exit(1);
    }
}

seedUsers();
