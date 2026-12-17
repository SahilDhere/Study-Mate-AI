import express from "express";
import protect from "../middleware/auth.js";

import {
    startInterview,
    submitInterviewAnswer,
    finishInterview,
    getInterviewHistory,
    getInterviewById,
    deleteInterview
} from "../controllers/interviewController.js";

const router = express.Router();

// Start a new interview
router.post("/start", protect, startInterview);

// Get interview history
router.get("/history", protect, getInterviewHistory);

// Submit an answer
router.post("/:id/answer", protect, submitInterviewAnswer);

// Finish an interview and generate report
router.post("/:id/finish", protect, finishInterview);

// Get a specific interview
router.get("/:id", protect, getInterviewById);

// Delete an interview
router.delete("/:id", protect, deleteInterview);

export default router;