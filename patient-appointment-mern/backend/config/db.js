const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const baseUri = process.env.MONGO_URI;
    if (!baseUri) {
      throw new Error('MONGO_URI is not set in environment');
    }

    // Configure mongoose settings for better connection handling
    mongoose.set('strictQuery', false);

    const conn = await mongoose.connect(baseUri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 5,
      maxIdleTimeMS: 60000,
      connectTimeoutMS: 30000,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.error('⚠️  Possible issues:');
    console.error('   - Check your MongoDB Atlas Network Access (add your IP: 0.0.0.0/0 for testing)');
    console.error('   - Verify MONGO_URI in .env file');
    console.error('   - Check if MongoDB cluster is active');
    throw err; // Throw error to handle in server.js
  }
};

module.exports = connectDB;
