const mongoose = require('mongoose');
require('dotenv').config();

// Default to local if not in env
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function bruteForceVerify() {
    console.log(`[TEST] Starting Brute Force DB Verification`);
    console.log(`[TEST] Target URI: ${MONGODB_URI}`);

    try {
        // 1. Connection Test
        console.log('[TEST] 1. Attempting Connection...');
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log(`[PASS] Connected!`);

        await mongoose.disconnect();
        console.log('[SUCCESS] Database is reachable.');

    } catch (error) {
        console.error('[FAILED] Database connection failed!');
        console.error('Error Code:', error.code);
        console.error('Error Name:', error.name);
        console.error('Error Message:', error.message);
        process.exit(1);
    }
}

bruteForceVerify();
