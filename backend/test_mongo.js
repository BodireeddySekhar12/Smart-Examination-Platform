import mongoose from 'mongoose';
mongoose.connect('mongodb://localhost:27017/sekhar').then(async () => {
  const db = mongoose.connection.useDb('sekhar');
  const collection = db.collection('cheatinglogs');
  const logs = await collection.find({ username: "tharun" }).sort({updatedAt: -1}).limit(1).toArray();
  for (const log of logs) {
    console.log(JSON.stringify(log, null, 2));
  }
  process.exit(0);
});
