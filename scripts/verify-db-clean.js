const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

// Use the FOUND database name
const MONGODB_URI = 'mongodb://localhost:27017/crowdfunding';

async function verify() {
    try {
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });

        // Check if we can count users (assuming User model exists in DB)
        const count = await mongoose.connection.db.collection('users').countDocuments();

        // Also do the write test
        const TestSchema = new mongoose.Schema({ val: Number });
        const TestModel = mongoose.model('ConnectionCheck', TestSchema);

        const doc = new TestModel({ val: 999 });
        await doc.save();
        await TestModel.deleteOne({ _id: doc._id });

        await mongoose.disconnect();

        fs.writeFileSync('result.txt', `SUCCESS_EXISTING_DB (Users found: ${count})`);
        process.exit(0);
    } catch (err) {
        const errorLog = `NAME: ${err.name}\nMESSAGE: ${err.message}\nCODE: ${err.code}\nSTACK: ${err.stack}`;
        fs.writeFileSync('result.txt', errorLog);
        process.exit(1);
    }
}

verify();
