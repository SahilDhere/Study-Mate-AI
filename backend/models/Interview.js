import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true,
        },

        questionType: {
            type: String,
            enum: ["main", "follow-up"],
            default: "main",
        },

        answer: {
            type: String,
            default: "",
        },

        transcript: {
            type: String,
            default: "",
        },

        feedback: {
            type: String,
            default: "",
        },

        score: {
            type: Number,
            min: 0,
            max: 10,
            default: null,
        },

        strengths: {
            type: [String],
            default: [],
        },

        improvements: {
            type: [String],
            default: [],
        },

        idealAnswer: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        role: {
            type: String,
            required: true,
            trim: true,
        },

        experience: {
            type: String,
            required: true,
        },

        interviewType: {
            type: String,
            enum: ["technical", "hr", "mixed"],
            required: true,
        },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium",
        },

        totalQuestions: {
            type: Number,
            required: true,
            min: 1,
            max: 20,
        },

        questions: {
            type: [questionSchema],
            default: [],
        },

        currentQuestionIndex: {
            type: Number,
            default: 0,
        },

        overallScore: {
            type: Number,
            min: 0,
            max: 10,
            default: null,
        },

        report: {
            summary: {
                type: String,
                default: "",
            },

            strengths: {
                type: [String],
                default: [],
            },

            weaknesses: {
                type: [String],
                default: [],
            },

            recommendations: {
                type: [String],
                default: [],
            },
        },

        status: {
            type: String,
            enum: ["in-progress", "completed", "cancelled"],
            default: "in-progress",
        },
    },
    {
        timestamps: true,
    }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;