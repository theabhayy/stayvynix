import mongoose from 'mongoose';

const connectDB = async () => {
  const MAX_RETRIES = 5;
  let attempt = 0;

  const connect = async () => {
    try {
      attempt++;
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      console.log(`✅ MongoDB Connected: ${conn.connection.host} (attempt ${attempt})`);

      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
        setTimeout(connect, 3000);
      });

    } catch (err) {
      console.error(`❌ MongoDB connection failed (attempt ${attempt}/${MAX_RETRIES}):`, err.message);
      if (attempt < MAX_RETRIES) {
        console.log(`⏳ Retrying in 3 seconds...`);
        setTimeout(connect, 3000);
      } else {
        console.error('💀 Max retries reached. Exiting...');
        process.exit(1);
      }
    }
  };

  await connect();
};

export default connectDB;
