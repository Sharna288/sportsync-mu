const mongoose = require('mongoose');
let connectionPromise;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.');
  }

  mongoose.set('strictQuery', true);
  connectionPromise = mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    await connectionPromise;
    console.log('Connected to MongoDB.');
    return mongoose.connection;
  } catch (error) {
    connectionPromise = undefined;
    throw error;
  }
}

module.exports = { connectDatabase };
