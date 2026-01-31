require('dotenv').config();
const mongoose = require('mongoose');

(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is missing from .env');
    process.exit(2);
  }
  console.log('Attempting MongoDB connection with URI length:', uri.length);
  // Mask password for log
  console.log('URI:', uri.replace(/:([^:@]{1,})@/, ':****@'));

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000 // 5 second timeout for faster feedback
    });
    console.log('✅ Connected to MongoDB:', conn.connection.host);
    await mongoose.disconnect();
    console.log('Disconnected. Connection test successful.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Connection failed!');
    console.error('Error Name:', err.name);
    console.error('Error Message:', err.message);
    if (err.cause) console.error('Error Cause:', err.cause);
    if (err.reason) console.error('Error Reason:', err.reason);
    if (err.code) console.error('Error Code:', err.code);
    if (err.codeName) console.error('Error CodeName:', err.codeName);
    process.exit(1);
  }
})();
