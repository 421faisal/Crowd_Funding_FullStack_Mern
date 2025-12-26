const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function bruteForceVerify() {
    console.log(`[TEST] Starting Brute Force DB Verification (Debug Mode)`);
    console.log(`[TEST] Target URI: ${MONGODB_URI}`);

    try {
        // 1. Connection Test
        console.log('[TEST] 1. Attempting Connection...');
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log(`[PASS] Connected.`);

        const TestSchema = new mongoose.Schema({
            timestamp: Date,
            iteration: Number
        });
        // Use a simpler name
        const TestModel = mongoose.model('ConnectionTest', TestSchema);

        // 2. Brute Force Write/Read Cycle
        const ITERATIONS = 10;
        console.log(`[TEST] 2. Starting ${ITERATIONS} Write/Read/Delete Cycles...`);

        for (let i = 1; i <= ITERATIONS; i++) {
            console.log(`  Cycle ${i}/${ITERATIONS}: Starting...`);

            // Write
            const doc = new TestModel({ timestamp: new Date(), iteration: i });
            try {
                await doc.save();
                console.log(`    - Write OK`);
            } catch (e) {
                console.error(`    - Write FAILED: ${e.message}`);
                throw e;
            }

            // Read
            const found = await TestModel.findOne({ _id: doc._id });
            if (!found) {
                console.error(`    - Read FAILED: Document not found`);
                throw new Error('Read failed');
            }
            console.log(`    - Read OK`);

            // Delete
            await TestModel.deleteOne({ _id: doc._id });
            console.log(`    - Delete OK`);
        }
        console.log(`[PASS] All ${ITERATIONS} cycles completed successfully`);

        // 3. Clean up
        console.log('[TEST] 3. Cleanup');
        try {
            await mongoose.connection.db.dropCollection('connectiontests');
        } catch (e) {
            console.log('Collection might not exist, skipping drop.');
        }

        await mongoose.disconnect();
        console.log('[SUCCESS] Database is connected and stable.');
        process.exit(0);

    } catch (error) {
        console.error('[FAILED] Verification failed!');
        console.error(error);
        process.exit(1);
    }
}

bruteForceVerify();
