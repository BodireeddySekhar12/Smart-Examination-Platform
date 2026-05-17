import mongoose from 'mongoose';
import fs from 'fs';
mongoose.connect('mongodb://localhost:27017/sekhar').then(async () => {
  const db = mongoose.connection.useDb('sekhar');
  const collection = db.collection('results');
  const results = await collection.find({}).sort({createdAt: -1}).limit(5).toArray();
  fs.writeFileSync('results_output.json', JSON.stringify(results, null, 2));
  process.exit(0);
});
