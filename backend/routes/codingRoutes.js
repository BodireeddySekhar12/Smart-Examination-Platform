import express from "express";
import {
  submitCodingAnswer,
  createCodingQuestion,
  getCodingQuestions,
  getCodingQuestion,
  getCodingQuestionsByExamId,
} from "../controllers/codingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protected routes (require authentication)
router.use(protect);

// Student routes
router.post("/submit", submitCodingAnswer);

// Teacher routes
router.post("/question", createCodingQuestion);
router.get("/questions", getCodingQuestions);

// IMPORTANT: specific route MUST come before the generic /:id route
// otherwise Express matches "exam" as the :id parameter
router.get("/questions/exam/:examId", getCodingQuestionsByExamId);
router.get("/questions/:id", getCodingQuestion);

export default router;
