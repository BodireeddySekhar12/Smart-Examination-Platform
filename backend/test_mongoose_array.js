import mongoose from 'mongoose';

mongoose.connect('mongodb://localhost:27017/sekhar').then(async () => {
  const db = mongoose.connection.useDb('sekhar');
  const CodingQuestion = db.model('CodingQuestion', new mongoose.Schema({
    examId: String, question: String, description: String
  }));
  const Result = db.model('Result', new mongoose.Schema({
    examId: String, userId: mongoose.Schema.Types.ObjectId, answers: Map, codingAnswers: [{
        questionId: mongoose.Schema.Types.ObjectId,
        code: String, language: String, status: String, executionTime: Number
    }]
  }));

  try {
    const q = await CodingQuestion.findOne({});
    if (!q) { console.log('No coding question found'); process.exit(0); }
    
    let result = await Result.findOne({ examId: q.examId });
    if (!result) { console.log('No result found for examId', q.examId); process.exit(0); }
    
    console.log('Before push:', result.codingAnswers.length);
    result.codingAnswers.push({
        questionId: q._id,
        code: "print('hello world')",
        language: "python",
        status: "pending",
        executionTime: 0
    });
    console.log('After push:', result.codingAnswers.length);
    await result.save();
    
    console.log('Saved! Checking DB...');
    const verify = await Result.findOne({ examId: q.examId });
    console.log('From DB:', verify.codingAnswers.length);
  } catch(e) { console.error(e); }
  
  process.exit(0);
});
