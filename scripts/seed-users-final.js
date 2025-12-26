const mongoose = require('mongoose');
const User = require('../models/User');
const fs = require('fs');
require('dotenv').config();

// Use the EXACT same URI the server uses
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowdfunding';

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
        await mongoose.connect(MONGODB_URI, { family: 4 });
        console.log('Connected');

        for (const userData of usersToSeed) {
            const existing = await User.findOne({ email: userData.email });
            if (existing) {
                console.log(`Deleting existing ${userData.email}`);
                await User.deleteOne({ _id: existing._id });
            }

            const user = new User(userData);
            await user.save();
            console.log(`✓ Created ${userData.email} (role: ${userData.role})`);
        }

        await mongoose.disconnect();
        console.log('\n✓ Seeding complete!');
        process.exit(0);

    } catch (error) {
        console.error('✗ Seeding failed:', error.message);
        process.exit(1);
    }
}

seedUsers();
