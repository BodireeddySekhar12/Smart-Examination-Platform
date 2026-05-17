import mongoose from "mongoose";

const resultSchema = mongoose.Schema(
  {
    examId: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answers: {
      type: Map,
      of: String,
      required: true,
    },
    totalMarks: {
      type: Number,
      required: true,
      default: 0,
    },
    percentage: {
      type: Number,
      required: true,
      default: 0,
    },
    showToStudent: {
      type: Boolean,
      default: false,
    },
    codingMarks: {
      type: Number,
      default: 0,
    },
    totalScore: {
      type: Number,
      default: 0,
    },
    feedback: {
      type: String,
      default: "",
    },
    codingAnswers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "CodingQuestion",
        },
        code: { type: String },
        language: { type: String },
        status: { type: String },
        executionTime: { type: Number },
      },
    ],
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    gradedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["inprogress", "completed"],
      default: "inprogress",
    },
  },
  {
    timestamps: true,
  }
);

const Result = mongoose.model("Result", resultSchema);
export default Result;
