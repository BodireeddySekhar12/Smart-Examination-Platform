import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  saveCheatingLog,
  getCheatingLogsByExamId,
  getMyCheatingLog,
} from "../controllers/cheatingLogController.js";

const cheatingLogRoutes = express.Router();

cheatingLogRoutes.post("/cheatingLogs", protect, saveCheatingLog);
cheatingLogRoutes.get("/cheatingLogs/:examId", protect, getCheatingLogsByExamId);
cheatingLogRoutes.get("/cheatingLogs/my/:examId", protect, getMyCheatingLog);

export default cheatingLogRoutes;
