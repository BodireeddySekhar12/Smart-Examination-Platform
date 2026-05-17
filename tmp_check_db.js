
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const codingSchema = new mongoose.Schema({
    examId: String,
    question: String,
    description: String,
    teacher: mongoose.Schema.Types.ObjectId,
});
const CodingQuestion = mongoose.model('CodingQuestion', codingSchema);

const checkQuestions = async () => {
  await connectDB();
  const questions = await CodingQuestion.find();
  console.log('Total coding questions found:', questions.length);
  questions.forEach(q => {
    console.log(`Exam ID: ${q.examId}, Question: ${q.question}`);
  });
  process.exit();
};

checkQuestions();
