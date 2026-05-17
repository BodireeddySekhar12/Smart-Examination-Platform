import Result from "../models/resultModel.js";
import CodingQuestion from "../models/codingQuestionModel.js";
import asyncHandler from "express-async-handler";

// @desc    Submit a coding answer
// @route   POST /api/coding/submit
// @access  Private (Student)
const submitCodingAnswer = asyncHandler(async (req, res) => {
  const { questionId, code, language } = req.body;
  const userId = req.user._id;

  if (!questionId) {
    res.status(400);
    throw new Error("Question ID is required");
  }

  const codeValue = code || "";
  const langValue = language || "javascript";

  // Get the examId from the question if needed or pass examId in request
  // Let's assume we can fetch the question to get examId
  const question = await CodingQuestion.findById(questionId);
  if (!question) {
    res.status(404);
    throw new Error("Question not found");
  }

  const examId = question.examId;

  // Find or create result for this user and exam
  let result = await Result.findOne({ examId, userId });

  if (!result) {
    result = new Result({
      examId,
      userId,
      answers: new Map(), // Initial empty map for MCQs
      codingAnswers: [],
      totalMarks: 0,
      percentage: 0,
    });
  }

  // Update or add coding answer
  const existingAnswerIndex = result.codingAnswers.findIndex(
    (ans) => ans.questionId.toString() === questionId
  );

  const newAnswer = {
    questionId,
    code: codeValue,
    language: langValue,
    status: "pending",
    executionTime: 0,
  };

  if (existingAnswerIndex !== -1) {
    result.codingAnswers[existingAnswerIndex] = newAnswer;
    result.markModified("codingAnswers");
  } else {
    result.codingAnswers.push(newAnswer);
  }

  // Mark as completed on final submission
  result.status = "completed";

  await result.save();

  res.status(200).json({
    success: true,
    data: result,
  });
});

// @desc    Create a new coding question
// @route   POST /api/coding/question
// @access  Private (Teacher)
const createCodingQuestion = asyncHandler(async (req, res) => {
  const { question, description, examId, marks } = req.body;
  console.log("Received coding question data:", {
    question,
    description,
    examId,
    marks,
  });

  if (!question || !description || !examId) {
    const missingFields = [];
    if (!question) missingFields.push("question");
    if (!description) missingFields.push("description");
    if (!examId) missingFields.push("examId");

    res.status(400);
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  try {
    // Check if a question already exists for this exam
    let codingQuestionRecord = await CodingQuestion.findOne({
      examId: examId.toString(),
    });
    console.log("Existing question check:", codingQuestionRecord);

    if (codingQuestionRecord) {
      // Overwrite the existing coding challenge instead of throwing an error
      codingQuestionRecord.question = question;
      codingQuestionRecord.description = description;
      codingQuestionRecord.teacher = req.user._id;
      if (marks !== undefined) codingQuestionRecord.marks = marks;
      await codingQuestionRecord.save();

      console.log("Overwrote existing coding question:", codingQuestionRecord);

      return res.status(200).json({
        success: true,
        data: codingQuestionRecord,
      });
    } else {
      const newQuestion = await CodingQuestion.create({
        question,
        description,
        examId: examId.toString(),
        teacher: req.user._id,
        marks: marks !== undefined ? marks : 10,
      });

      console.log("Created new coding question:", newQuestion);

      return res.status(201).json({
        success: true,
        data: newQuestion,
      });
    }
  } catch (error) {
    console.error("Error creating coding question:", error);
    res.status(500).json({
      success: false,
      message: error.message,
      details: error.stack,
    });
  }
});

// @desc    Get all coding questions
// @route   GET /api/coding/questions
// @access  Private
const getCodingQuestions = asyncHandler(async (req, res) => {
  const questions = await CodingQuestion.find()
    .select("-submittedAnswer") // Don't send other submissions
    .populate("teacher", "name email");

  res.status(200).json({
    success: true,
    count: questions.length,
    data: questions,
  });
});

// @desc    Get a single coding question
// @route   GET /api/coding/questions/:id
// @access  Private
const getCodingQuestion = asyncHandler(async (req, res) => {
  const question = await CodingQuestion.findById(req.params.id).populate(
    "teacher",
    "name email"
  );

  if (!question) {
    res.status(404);
    throw new Error("Question not found");
  }

  res.status(200).json({
    success: true,
    data: question,
  });
});

// @desc    Get coding questions by exam ID
// @route   GET /api/coding/questions/exam/:examId
// @access  Private
const getCodingQuestionsByExamId = asyncHandler(async (req, res) => {
  const { examId } = req.params;
  console.log("Fetching question for examId:", examId);

  if (!examId) {
    res.status(400);
    throw new Error("Exam ID is required");
  }

  try {
    const question = await CodingQuestion.findOne({
      examId: examId.toString(),
    });
    console.log("Found question:", question);

    if (!question) {
      res.status(404);
      throw new Error(`No coding question found for exam: ${examId}`);
    }

    res.status(200).json({
      success: true,
      data: question,
    });
  } catch (error) {
    console.error("Error fetching coding question:", error);
    res.status(500).json({
      success: false,
      message: error.message,
      details: error.stack,
    });
  }
});

export {
  submitCodingAnswer,
  createCodingQuestion,
  getCodingQuestions,
  getCodingQuestion,
  getCodingQuestionsByExamId,
};
