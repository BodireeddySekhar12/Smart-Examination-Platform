import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/sekhar');
  const CheatingLog = mongoose.model('CheatingLog', new mongoose.Schema({
    noFaceCount: Number,
    multipleFaceCount: Number,
    cellPhoneCount: Number,
    prohibitedObjectCount: Number,
    screenActivityCount: Number,
    audioActivityCount: Number,
    keystrokeWarningCount: Number,
    suspiciousTypingCount: Number,
    abnormalGazeCount: Number,
    examId: String,
    email: String,
    username: String
  }, { timestamps: true }), 'cheatinglogs');

  const logs = await CheatingLog.find({}).sort({ updatedAt: -1 }).limit(5);
  console.log(JSON.stringify(logs, null, 2));
  await mongoose.disconnect();
}

check();
