import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Eye,
    Trash2,
    Clock,
    Award,
    Loader2,
    AlertCircle,
    FileText,
} from "lucide-react";

import interviewService from "../../services/interviewService";

const InterviewHistoryPage = () => {
    const navigate = useNavigate();

    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchInterviewHistory();
    }, []);

    const fetchInterviewHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await interviewService.getInterviewHistory();

            if (response.success) {
                setInterviews(response.interviews || []);
            } else {
                setError(response.message || "Unable to load interview history.");
            }
        } catch (err) {
            console.error("Interview history error:", err);

            setError(
                err.response?.data?.message ||
                "Something went wrong while loading interview history."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this interview?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            await interviewService.deleteInterview(id);

            setInterviews((previous) =>
                previous.filter((interview) => interview._id !== id)
            );
        } catch (err) {
            console.error("Delete interview error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete interview. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getScoreColor = (score) => {
        if (score >= 8) return "bg-green-100 text-green-700";
        if (score >= 5) return "bg-yellow-100 text-yellow-700";
        return "bg-red-100 text-red-700";
    };

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="text-center">
                    <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-indigo-600" />
                    <p className="text-gray-600">Loading interview history...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

                    <h2 className="mb-2 text-xl font-semibold text-gray-800">
                        Unable to Load History
                    </h2>

                    <p className="mb-5 text-gray-600">{error}</p>

                    <button
                        onClick={fetchInterviewHistory}
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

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
                        Interview History
                    </h1>

                    <p className="mt-1 text-gray-500">
                        Review your previous mock interviews and performance.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/interview")}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-700"
                >
                    <Plus size={18} />
                    New Interview
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-indigo-100 p-3">
                            <FileText className="text-indigo-600" size={23} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Total Interviews</p>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {interviews.length}
                            </h2>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-green-100 p-3">
                            <Award className="text-green-600" size={23} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Completed Interviews</p>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {interviews.filter(
                                    (interview) => interview.status === "completed"
                                ).length}
                            </h2>
                        </div>
                    </div>
                </div>
            </div>

            {/* Interview List */}
            {interviews.length === 0 ? (
                <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
                    <FileText className="mx-auto mb-4 text-gray-400" size={48} />

                    <h2 className="text-xl font-semibold text-gray-800">
                        No Interviews Yet
                    </h2>

                    <p className="mt-2 text-gray-500">
                        Start your first mock interview to see your history here.
                    </p>

                    <button
                        onClick={() => navigate("/interview")}
                        className="mt-6 cursor-pointer rounded-lg bg-indigo-600 px-5 py-3 text-white transition hover:bg-indigo-700"
                    >
                        Start Your First Interview
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {interviews.map((interview) => (
                        <div
                            key={interview._id}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

                                {/* Interview Details */}
                                <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className="text-lg font-semibold text-gray-800">
                                            {interview.role}
                                        </h3>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${interview.status === "completed"
                                                    ? "bg-green-100 text-green-700"
                                                    : interview.status === "in-progress"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {interview.status}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={15} />
                                            {formatDate(interview.createdAt)}
                                        </span>

                                        <span>
                                            Difficulty: <strong className="capitalize">{interview.difficulty}</strong>
                                        </span>

                                        <span>
                                            Type: <strong className="capitalize">{interview.interviewType}</strong>
                                        </span>

                                        <span>
                                            Questions: <strong>{interview.totalQuestions}</strong>
                                        </span>
                                    </div>
                                </div>

                                {/* Score and Actions */}
                                <div className="flex flex-wrap items-center gap-3">
                                    {interview.status === "completed" && (
                                        <span
                                            className={`rounded-lg px-3 py-2 text-sm font-bold ${getScoreColor(
                                                Number(interview.overallScore || 0)
                                            )}`}
                                        >
                                            Score: {Number(interview.overallScore || 0).toFixed(1)}/10
                                        </span>
                                    )}

                                    {interview.status === "completed" && (
                                        <button
                                            onClick={() =>
                                                navigate(`/interview/${interview._id}/report`)
                                            }
                                            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                                        >
                                            <Eye size={16} />
                                            View Report
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleDelete(interview._id)}
                                        disabled={deletingId === interview._id}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deletingId === interview._id ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={16} />
                                        )}

                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
};

export default InterviewHistoryPage;