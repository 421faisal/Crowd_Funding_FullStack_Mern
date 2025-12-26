const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Hardcode the connection - bypass dotenv issues
const MONGODB_URI = 'mongodb://127.0.0.1:27017/crowdfunding';

// Minimal User Schema inline
const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: { type: String, unique: true },
    password: String,
    role: String,
    userType: String,
    phone: String,
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: true }
}, { timestamps: true });

async function seedDirect() {
    try {
        await mongoose.connect(MONGODB_URI, { family: 4 });
        console.log('✓ Connected to crowdfunding DB');

        const User = mongoose.model('User', userSchema);

        // Delete existing
        await User.deleteMany({ email: { $in: ['421faisal@gmail.com', 'mafiatoaplha@gmail.com'] } });

        // Hash passwords manually
        const adminHash = await bcrypt.hash('admin123', 12);
        const userHash = await bcrypt.hash('user123', 12);

        const admin = await User.create({
            firstName: 'Faisal',
            lastName: 'Admin',
            email: '421faisal@gmail.com',
            password: adminHash,
            role: 'admin',
            userType: 'individual',
            phone: '0000000000'
        });

        const user = await User.create({
            firstName: 'Alpha',
            lastName: 'User',
            email: 'mafiatoaplha@gmail.com',
            password: userHash,
            role: 'individual',
            userType: 'individual',
            phone: '1111111111'
        });

        console.log('✓ Created admin:', admin.email);
        console.log('✓ Created user:', user.email);

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

seedDirect();
