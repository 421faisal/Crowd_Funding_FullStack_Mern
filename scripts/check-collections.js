const mongoose = require('mongoose');
require('dotenv').config();

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowd_platform_2024';

async function checkCollections() {
    try {
        console.log('Connecting to:', DB_URI);
        await mongoose.connect(DB_URI);

        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();

        console.log('\n=== DATABASE COLLECTIONS ===');
        console.log(`Database: ${db.databaseName}`);
        console.log(`Total Collections: ${collections.length}\n`);

        if (collections.length === 0) {
            console.log('⚠️  No collections found in database!');
            console.log('This might be why MongoDB Compass shows no schema.');
            console.log('\nTo fix this, you need to:');
            console.log('1. Create at least one document in a collection');
            console.log('2. Run the seed script to populate data');
        } else {
            for (const col of collections) {
                const count = await db.collection(col.name).countDocuments();
                const sample = await db.collection(col.name).findOne();
                console.log(`📁 Collection: ${col.name}`);
                console.log(`   Documents: ${count}`);
                console.log(`   Has Data: ${sample ? '✅ Yes' : '❌ No (empty collection)'}`);
                console.log('');
            }
        }

        await mongoose.disconnect();
        console.log('✅ Check complete!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkCollections();
