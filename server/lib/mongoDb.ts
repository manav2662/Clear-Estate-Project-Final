import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://localhost:27017/clearestate';
const MONGODB_URI = process.env.MONGODB_URI || DEFAULT_URI;

export let isMongoConnected = false;

export async function connectMongo() {
  if (MONGODB_URI === DEFAULT_URI) {
    console.log('⚠️  Notice: MONGODB_URI not found in environment. Using local MongoDB placeholder.');
  }

  try {
    if (mongoose.connection.readyState >= 1) {
      isMongoConnected = true;
      return;
    }
    
    console.log('⏳ Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    isMongoConnected = true;
    console.log('✅ MongoDB Connected Successfully');
  } catch (error: any) {
    isMongoConnected = false;
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('⚠️  Backend will continue in MOCK MODE for development.');
  }
}
