import mongoose from 'mongoose';
import fs from 'fs';
mongoose.connect('mongodb://localhost:27017/sekhar').then(async () => {
  const db = mongoose.connection.useDb('sekhar');
  const collection = db.collection('cheatinglogs');
  const logs = await collection.find({ username: "tharun" }).sort({updatedAt: -1}).limit(1).toArray();
  fs.writeFileSync('mongo_output.json', JSON.stringify(logs[0], null, 2));
  process.exit(0);
});
