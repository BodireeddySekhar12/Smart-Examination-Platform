import mongoose from "mongoose";

const questionSchema = mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['mcq', 'theory'],
      default: 'mcq',
      required: true,
    },
    options: {
      type: [
        {
          optionText: {
            type: String,
            required: true,
          },
          isCorrect: {
            type: Boolean,
            required: true,
          },
        },
      ],
      validate: {
        validator: function (v) {
          return this.type === 'mcq' ? v && v.length > 0 : true;
        },
        message: 'Options are required for MCQ questions.',
      },
    },
    ansmarks: {
      type: Number,
      required: false,
      default: 0,
    },
    examId: {
      type: String, // Use the same data type (String) as in the exam model
      required: true,
      // You can make examId required if it's always present
    },
  },
  {
    timestamps: true,
  }
);

const Question = mongoose.model("Question", questionSchema);
//83309
export default Question;
