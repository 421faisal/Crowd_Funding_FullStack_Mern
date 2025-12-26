const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');

async function initializeDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing data (for testing)
    await User.deleteMany({});
    await Campaign.deleteMany({});
    await Donation.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@crowdfunding.com',
      password: adminPassword,
      role: 'admin',
      userType: 'individual',
      isVerified: true,
      isActive: true
    });
    await admin.save();
    console.log('Admin user created');

    // Create test users
    const studentPassword = await bcrypt.hash('student123', 12);
    const student = new User({
      firstName: 'Ahmed',
      lastName: 'Khan',
      email: 'ahmed@student.com',
      password: studentPassword,
      role: 'student',
      userType: 'student',
      studentId: 'STD2024001',
      institution: 'NUCES',
      isVerified: true,
      isActive: true
    });
    await student.save();

    const individualPassword = await bcrypt.hash('user123', 12);
    const individual = new User({
      firstName: 'Sarah',
      lastName: 'Ali',
      email: 'sarah@individual.com',
      password: individualPassword,
      role: 'individual',
      userType: 'individual',
      phone: '+923001234567',
      isVerified: true,
      isActive: true
    });
    await individual.save();

    const orgPassword = await bcrypt.hash('org123', 12);
    const organization = new User({
      firstName: 'Organization',
      lastName: 'Admin',
      email: 'info@charity.org',
      password: orgPassword,
      role: 'individual',
      userType: 'organization',
      organizationName: 'Help Foundation',
      organizationType: 'ngo',
      isVerified: true,
      isActive: true
    });
    await organization.save();

    console.log('Test users created');

    // Create sample campaigns
    const campaign1 = new Campaign({
      title: 'Education Fund for Underprivileged Students',
      description: 'Help us provide quality education to underprivileged students in rural areas of Pakistan. Your support will help purchase books, uniforms, and school supplies.',
      category: 'education',
      targetAmount: 50000,
      currency: 'PKR',
      urgency: 'high',
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      beneficiary: {
        name: 'Rural School Students',
        relationship: 'Community',
        age: 0,
        location: 'Rural Punjab'
      },
      story: {
        problem: 'Many students in rural areas cannot afford basic education supplies, forcing them to drop out of school.',
        solution: 'Your donations will provide essential educational materials and support to keep these students in school.',
        impact: 'With your help, we can ensure 100 students continue their education and build a better future.'
      },
      creator: student._id,
      status: 'approved',
      verification: {
        status: 'verified',
        verifiedBy: admin._id,
        verifiedAt: new Date()
      },
      tags: ['education', 'students', 'rural', 'pakistan'],
      isActive: true
    });
    await campaign1.save();

    const campaign2 = new Campaign({
      title: 'Medical Treatment for Emergency Surgery',
      description: 'Urgent funds needed for life-saving surgery for a 5-year-old child diagnosed with congenital heart disease.',
      category: 'medical',
      targetAmount: 200000,
      currency: 'PKR',
      urgency: 'critical',
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      beneficiary: {
        name: 'Ayesha Bibi',
        relationship: 'Patient',
        age: 5,
        location: 'Karachi'
      },
      story: {
        problem: '5-year-old Ayesha needs immediate heart surgery to survive. Her family cannot afford the medical expenses.',
        solution: 'Your donations will cover the surgery costs, hospital stay, and post-operative care.',
        impact: 'This surgery will give Ayesha a chance at a normal, healthy childhood.'
      },
      creator: individual._id,
      status: 'approved',
      verification: {
        status: 'verified',
        verifiedBy: admin._id,
        verifiedAt: new Date()
      },
      tags: ['medical', 'emergency', 'children', 'surgery'],
      featured: true,
      isActive: true
    });
    await campaign2.save();

    const campaign3 = new Campaign({
      title: 'Small Business Startup for Local Artisan',
      description: 'Help a skilled artisan start their own handicraft business to support their family and preserve traditional crafts.',
      category: 'business',
      targetAmount: 75000,
      currency: 'PKR',
      urgency: 'medium',
      endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
      beneficiary: {
        name: 'Muhammad Ali',
        relationship: 'Self',
        age: 35,
        location: 'Lahore'
      },
      story: {
        problem: 'Skilled artisan Muhammad Ali has the talent but lacks capital to start his own handicraft business.',
        solution: 'Your support will help purchase raw materials, tools, and set up a small workshop.',
        impact: 'This business will support Muhammad Ali\'s family and help preserve traditional Pakistani handicrafts.'
      },
      creator: organization._id,
      status: 'pending',
      verification: {
        status: 'pending'
      },
      tags: ['business', 'artisan', 'handicraft', 'startup'],
      isActive: true
    });
    await campaign3.save();

    console.log('Sample campaigns created');

    // Create sample donations
    const donation1 = new Donation({
      amount: 5000,
      currency: 'PKR',
      donor: individual._id,
      campaign: campaign1._id,
      paymentMethod: 'easypaisa',
      transactionId: 'CF-TEST-001',
      status: 'completed',
      paymentStatus: 'completed',
      isAnonymous: false,
      message: 'Great cause! Keep up the good work.',
      processingFee: 125,
      netAmount: 4875,
      donorInfo: {
        name: 'Sarah Ali',
        email: 'sarah@individual.com',
        phone: '+923001234567'
      }
    });
    await donation1.save();

    const donation2 = new Donation({
      amount: 10000,
      currency: 'PKR',
      donor: student._id,
      campaign: campaign2._id,
      paymentMethod: 'jazzcash',
      transactionId: 'CF-TEST-002',
      status: 'completed',
      paymentStatus: 'completed',
      isAnonymous: true,
      message: 'Hope the surgery goes well!',
      processingFee: 250,
      netAmount: 9750,
      donorInfo: {
        name: 'Ahmed Khan',
        email: 'ahmed@student.com',
        phone: '+923001234568'
      }
    });
    await donation2.save();

    console.log('Sample donations created');

    // Update campaign amounts
    await campaign1.addDonation(donation1._id);
    await campaign1.updateCurrentAmount();
    
    await campaign2.addDonation(donation2._id);
    await campaign2.updateCurrentAmount();

    console.log('Database initialization completed successfully!');
    console.log('\n=== Test Credentials ===');
    console.log('Admin: admin@crowdfunding.com / admin123');
    console.log('Student: ahmed@student.com / student123');
    console.log('Individual: sarah@individual.com / user123');
    console.log('Organization: info@charity.org / org123');
    console.log('========================\n');

  } catch (error) {
    console.error('Database initialization error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Run the initialization
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
