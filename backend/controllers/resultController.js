import asyncHandler from "express-async-handler";
import Result from "../models/resultModel.js";
import Question from "../models/quesModel.js";
import CodingQuestion from "../models/codingQuestionModel.js";

import CheatingLog from "../models/cheatingLogModel.js";

// @desc    Save exam result
// @route   POST /api/results
// @access  Private
const saveResult = asyncHandler(async (req, res) => {
  const { examId, answers } = req.body;

  if (!examId || !answers) {
    res.status(400);
    throw new Error("Please provide examId and answers");
  }

  // Get all questions for this exam to calculate marks
  const questions = await Question.find({ examId });

  // Calculate marks
  let totalMarks = 0;
  let correctAnswers = 0;

  for (const question of questions) {
    const userAnswer = answers[question._id.toString()];
    if (userAnswer) {
      if (question.type === 'mcq') {
        const correctOption = question.options?.find((opt) => opt.isCorrect);
        if (correctOption && correctOption._id.toString() === userAnswer) {
          totalMarks += question.ansmarks || 1;
          correctAnswers++;
        }
      }
      // For theory questions, we just store the answer (already in answers map), no auto-grading
    }
  }

  // Calculate percentage
  const totalQuestions = questions.length;
  const percentage =
    totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

  // Check if result already exists for this user and exam
  let result = await Result.findOne({ examId, userId: req.user._id });

  if (result) {
    // Update existing result
    result.answers = new Map(Object.entries(answers));
    result.totalMarks = totalMarks;
    result.percentage = percentage;
    // Update totalScore as well (MCQ + existing Coding)
    result.totalScore = totalMarks + (result.codingMarks || 0);

    if (req.body.status) {
      result.status = req.body.status;
    }
    await result.save();
  } else {
    // Create new result
    result = await Result.create({
      examId,
      userId: req.user._id,
      answers: new Map(Object.entries(answers)),
      totalMarks,
      percentage,
      showToStudent: false,
      status: req.body.status || 'inprogress',
      totalScore: totalMarks, // Initial total score = MCQ marks
      codingMarks: 0,
    });
  }

  res.status(201).json({
    success: true,
    data: result,
  });
});

// @desc    Get results for a specific exam (for teachers)
// @route   GET /api/results/exam/:examId
// @access  Private
const getResultsByExamId = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const results = await Result.find({ examId })
    .populate("userId", "name email")
    .populate("codingAnswers.questionId", "question") // Populate question text
    .sort({ createdAt: -1 });

  // Format results for frontend and attach Cheating Logs
  const formattedResults = await Promise.all(
    results.map(async (result) => {
      const codingSubmissions = result.codingAnswers?.map((ans) => ({
        question: ans.questionId?.question || "Unknown Question",
        code: ans.code,
        language: ans.language,
        status: ans.status,
        executionTime: ans.executionTime,
      })) || [];

      // Fetch Cheating Log for this user and exam
      // Note: result.userId is populated, so .email is available
      let cheatingLog = null;
      if (result.userId && result.userId.email) {
        cheatingLog = await CheatingLog.findOne({
          examId: examId,
          email: result.userId.email,
        });
      }

      return {
        ...result.toJSON(),
        codingSubmissions,
        cheatingLog: cheatingLog || {}, // Return empty object if no log found
      };
    })
  );

  res.status(200).json({
    success: true,
    data: formattedResults,
  });
});

// @desc    Get results for current user
// @route   GET /api/results/user
// @access  Private
const getUserResults = asyncHandler(async (req, res) => {
  const results = await Result.find({
    userId: req.user._id,
    showToStudent: true,
  })
    .populate("codingAnswers.questionId", "question")
    .sort({
      createdAt: -1,
    });

  const formattedResults = results.map((result) => {
    const codingSubmissions = result.codingAnswers?.map((ans) => ({
      question: ans.questionId?.question || "Unknown Question",
      code: ans.code,
      language: ans.language,
      status: ans.status,
      executionTime: ans.executionTime,
    })) || [];

    return {
      ...result.toJSON(),
      codingSubmissions,
    };
  });

  res.status(200).json({
    success: true,
    data: formattedResults,
  });
});

// @desc    Toggle showToStudent for a result
// @route   PUT /api/results/:resultId/toggle-visibility
// @access  Private (Teacher only)
const toggleResultVisibility = asyncHandler(async (req, res) => {
  const { resultId } = req.params;

  const result = await Result.findById(resultId);
  if (!result) {
    res.status(404);
    throw new Error("Result not found");
  }

  result.showToStudent = !result.showToStudent;
  await result.save();

  res.status(200).json({
    success: true,
    data: result,
  });
});

