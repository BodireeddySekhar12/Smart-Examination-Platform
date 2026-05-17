import mongoose from 'mongoose';
import CheatingLog from './models/cheatingLogModel.js';

mongoose.connect('mongodb://localhost:27017/sekhar')
  .then(async () => {
    try {
      const email = 'test@example.com';
      const examId = 'test-exam';
      const screenshots = [
        {
          url: 'http://localhost:5000/uploads/cheating_123.jpg',
          type: 'noFace',
          detectedObject: null,
          detectedAt: new Date() // Date might be sent as string over JSON
        }
      ];

      // Simulate what the controller does:
      const filter = { examId, email };
      const update = {
        username: 'Test User',
        screenshots: screenshots || [],
      };

      const savedLog = await CheatingLog.findOneAndUpdate(filter, update, {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true // Let's explicitly run validators to see if Mongoose complains!
      });
      console.log('Saved log:', JSON.stringify(savedLog, null, 2));

    } catch (e) {
      console.error('Validation Error:', e.message);
    }
    process.exit(0);
  });
