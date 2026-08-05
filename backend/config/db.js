const mongoose = require('mongoose');

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 5000;
let retries = 0;

/**
 * Connects to MongoDB (Atlas or local).
 * - Never kills the server on failure: it retries in the background and the
 *   API returns 503 until the database is reachable (see server.js).
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<')) {
    console.error('❌ MONGODB_URI is missing or still a placeholder in backend/.env');
    console.error('   Paste your MongoDB Atlas connection string, e.g.:');
    console.error('   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/gsac?retryWrites=true&w=majority');
    return;
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000, // fail fast instead of hanging forever
      maxPoolSize: 10,
    });
    retries = 0;
    console.log(`✅ MongoDB connected → ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    retries += 1;
    console.error(`❌ MongoDB connection failed (attempt ${retries}/${MAX_RETRIES}): ${err.message}`);
    if (retries < MAX_RETRIES) {
      console.log(`   Retrying in ${RETRY_DELAY_MS / 1000}s…`);
      setTimeout(connectDB, RETRY_DELAY_MS);
    } else {
      console.error('   Max retries reached. Server stays alive; APIs return 503 until the DB is reachable.');
      console.error('   Check: Atlas Network Access (allow your IP / 0.0.0.0/0), username/password, and the URI.');
    }
  }
};

mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('✅ MongoDB reconnected'));

module.exports = connectDB;
