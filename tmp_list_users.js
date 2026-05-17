
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const userSchema = new mongoose.Schema({
    email: String,
    role: String,
});
const User = mongoose.model('User', userSchema);

const listUsers = async () => {
  await connectDB();
  const users = await User.find();
  console.log('Total users found:', users.length);
  users.forEach(u => {
    console.log(`Email: ${u.email}, Role: ${u.role}`);
  });
  process.exit();
};

listUsers();
