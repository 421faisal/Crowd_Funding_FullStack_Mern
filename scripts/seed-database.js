const mongoose = require('mongoose');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function seedDatabase() {
    try {
        await mongoose.connect(MONGODB_URI, { family: 4 });
        console.log('✓ Connected to database');

        // Clear existing data
        await User.deleteMany({});
        await Campaign.deleteMany({});
        await Donation.deleteMany({});
        console.log('✓ Cleared existing data');

        // Create users
        const admin = await User.create({
            firstName: 'Faisal',
            lastName: 'Admin',
            email: '421faisal@gmail.com',
            password: 'admin123',
            role: 'admin',
            userType: 'individual',
            phone: '03001234567',
            isActive: true,
            isVerified: true,
            isEmailVerified: true
        });

        const user1 = await User.create({
            firstName: 'Alpha',
            lastName: 'User',
            email: 'mafiatoaplha@gmail.com',
            password: 'user123',
            role: 'individual',
            userType: 'individual',
            phone: '03009876543',
            isActive: true,
            isVerified: true,
            isEmailVerified: true
        });

        const user2 = await User.create({
            firstName: 'Sarah',
            lastName: 'Khan',
            email: 'sarah.khan@example.com',
            password: 'user123',
            role: 'individual',
            userType: 'student',
            studentId: 'STU2024001',
            institution: 'University of Karachi',
            phone: '03111234567',
            isActive: true,
            isVerified: true,
            isEmailVerified: true
        });

        const user3 = await User.create({
            firstName: 'Ali',
            lastName: 'Ahmed',
            email: 'ali.ahmed@example.com',
            password: 'user123',
            role: 'individual',
            userType: 'organization',
            organizationName: 'Hope Foundation',
            organizationType: 'ngo',
            phone: '03221234567',
            isActive: true,
            isVerified: true,
            isEmailVerified: true
        });

        console.log('✓ Created 4 users (1 admin, 3 regular)');

        // Create campaigns
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 3);

        const campaign1 = await Campaign.create({
            title: 'Medical Emergency: Heart Surgery for Young Student',
            description: 'A young university student needs urgent heart surgery. The family cannot afford the expensive procedure. Your donation can save a life.',
            category: 'medical',
            targetAmount: 500000,
            currentAmount: 0,
            currency: 'PKR',
            status: 'approved',
            urgency: 'critical',
            endDate,
            images: ['https://via.placeholder.com/800x600?text=Heart+Surgery'],
            beneficiary: {
                name: 'Ahmed Raza',
                relationship: 'Self',
                age: 22,
                location: 'Karachi, Pakistan'
            },
            story: {
                problem: 'Ahmed was diagnosed with a severe heart condition that requires immediate surgery. Without this surgery, his condition will deteriorate rapidly.',
                solution: 'The funds will cover the surgery costs, post-operative care, and necessary medications for recovery.',
                impact: 'Your support will give Ahmed a second chance at life and allow him to complete his education.'
            },
            creator: user2._id,
            verification: {
                status: 'verified',
                verifiedBy: admin._id,
                verifiedAt: new Date()
            },
            tags: ['medical', 'emergency', 'student', 'health'],
            featured: true
        });

        const campaign2 = await Campaign.create({
            title: 'Build a School for Underprivileged Children',
            description: 'Help us build a school in a rural area where children have no access to quality education. Every child deserves a bright future.',
            category: 'education',
            targetAmount: 2000000,
            currentAmount: 0,
            currency: 'PKR',
            status: 'approved',
            urgency: 'high',
            endDate,
            images: ['https://via.placeholder.com/800x600?text=School+Building'],
            beneficiary: {
                name: 'Hope Foundation',
                relationship: 'Organization',
                location: 'Tharparkar, Sindh'
            },
            story: {
                problem: 'Children in rural Tharparkar travel 10+ km daily to reach the nearest school. Many drop out due to distance and poverty.',
                solution: 'We will build a fully-equipped school with 5 classrooms, clean water, and sanitation facilities.',
                impact: 'Over 200 children will have access to quality education and a chance to break the cycle of poverty.'
            },
            creator: user3._id,
            verification: {
                status: 'verified',
                verifiedBy: admin._id,
                verifiedAt: new Date()
            },
            tags: ['education', 'children', 'rural', 'school'],
            featured: true
        });

        const campaign3 = await Campaign.create({
            title: 'Small Business Startup: Tailoring Shop for Single Mother',
            description: 'Help a single mother start her own tailoring business to support her three children and achieve financial independence.',
            category: 'business',
            targetAmount: 100000,
            currentAmount: 0,
            currency: 'PKR',
            status: 'approved',
            urgency: 'medium',
            endDate,
            images: ['https://via.placeholder.com/800x600?text=Tailoring+Shop'],
            beneficiary: {
                name: 'Ayesha Bibi',
                relationship: 'Self',
                age: 35,
                location: 'Lahore, Punjab'
            },
            story: {
                problem: 'After her husband passed away, Ayesha has been struggling to make ends meet with sewing work from home.',
                solution: 'The funds will help her rent a small shop, buy a professional sewing machine, and stock initial materials.',
                impact: 'This will enable Ayesha to earn a stable income and provide for her children\'s education and healthcare.'
            },
            creator: user1._id,
            verification: {
                status: 'verified',
                verifiedBy: admin._id,
                verifiedAt: new Date()
            },
            tags: ['business', 'women', 'empowerment', 'startup']
        });

        const campaign4 = await Campaign.create({
            title: 'Emergency Flood Relief for Affected Families',
            description: 'Recent floods have devastated entire villages. Families need immediate food, shelter, and medical supplies.',
            category: 'disaster_relief',
            targetAmount: 1500000,
            currentAmount: 0,
            currency: 'PKR',
            status: 'pending',
            urgency: 'critical',
            endDate,
            images: ['https://via.placeholder.com/800x600?text=Flood+Relief'],
            beneficiary: {
                name: 'Multiple Families',
                relationship: 'Community',
                location: 'Northern Punjab'
            },
            story: {
                problem: 'Over 500 families have lost their homes and belongings in the recent floods. They urgently need food and shelter.',
                solution: 'We will provide emergency ration packages, tents, blankets, and medical aid to affected families.',
                impact: 'Your donation will provide immediate relief and help these families survive this crisis.'
            },
            creator: user3._id,
            verification: {
                status: 'pending'
            },
            tags: ['disaster', 'emergency', 'flood', 'relief']
        });

        console.log('✓ Created 4 campaigns (3 approved, 1 pending)');

        // Create donations for approved campaigns
        const donation1 = await Donation.create({
            amount: 10000,
            currency: 'PKR',
            donor: user1._id,
            campaign: campaign1._id,
            paymentMethod: 'easypaisa',
            paymentStatus: 'completed',
            status: 'completed',
            transactionId: 'CF-DEMO-001',
            processingFee: 250,
            netAmount: 9750,
            message: 'May Allah grant you complete health!',
            isAnonymous: false,
            donorInfo: {
                name: 'Alpha User',
                email: 'mafiatoaplha@gmail.com',
                phone: '03009876543'
            },
            receiptSent: true,
            receiptSentAt: new Date()
        });

        const donation2 = await Donation.create({
            amount: 25000,
            currency: 'PKR',
            donor: admin._id,
            campaign: campaign2._id,
            paymentMethod: 'jazzcash',
            paymentStatus: 'completed',
            status: 'completed',
            transactionId: 'CF-DEMO-002',
            processingFee: 625,
            netAmount: 24375,
            message: 'Great initiative for education!',
            isAnonymous: false,
            donorInfo: {
                name: 'Faisal Admin',
                email: '421faisal@gmail.com',
                phone: '03001234567'
            },
            receiptSent: true,
            receiptSentAt: new Date()
        });

        const donation3 = await Donation.create({
            amount: 5000,
            currency: 'PKR',
            donor: user2._id,
            campaign: campaign3._id,
            paymentMethod: 'easypaisa',
            paymentStatus: 'completed',
            status: 'completed',
            transactionId: 'CF-DEMO-003',
            processingFee: 125,
            netAmount: 4875,
            isAnonymous: true,
            donorInfo: {
                name: 'Anonymous',
                email: 'anonymous@example.com'
            },
            receiptSent: true,
            receiptSentAt: new Date()
        });

        console.log('✓ Created 3 donations');

        // Update campaign amounts
        await campaign1.addDonation(donation1._id);
        await campaign2.addDonation(donation2._id);
        await campaign3.addDonation(donation3._id);

        await campaign1.updateCurrentAmount();
        await campaign2.updateCurrentAmount();
        await campaign3.updateCurrentAmount();

        console.log('✓ Updated campaign amounts');

        await mongoose.disconnect();
        console.log('\n✅ Database seeded successfully!');
        console.log('\n📊 Summary:');
        console.log('   - Users: 4 (1 admin, 3 regular)');
        console.log('   - Campaigns: 4 (3 approved, 1 pending)');
        console.log('   - Donations: 3 (all completed)');
        console.log('\n🔑 Login Credentials:');
        console.log('   Admin: 421faisal@gmail.com / admin123');
        console.log('   User: mafiatoaplha@gmail.com / user123');
        process.exit(0);

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedDatabase();
