import mongoose from 'mongoose';
mongoose.connect('mongodb://localhost:27017/sekhar').then(async () => {
  const db = mongoose.connection.useDb('sekhar');
  const collection = db.collection('results');
  const results = await collection.find({}).sort({createdAt: -1}).limit(5).toArray();
  for (const r of results) {
    console.log(`Result ID: ${r._id}, Exam: ${r.examId}, Answers:`, JSON.stringify(r.answers), 'Coding:', JSON.stringify(r.codingAnswers));
  }
  process.exit(0);
});
