import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Award,
    CheckCircle,
    XCircle,
    Lightbulb,
    TrendingUp,
    Loader2,
    AlertCircle,
    MessageSquare,
    Target,
} from "lucide-react";

import interviewService from "../../services/interviewService";

const InterviewReportPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReport = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await interviewService.getInterviewById(id);

                if (response.success) {
                    setInterview(response.interview);
                } else {
                    setError(response.message || "Unable to load interview report.");
                }
            } catch (err) {
                console.error("Error fetching interview report:", err);

                setError(
                    err.response?.data?.message ||
                    "Something went wrong while loading the report."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="text-center">
                    <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-indigo-600" />
                    <p className="text-gray-600">Generating your interview report...</p>
                </div>
            </div>
        );
    }

    if (error || !interview) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

                    <h2 className="mb-2 text-xl font-semibold text-gray-800">
                        Unable to Load Report
                    </h2>

                    <p className="mb-6 text-gray-600">
                        {error || "Interview report not found."}
                    </p>

                    <button
                        onClick={() => navigate("/interview")}
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
                    >
                        Back to Mock Interview
                    </button>
                </div>
            </div>
        );
    }

    const report = interview.report || {};
    const questions = interview.questions || [];

    const overallScore = Number(interview.overallScore || 0);

    const getScoreColor = (score) => {
        if (score >= 8) return "text-green-600";
        if (score >= 5) return "text-yellow-600";
        return "text-red-600";
    };

    const getScoreBackground = (score) => {
        if (score >= 8) return "bg-green-100";
        if (score >= 5) return "bg-yellow-100";
        return "bg-red-100";
    };

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <button
                        onClick={() => navigate("/interview")}
                        className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={17} />
                        Back to Mock Interview
                    </button>

                    <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
                        Interview Report
                    </h1>

                    <p className="mt-1 text-gray-500">
                        Your performance and feedback from the mock interview.
                    </p>
                </div>

                <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        interview.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                    }`}
                >
                    {interview.status === "completed" ? "Completed" : interview.status}
                </span>
            </div>

            {/* Interview Information */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Job Role</p>
                    <h3 className="mt-2 font-semibold text-gray-800">
                        {interview.role}
                    </h3>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Experience</p>
                    <h3 className="mt-2 font-semibold capitalize text-gray-800">
                        {interview.experience}
                    </h3>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Interview Type</p>
                    <h3 className="mt-2 font-semibold capitalize text-gray-800">
                        {interview.interviewType}
                    </h3>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Difficulty</p>
                    <h3 className="mt-2 font-semibold capitalize text-gray-800">
                        {interview.difficulty}
                    </h3>
                </div>
            </div>

            {/* Overall Score */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-6 md:flex-row">
                    <div className="flex h-36 w-36 shrink-0 flex-col items-center justify-center rounded-full border-8 border-indigo-100 bg-indigo-50">
                        <Award className="mb-1 text-indigo-600" size={25} />

                        <span className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
                            {overallScore.toFixed(1)}
                        </span>

                        <span className="text-sm text-gray-500">out of 10</span>
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-xl font-bold text-gray-800">
                            Your Overall Performance
                        </h2>

                        <p className="mt-2 leading-relaxed text-gray-600">
                            {report.summary || "No overall summary is available."}
                        </p>

                        <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
                            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700">
                                {questions.length} Questions
                            </span>

                            <span className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
                                {questions.filter((q) => q.answer?.trim()).length} Answered
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Strengths */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="rounded-lg bg-green-100 p-2">
                            <CheckCircle className="text-green-600" size={22} />
                        </div>

                        <h2 className="text-lg font-semibold text-gray-800">
                            Your Strengths
                        </h2>
                    </div>

                    {report.strengths?.length > 0 ? (
                        <ul className="space-y-3">
                            {report.strengths.map((item, index) => (
                                <li key={index} className="flex gap-2 text-sm text-gray-600">
                                    <CheckCircle
                                        size={17}
                                        className="mt-0.5 shrink-0 text-green-500"
                                    />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No specific strengths were identified.
                        </p>
                    )}
                </div>

                {/* Weaknesses */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="rounded-lg bg-red-100 p-2">
                            <Target className="text-red-600" size={22} />
                        </div>

                        <h2 className="text-lg font-semibold text-gray-800">
                            Areas to Improve
                        </h2>
                    </div>

                    {report.weaknesses?.length > 0 ? (
                        <ul className="space-y-3">
                            {report.weaknesses.map((item, index) => (
                                <li key={index} className="flex gap-2 text-sm text-gray-600">
                                    <XCircle
                                        size={17}
                                        className="mt-0.5 shrink-0 text-red-500"
                                    />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No specific weaknesses were identified.
                        </p>
                    )}
                </div>
            </div>

            {/* Recommendations */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-yellow-100 p-2">
                        <Lightbulb className="text-yellow-600" size={22} />
                    </div>

                    <h2 className="text-lg font-semibold text-gray-800">
                        Recommendations
                    </h2>
                </div>

                {report.recommendations?.length > 0 ? (
                    <ul className="space-y-3">
                        {report.recommendations.map((item, index) => (
                            <li key={index} className="flex gap-3 text-sm text-gray-600">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                                    {index + 1}
                                </span>

                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-gray-500">
                        No recommendations are available.
                    </p>
                )}
            </div>

            {/* Individual Question Evaluation */}
            <div className="space-y-5">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">
                        Question-wise Evaluation
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Review your answers and the AI feedback for each question.
                    </p>
                </div>

                {questions.map((question, index) => (
                    <div
                        key={question._id || index}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        {/* Question Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-semibold text-indigo-700">
                                    {index + 1}
                                </span>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        {question.question}
                                    </h3>

                                    {question.questionType === "follow-up" && (
                                        <span className="mt-2 inline-block rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
                                            Follow-up Question
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div
                                className={`rounded-lg px-3 py-2 text-sm font-bold ${getScoreBackground(
                                    Number(question.score || 0)
                                )} ${getScoreColor(Number(question.score || 0))}`}
                            >
                                {question.score ?? 0}/10
                            </div>
                        </div>

                        {/* Candidate Answer */}
                        <div className="mt-5 rounded-lg bg-gray-50 p-4">
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <MessageSquare size={17} />
                                Your Answer
                            </div>

                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                                {question.answer || "No answer submitted."}
                            </p>
                        </div>

                        {/* Feedback */}
                        {question.feedback && (
                            <div className="mt-4">
                                <h4 className="mb-2 text-sm font-semibold text-gray-800">
                                    AI Feedback
                                </h4>

                                <p className="text-sm leading-relaxed text-gray-600">
                                    {question.feedback}
                                </p>
                            </div>
                        )}

                        {/* Strengths */}
                        {question.strengths?.length > 0 && (
                            <div className="mt-4">
                                <h4 className="mb-2 text-sm font-semibold text-green-700">
                                    What You Did Well
                                </h4>

                                <ul className="space-y-1">
                                    {question.strengths.map((item, itemIndex) => (
                                        <li
                                            key={itemIndex}
                                            className="flex gap-2 text-sm text-gray-600"
                                        >
                                            <CheckCircle
                                                size={15}
                                                className="mt-0.5 shrink-0 text-green-500"
                                            />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Improvements */}
                        {question.improvements?.length > 0 && (
                            <div className="mt-4">
                                <h4 className="mb-2 text-sm font-semibold text-orange-700">
                                    What You Can Improve
                                </h4>

                                <ul className="space-y-1">
                                    {question.improvements.map((item, itemIndex) => (
                                        <li
                                            key={itemIndex}
                                            className="flex gap-2 text-sm text-gray-600"
                                        >
                                            <TrendingUp
                                                size={15}
                                                className="mt-0.5 shrink-0 text-orange-500"
                                            />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Ideal Answer */}
                        {question.idealAnswer && (
                            <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
                                <h4 className="mb-2 text-sm font-semibold text-indigo-800">
                                    Suggested Answer
                                </h4>

                                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                                    {question.idealAnswer}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Bottom Button */}
            <div className="flex justify-center pt-4">
                <button
                    onClick={() => navigate("/interview")}
                    className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700"
                >
                    Start Another Interview
                </button>
            </div>
        </div>
    );
};

export default InterviewReportPage;