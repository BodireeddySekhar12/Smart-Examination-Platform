import asyncHandler from "express-async-handler";
import CheatingLog from "../models/cheatingLogModel.js";

// @desc Save cheating log data
// @route POST /api/cheatingLogs
// @access Private
const saveCheatingLog = asyncHandler(async (req, res) => {
  const {
    noFaceCount,
    multipleFaceCount,
    cellPhoneCount,
    prohibitedObjectCount,
    screenActivityCount,
    audioActivityCount,
    keystrokeWarningCount,
    suspiciousTypingCount,
    abnormalGazeCount,
    examId,
    username,
    email,
    screenshots,
    submissionType,
  } = req.body;

  console.log("Incoming req.body.screenshots length:", screenshots ? screenshots.length : 'undefined');

  const filter = { examId, email };
  // Use $max for counts to ensure that delayed frontend hydration or race conditions
  // don't accidentally overwrite higher counts back down to 0.
  const update = {
    $max: {
      noFaceCount: Number(noFaceCount) || 0,
      multipleFaceCount: Number(multipleFaceCount) || 0,
      cellPhoneCount: Number(cellPhoneCount) || 0,
      prohibitedObjectCount: Number(prohibitedObjectCount) || 0,
      screenActivityCount: Number(screenActivityCount) || 0,
      audioActivityCount: Number(audioActivityCount) || 0,
      keystrokeWarningCount: Number(keystrokeWarningCount) || 0,
      suspiciousTypingCount: Number(suspiciousTypingCount) || 0,
      abnormalGazeCount: Number(abnormalGazeCount) || 0,
    },
    $set: {
      username,
      screenshots: screenshots || [],
      ...(submissionType && { submissionType }),
    }
  };

  const savedLog = await CheatingLog.findOneAndUpdate(filter, update, {
    new: true,
    upsert: true, // Create if doesn't exist
    setDefaultsOnInsert: true,
  });
  console.log("Saved cheating log:", savedLog.username, "screenshots length:", savedLog.screenshots.length);

  if (savedLog) {
    res.status(201).json(savedLog);
  } else {
    res.status(400);
    throw new Error("Invalid Cheating Log Data");
  }
});

// @desc Get all cheating log data for a specific exam
// @route GET /api/cheatingLogs/:examId
// @access Private
const getCheatingLogsByExamId = asyncHandler(async (req, res) => {
  const examId = req.params.examId;
  const cheatingLogs = await CheatingLog.find({ examId });

  res.status(200).json(cheatingLogs);
});

// @desc Get current user's cheating log for a specific exam
// @route GET /api/cheatingLogs/my/:examId
// @access Private
const getMyCheatingLog = asyncHandler(async (req, res) => {
  const examId = req.params.examId;
  const email = req.user.email;

  const log = await CheatingLog.findOne({ examId, email });

  if (log) {
    res.status(200).json(log);
  } else {
    // Return empty counts if no log exists
    res.status(200).json({
      noFaceCount: 0,
      multipleFaceCount: 0,
      cellPhoneCount: 0,
      prohibitedObjectCount: 0,
      screenActivityCount: 0,
      audioActivityCount: 0,
      keystrokeWarningCount: 0,
      suspiciousTypingCount: 0,
      abnormalGazeCount: 0,
    });
  }
});

export { saveCheatingLog, getCheatingLogsByExamId, getMyCheatingLog };
