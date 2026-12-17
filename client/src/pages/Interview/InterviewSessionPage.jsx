
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    BrainCircuit,
    Send,
    ArrowRight,
    CheckCircle2,
    Loader2,
    AlertCircle,
    Trophy,
    Lightbulb,
    Target,
    Sparkles,
    Mic,
    MicOff,
    AudioLines,
} from 'lucide-react';
import interviewService from '../../services/interviewService';

const InterviewSessionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Get selected interview mode from setup page
    const interviewMode = location.state?.interviewMode || 'text';
    const isVoiceMode = interviewMode === 'voice';

    const [interview, setInterview] = useState(null);
    const [answer, setAnswer] = useState('');
    const [evaluation, setEvaluation] = useState(null);
    const [submittedQuestion, setSubmittedQuestion] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Voice recording states
    const [isRecording, setIsRecording] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(true);

    const recognitionRef = useRef(null);

    // Check browser speech recognition support
    useEffect(() => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setSpeechSupported(false);
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.onresult = null;
                recognitionRef.current.onend = null;
                recognitionRef.current.onerror = null;

                recognitionRef.current.abort();
                recognitionRef.current = null;
            }
        };
    }, []);

    // Start voice recording
    const handleStartRecording = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setError(
                'Speech recognition is not supported in this browser. Please use Google Chrome.'
            );
            return;
        }

        try {
            setError('');

            const recognition = new SpeechRecognition();

            recognition.lang = 'en-IN';
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onstart = () => {
                setIsRecording(true);
            };

            recognition.onresult = (event) => {
                let finalTranscript = '';

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {
                    if (event.results[i].isFinal) {
                        finalTranscript +=
                            event.results[i][0].transcript + ' ';
                    }
                }

                if (finalTranscript.trim()) {
                    setAnswer((previousAnswer) =>
                        previousAnswer
                            ? `${previousAnswer.trim()} ${finalTranscript.trim()}`
                            : finalTranscript.trim()
                    );
                }
            };

            recognition.onerror = (event) => {
                setIsRecording(false);

                if (event.error === 'not-allowed') {
                    setError(
                        'Microphone permission denied. Please allow microphone access in your browser settings.'
                    );
                } else if (event.error === 'no-speech') {
                    setError(
                        'No speech detected. Please try speaking again.'
                    );
                } else if (event.error !== 'aborted') {
                    setError(
                        'Voice recognition failed. Please try recording again.'
                    );
                }
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognitionRef.current = recognition;
            recognition.start();

        } catch (err) {
            setIsRecording(false);
            setError(
                'Unable to start recording. Please check your microphone permissions.'
            );
        }
    };

    // Stop voice recording
    const handleStopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };

    // Fetch interview details
    useEffect(() => {
        const fetchInterview = async () => {
            try {
                setLoading(true);

                const response =
                    await interviewService.getInterviewById(id);

                if (response.success) {
                    setInterview(response.interview);
                } else {
                    setError(
                        response.message || 'Unable to load interview.'
                    );
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load interview. Please try again.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchInterview();
    }, [id]);

    const currentQuestion =
        interview?.questions?.[interview?.currentQuestionIndex];

    // Submit answer and get AI evaluation
    const handleSubmitAnswer = async () => {
        if (isRecording) {
            setError('Please stop recording before submitting your answer.');
            return;
        }

        if (!answer.trim()) {
            setError(
                isVoiceMode
                    ? 'Please record your answer before submitting.'
                    : 'Please enter your answer before submitting.'
            );
            return;
        }

        try {
            setSubmitting(true);
            setError('');

            const answeredQuestion = currentQuestion;

            const response =
                await interviewService.submitInterviewAnswer(id, {
                    questionIndex: interview.currentQuestionIndex,
                    answer: answer.trim(),
                });

            if (response.success) {
                setEvaluation(response.evaluation);
                setSubmittedQuestion(answeredQuestion);

                const updatedResponse =
                    await interviewService.getInterviewById(id);

                if (updatedResponse.success) {
                    setInterview(updatedResponse.interview);
                }

                setAnswer('');
            } else {
                setError(
                    response.message || 'Unable to evaluate your answer.'
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to submit your answer. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Move to next question
    const handleNextQuestion = () => {
        setEvaluation(null);
        setSubmittedQuestion(null);
        setAnswer('');
        setError('');
    };

    // Generate final interview report
    const handleFinishInterview = async () => {
        try {
            setSubmitting(true);
            setError('');

            const response =
                await interviewService.finishInterview(id);

            if (response.success) {
                navigate(`/interview/${id}/report`);
            } else {
                setError(
                    response.message || 'Unable to finish interview.'
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to finish interview. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
        );
    }

    // Error screen
    if (error && !interview) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
                <AlertCircle className="mb-2 h-6 w-6" />

                <p>{error}</p>

                <button
                    onClick={() => navigate('/interview')}
                    className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
                >
                    Back to Interview Setup
                </button>
            </div>
        );
    }

    if (!interview) return null;

    const questionNumber = interview.currentQuestionIndex + 1;
    const totalQuestions = interview.totalQuestions;

    const progress =
        (interview.currentQuestionIndex / totalQuestions) * 100;

    // All questions completed
    if (!currentQuestion && !evaluation) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm">
                <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-500" />

                <h2 className="text-2xl font-bold text-gray-900">
                    Interview Questions Completed!
                </h2>

                <p className="mt-2 text-gray-500">
                    You have answered all the questions. Generate your final report.
                </p>

                <button
                    onClick={handleFinishInterview}
                    disabled={submitting}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                    {submitting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                        <Trophy size={18} />
                    )}

                    Generate Interview Report
                </button>

                {error && (
                    <p className="mt-4 text-sm text-red-600">{error}</p>
                )}
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl overflow-y-auto pb-8">

            {/* Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2 text-violet-600">
                        <BrainCircuit size={22} />

                        <span className="text-sm font-semibold">
                            AI Mock Interview
                        </span>
                    </div>

                    <h1 className="mt-2 text-2xl font-bold text-gray-900">
                        {interview.role}
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        {interview.experience} · {interview.difficulty} difficulty · {interview.interviewType} interview
                    </p>

                    <span className="mt-2 inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                        {isVoiceMode ? 'Voice-Based Interview' : 'Text-Based Interview'}
                    </span>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                    <p className="text-xs text-gray-500">
                        Question Progress
                    </p>

                    <p className="mt-1 text-lg font-bold text-gray-900">
                        {Math.min(questionNumber, totalQuestions)} / {totalQuestions}
                    </p>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6 h-2 overflow-hidden rounded-full bg-gray-200">
                <div
                    className="h-full rounded-full bg-violet-600 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Question Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

                <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                        Question {evaluation ? questionNumber - 1 : questionNumber}
                    </span>

                    <span className="text-xs font-medium capitalize text-gray-500">
                        {interview.interviewType} Interview
                    </span>
                </div>

                {/* Current or Submitted Question */}
                <h2 className="text-xl font-bold leading-relaxed text-gray-900 md:text-2xl">
                    {evaluation
                        ? submittedQuestion?.question
                        : currentQuestion?.question}
                </h2>

                {/* Answer Input */}
                {!evaluation && (
                    <>
                        {/* Text-Based Interview */}
                        {!isVoiceMode && (
                            <div className="mt-8">
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Your Answer
                                </label>

                                <textarea
                                    value={answer}
                                    onChange={(e) => setAnswer(e.target.value)}
                                    placeholder="Write your answer here..."
                                    rows={8}
                                    disabled={submitting}
                                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 disabled:opacity-60"
                                />

                                <p className="mt-2 text-right text-xs text-gray-400">
                                    {answer.length} characters
                                </p>
                            </div>
                        )}

                        {/* Voice-Based Interview */}
                        {isVoiceMode && (
                            <div className="mt-8 rounded-2xl border border-violet-100 bg-violet-50/50 p-8 text-center">

                                <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-violet-100">
                                    {isRecording ? (
                                        <AudioLines className="h-12 w-12 animate-pulse text-violet-600" />
                                    ) : (
                                        <Mic className="h-12 w-12 text-violet-600" />
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-gray-900">
                                    {isRecording
                                        ? 'Listening to your answer...'
                                        : 'Speak Your Answer'}
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    {isRecording
                                        ? 'Speak clearly. Click Stop Recording when you finish.'
                                        : 'Click the microphone button and answer the interview question using your voice.'}
                                </p>

                                <div className="mt-6">
                                    {!speechSupported ? (
                                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                            Speech recognition is not supported in this browser. Please use Google Chrome.
                                        </p>
                                    ) : isRecording ? (
                                        <button
                                            type="button"
                                            onClick={handleStopRecording}
                                            disabled={submitting}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                                        >
                                            <MicOff size={19} />
                                            Stop Recording
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleStartRecording}
                                            disabled={submitting}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                                        >
                                            <Mic size={19} />
                                            Start Recording
                                        </button>
                                    )}
                                </div>

                                {isRecording && (
                                    <div className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-red-600">
                                        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
                                        Recording in progress
                                    </div>
                                )}

                                {!isRecording && answer.trim() && (
                                    <p className="mt-5 text-sm font-medium text-green-700">
                                        <CheckCircle2 className="mr-1 inline h-4 w-4" />
                                        Your voice answer has been captured.
                                    </p>
                                )}

                                <p className="mt-5 text-xs text-gray-500">
                                    Allow microphone access when your browser asks. Your recorded speech will be converted into text automatically for AI evaluation.
                                </p>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                <AlertCircle size={17} />
                                {error}
                            </div>
                        )}

                        {/* Submit Answer */}
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleSubmitAnswer}
                                disabled={submitting || isRecording || !answer.trim()}
                                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Evaluating Answer...
                                    </>
                                ) : (
                                    <>
                                        <Send size={17} />
                                        Submit Answer
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}

                {/* AI Evaluation */}
                {evaluation && (
                    <div className="mt-8 border-t border-gray-100 pt-7">

                        {/* Score and Feedback */}
                        <div className="mb-6 flex flex-col gap-4 rounded-xl bg-violet-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2 text-violet-700">
                                    <Sparkles size={19} />

                                    <span className="text-sm font-semibold">
                                        AI Evaluation
                                    </span>
                                </div>

                                <p className="mt-2 text-sm text-gray-600">
                                    {evaluation.feedback}
                                </p>
                            </div>

                            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 border-violet-200 bg-white">
                                <span className="text-2xl font-bold text-violet-700">
                                    {evaluation.score}
                                </span>

                                <span className="text-[10px] text-gray-500">
                                    / 10
                                </span>
                            </div>
                        </div>

                        {/* Strengths and Improvements */}
                        <div className="grid gap-5 md:grid-cols-2">

                            <div className="rounded-xl border border-green-100 bg-green-50/50 p-5">
                                <h3 className="mb-3 flex items-center gap-2 font-semibold text-green-700">
                                    <CheckCircle2 size={18} />
                                    Strengths
                                </h3>

                                {evaluation.strengths?.length ? (
                                    <ul className="space-y-2">
                                        {evaluation.strengths.map((item, index) => (
                                            <li key={index} className="text-sm text-gray-700">
                                                • {item}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        No specific strengths identified.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-5">
                                <h3 className="mb-3 flex items-center gap-2 font-semibold text-orange-700">
                                    <Target size={18} />
                                    Areas to Improve
                                </h3>

                                {evaluation.improvements?.length ? (
                                    <ul className="space-y-2">
                                        {evaluation.improvements.map((item, index) => (
                                            <li key={index} className="text-sm text-gray-700">
                                                • {item}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        No improvements suggested.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Ideal Answer */}
                        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-5">
                            <h3 className="mb-3 flex items-center gap-2 font-semibold text-blue-700">
                                <Lightbulb size={18} />
                                Ideal Answer
                            </h3>

                            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
                                {evaluation.idealAnswer}
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="mt-7 flex flex-col justify-end gap-3 sm:flex-row">

                            {interview.currentQuestionIndex >= totalQuestions ? (
                                <button
                                    onClick={handleFinishInterview}
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                                >
                                    {submitting ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <Trophy size={18} />
                                    )}

                                    Finish Interview
                                </button>
                            ) : (
                                <button
                                    onClick={handleNextQuestion}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                                >
                                    Next Question
                                    <ArrowRight size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InterviewSessionPage;
