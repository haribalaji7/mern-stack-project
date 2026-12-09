import mongoose from 'mongoose';
import { seedDemoDataIfEmpty } from './seed.js';

let memoryServer = null;
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      if (!process.env.MONGO_URI) {
        const missingErr = new Error('Database not configured: add MONGO_URI (MongoDB Atlas) in Vercel Environment Variables.');
        missingErr.statusCode = 503;
        throw missingErr;
      }
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: process.env.VERCEL ? 5000 : 2000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      await seedDemoDataIfEmpty();
      return conn;
    } catch (error) {
      if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
        connectionPromise = null;
        console.error(`MongoDB Connection Error: ${error.message}`);
        if (process.env.VERCEL) {
          throw error;
        }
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
        return conn;
      } catch (memErr) {
        connectionPromise = null;
        console.error(`In-Memory MongoDB Error: ${memErr.message}`);
        process.exit(1);
      }
    }
  })();

  return connectionPromise;
};

export default connectDB;
