import mongoose from "mongoose";

// Define a schema for the cheating log
const cheatingLogSchema = new mongoose.Schema(
  {
    noFaceCount: { type: Number, default: 0 },
    multipleFaceCount: { type: Number, default: 0 },
    cellPhoneCount: { type: Number, default: 0 },
    prohibitedObjectCount: { type: Number, default: 0 },

    // New fields for comprehensive monitoring
    screenActivityCount: { type: Number, default: 0 }, // Tab switches, blur events
    audioActivityCount: { type: Number, default: 0 }, // High volume detection
    keystrokeWarningCount: { type: Number, default: 0 }, // Copy/Paste attempts
    suspiciousTypingCount: { type: Number, default: 0 }, // Bot-like typing
    abnormalGazeCount: { type: Number, default: 0 }, // Looking away

    examId: { type: String, required: true },
    email: { type: String, required: true },
    username: { type: String, required: true },
    submissionType: { type: String, default: 'Submitted Manually' },

    screenshots: [
      {
        url: { type: String, required: true },
        type: {
          type: String,
          enum: ["noFace", "multipleFace", "cellPhone", "prohibitedObject", "screenActivity", "audioActivity", "abnormalGaze", "suspiciousTyping"],
          required: true,
        },
        detectedObject: { type: String },
        detectedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Create a model using the schema
const CheatingLog = mongoose.model("CheatingLog", cheatingLogSchema);

export default CheatingLog;
