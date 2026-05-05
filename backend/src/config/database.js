const mongoose = require('mongoose');

/**
 * connectDatabase
 * Connects to MongoDB Atlas by default.
 * Set USE_FIREBASE=true in .env to switch to Firestore (handled in firebaseAdmin.js).
 */
async function connectDatabase() {
  if (process.env.USE_FIREBASE === 'true') {
    // Firebase Admin is initialized separately — no connection step needed here
    const { initFirebase } = require('./firebaseAdmin');
    initFirebase();
    console.log('✅  Firebase Firestore connected');
    return;
  }

  // Default: MongoDB
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  await mongoose.connect(uri, {
    // These are good defaults that avoid deprecation warnings
    serverSelectionTimeoutMS: 5000,
  });

  console.log('✅  MongoDB connected:', mongoose.connection.host);

  mongoose.connection.on('error', (err) => {
    console.error('❌  MongoDB connection error:', err);
  });
}

module.exports = { connectDatabase };
