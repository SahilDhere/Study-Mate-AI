import Interview from "../models/Interview.js";

import {
    generateInterviewQuestions,
    evaluateInterviewAnswer,
    generateInterviewReport,
} from "../utils/geminiService.js";


/* -------------------------------- */
/* Start New Interview              */
/* -------------------------------- */

export const startInterview = async (req, res) => {
    try {
        const {
            role,
            experience,
            interviewType,
            difficulty,
            totalQuestions,
        } = req.body;

        // Validate required fields
        if (!role || !experience || !interviewType || !difficulty || !totalQuestions) {
            return res.status(400).json({
                success: false,
                message: "Please provide all interview details.",
            });
        }

        const allowedTypes = ["technical", "hr", "mixed"];
        const allowedDifficulties = ["easy", "medium", "hard"];

        if (!allowedTypes.includes(interviewType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview type.",
            });
        }

        if (!allowedDifficulties.includes(difficulty)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview difficulty.",
            });
        }

        const questionCount = Number(totalQuestions);

        if (
            !Number.isInteger(questionCount) ||
            questionCount < 1 ||
            questionCount > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "Question count must be between 1 and 20.",
            });
        }

        // Generate questions using Gemini
        const generatedQuestions = await generateInterviewQuestions({
            role,
            experience,
            interviewType,
            difficulty,
            totalQuestions: questionCount,
        });

        if (
            !Array.isArray(generatedQuestions) ||
            generatedQuestions.length !== questionCount ||
            generatedQuestions.some(
                (question) =>
                    typeof question !== "string" || !question.trim()
            )
        ) {
            return res.status(502).json({
                success: false,
                message: "AI could not generate the required questions. Please try again.",
            });
        }

        // Create interview document
        const interview = await Interview.create({
            userId: req.user._id,
            role,
            experience,
            interviewType,
            difficulty,
            totalQuestions: questionCount,

            questions: generatedQuestions.map((question) => ({
                question,
                questionType: "main",
            })),

            currentQuestionIndex: 0,
            status: "in-progress",
        });

        return res.status(201).json({
            success: true,
            message: "Interview started successfully.",
            interview,
        });

    } catch (error) {
        console.error("Start interview error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to start interview.",
        });
    }
};


/* -------------------------------- */
/* Submit Interview Answer          */
/* -------------------------------- */

export const submitInterviewAnswer = async (req, res) => {
    try {
        const { id } = req.params;
        const { answer, questionIndex } = req.body;

        if (!answer || !answer.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide your answer.",
            });
        }

        const index = Number(questionIndex);

        if (!Number.isInteger(index) || index < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid question index.",
            });
        }

        const interview = await Interview.findOne({
            _id: id,
            userId: req.user._id,
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found.",
            });
        }

        if (interview.status !== "in-progress") {
            return res.status(400).json({
                success: false,
                message: "This interview is no longer active.",
            });
        }

        if (index !== interview.currentQuestionIndex) {
            return res.status(400).json({
                success: false,
                message: "This question has already been answered or is not the current question.",
            });
        }

        const currentQuestion = interview.questions[index];

        if (!currentQuestion) {
            return res.status(400).json({
                success: false,
                message: "No question available at this index.",
            });
        }

        // Evaluate answer using Gemini
        const evaluation = await evaluateInterviewAnswer({
            question: currentQuestion.question,
            answer: answer.trim(),
            role: interview.role,
            difficulty: interview.difficulty,
        });

        // Validate Gemini response
        if (
            typeof evaluation.score !== "number" ||
            evaluation.score < 0 ||
            evaluation.score > 10
        ) {
            return res.status(502).json({
                success: false,
                message: "AI returned an invalid evaluation. Please try again.",
            });
        }

        // Save answer and feedback
        currentQuestion.answer = answer.trim();
        currentQuestion.feedback = evaluation.feedback || "";
        currentQuestion.score = evaluation.score;
        currentQuestion.strengths = Array.isArray(evaluation.strengths)
            ? evaluation.strengths
            : [];

        currentQuestion.improvements = Array.isArray(evaluation.improvements)
            ? evaluation.improvements
            : [];

        currentQuestion.idealAnswer = evaluation.idealAnswer || "";

        // Move to next question
        interview.currentQuestionIndex = index + 1;

        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Answer evaluated successfully.",
            evaluation,
            currentQuestionIndex: interview.currentQuestionIndex,
            remainingQuestions:
                interview.totalQuestions - interview.currentQuestionIndex,
        });

    } catch (error) {
        console.error("Submit interview answer error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to evaluate interview answer.",
        });
    }
};


/* -------------------------------- */
/* Finish Interview                 */
/* -------------------------------- */

export const finishInterview = async (req, res) => {
    try {
        const { id } = req.params;

        const interview = await Interview.findOne({
            _id: id,
            userId: req.user._id,
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found.",
            });
        }

        if (interview.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Interview is already completed.",
            });
        }

        if (
            interview.currentQuestionIndex < interview.totalQuestions
        ) {
            return res.status(400).json({
                success: false,
                message: "Please answer all interview questions before finishing.",
            });
        }

        // Generate final report using Gemini
        const report = await generateInterviewReport({
            role: interview.role,
            experience: interview.experience,
            questions: interview.questions,
        });

        if (
            typeof report.overallScore !== "number" ||
            report.overallScore < 0 ||
            report.overallScore > 10
        ) {
            return res.status(502).json({
                success: false,
                message: "AI returned an invalid interview report.",
            });
        }

        interview.overallScore = report.overallScore;

        interview.report = {
            summary: report.summary || "",
            strengths: report.strengths || [],
            weaknesses: report.weaknesses || [],
            recommendations: report.recommendations || [],
        };

        interview.status = "completed";

        await interview.save();

        return res.status(200).json({
            success: true,
            message: "Interview completed successfully.",
            interview,
        });

    } catch (error) {
        console.error("Finish interview error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate interview report.",
        });
    }
};


/* -------------------------------- */
/* Get Interview History             */
/* -------------------------------- */

export const getInterviewHistory = async (req, res) => {
    try {
        const interviews = await Interview.find({
            userId: req.user._id,
        })
            .select("-questions.answer")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            interviews,
        });

    } catch (error) {
        console.error("Interview history error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch interview history.",
        });
    }
};


/* -------------------------------- */
/* Get Single Interview              */
/* -------------------------------- */

export const getInterviewById = async (req, res) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found.",
            });
        }

        return res.status(200).json({
            success: true,
            interview,
        });

    } catch (error) {
        console.error("Get interview error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch interview.",
        });
    }
};


/* -------------------------------- */
/* Delete Interview                  */
/* -------------------------------- */

export const deleteInterview = async (req, res) => {
    try {
        const interview = await Interview.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Interview deleted successfully.",
        });

    } catch (error) {
        console.error("Delete interview error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete interview.",
        });
    }
};