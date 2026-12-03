import mongoose from 'mongoose';
import { seedDemoDataIfEmpty } from './seed.js';

let memoryServer = null;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await seedDemoDataIfEmpty();
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      console.error(`MongoDB Connection Error: ${error.message}`);
      process.exit(1);
    }

    console.warn(`Local MongoDB unavailable (${error.message}). Starting in-memory MongoDB for development...`);
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
      await seedDemoDataIfEmpty();
    } catch (memErr) {
      console.error(`In-Memory MongoDB Error: ${memErr.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
