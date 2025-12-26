const mongoose = require('mongoose');

async function checkDatabases() {
  try {
    await mongoose.connect('mongodb://localhost:27017/admin');
    const admin = mongoose.connection.db.admin();
    const result = await admin.listDatabases();
    
    const crowdDatabases = result.databases.filter(db => db.name.toLowerCase().includes('crowd'));
    console.log('Existing databases with "crowd":', crowdDatabases.map(db => db.name));
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkDatabases();