// @desc    Get all results (for teachers)
// @route   GET /api/results/all
// @access  Private (Teacher only)
const getAllResults = asyncHandler(async (req, res) => {
  // Check if user is a teacher
  if (req.user.role !== "teacher") {
    res.status(403);
    throw new Error("Not authorized to view all results");
  }

  const results = await Result.find()
    .populate("userId", "name email")
    .populate("codingAnswers.questionId", "question")
    .sort({ createdAt: -1 });

  const formattedResults = results.map((result) => {
    const codingSubmissions = result.codingAnswers?.map((ans) => ({
      question: ans.questionId?.question || "Unknown Question",
      code: ans.code,
      language: ans.language,
      status: ans.status,
      executionTime: ans.executionTime,
    })) || [];

    return {
      ...result.toJSON(),
      codingSubmissions,
    };
  });

  res.status(200).json({
    success: true,
    data: formattedResults,
  });
});
// @desc    Update result marks (manual evaluation)
// @route   PUT /api/results/:resultId/marks
// @access  Private (Teacher only)
// @desc    Update result marks (manual evaluation)
// @route   PUT /api/results/:resultId/marks
// @access  Private (Teacher only)
const updateResultMarks = asyncHandler(async (req, res) => {
  const { resultId } = req.params;
  const { totalMarks, codingMarks, feedback } = req.body;

  const result = await Result.findById(resultId);

  if (!result) {
    res.status(404);
    throw new Error("Result not found");
  }

  // Update fields - Teacher manually overrides/assigns these
  if (totalMarks !== undefined) result.totalMarks = Number(totalMarks);
  if (codingMarks !== undefined) result.codingMarks = Number(codingMarks);
  if (feedback !== undefined) result.feedback = feedback;
  if (req.body.publish) result.showToStudent = true;

  // Mark as graded
  result.gradedBy = req.user._id;
  result.gradedAt = Date.now();

  // Calculate Total Score: MCQ/Theory (result.totalMarks) + Coding (result.codingMarks)
  const currentTotalMarks = result.totalMarks || 0;
  const currentCodingMarks = result.codingMarks || 0;
  result.totalScore = currentTotalMarks + currentCodingMarks;

  // Calculate Percentage
  // We need to know the Total Maximum Marks for the exam
  try {
    // Fetch all questions for this exam (MCQ + Theory)
    const questions = await Question.find({ examId: result.examId });
    // Fetch coding question
    const codingQuestion = await CodingQuestion.findOne({ examId: result.examId });

    let maxMcqTheoryMarks = 0;
    questions.forEach(q => {
      maxMcqTheoryMarks += (q.ansmarks || 1); // Default to 1 if not specified
    });

    // Coding Marks
    const maxCodingMarks = codingQuestion ? (codingQuestion.marks || 10) : 0;

    const totalMaxMarks = maxMcqTheoryMarks + maxCodingMarks;

    if (totalMaxMarks > 0) {
      result.percentage = (result.totalScore / totalMaxMarks) * 100;
      // Cap at 100 just in case
      if (result.percentage > 100) result.percentage = 100;
    } else {
      result.percentage = 0;
    }

  } catch (err) {
    console.error("Error calculating percentage:", err);
    // Don't fail the request, just skip auto-calc if error
  }

  const updatedResult = await result.save();

  res.status(200).json({
    success: true,
    data: updatedResult,
  });
});

// @desc    Delete a result
// @route   DELETE /api/results/:resultId
// @access  Private (Teacher only)
const deleteResult = asyncHandler(async (req, res) => {
  // Check if user is a teacher
  if (req.user.role !== "teacher") {
    res.status(403);
    throw new Error("Not authorized to delete results");
  }

  const result = await Result.findById(req.params.resultId).populate("userId", "email");

  if (!result) {
    res.status(404);
    throw new Error("Result not found");
  }

  // Also delete associated cheating log if it exists
  if (result.userId && result.userId.email) {
    await CheatingLog.findOneAndDelete({
      examId: result.examId,
      email: result.userId.email,
    });
  }

  await Result.findByIdAndDelete(req.params.resultId);

  res.status(200).json({
    success: true,
    message: "Result and associated proctoring logs deleted successfully",
  });
});

export {
  saveResult,
  getResultsByExamId,
  getUserResults,
  toggleResultVisibility,
  getAllResults,
  updateResultMarks,
  deleteResult,
};
