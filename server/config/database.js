const mongoose = require('mongoose');
let connectionPromise;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise && mongoose.connection.readyState === 2) return connectionPromise;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set. Add it to your Vercel project settings under Environment Variables.');
  }

  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);

  const options = {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 30000,
    connectTimeoutMS: 30000,
    retryWrites: true,
    w: 'majority'
  };

  connectionPromise = mongoose.connect(uri, options);
  try {
    await connectionPromise;
    console.log('Connected to MongoDB successfully.');
    return mongoose.connection;
  } catch (error) {
    connectionPromise = undefined;
    console.error('MongoDB connection error:', error.message);
    throw new Error(`Database connection failed: ${error.message}. Ensure MONGODB_URI is correct and IP whitelist includes your server.`);
  }
}

module.exports = { connectDatabase };
