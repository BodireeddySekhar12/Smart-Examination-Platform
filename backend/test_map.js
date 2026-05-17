import mongoose from 'mongoose';

const testSchema = new mongoose.Schema({
  answers: { type: Map, of: String }
});

const TestModel = mongoose.model('TestMap', testSchema);

const doc = new TestModel({
  answers: { "key1": "value1", "key2": "value2" }
});

console.log("1. toObject():", doc.toObject().answers);
console.log("2. toObject() stringify:", JSON.stringify(doc.toObject()));
console.log("3. toJSON():", doc.toJSON().answers);
console.log("4. toJSON() stringify:", JSON.stringify(doc.toJSON()));

process.exit(0);
