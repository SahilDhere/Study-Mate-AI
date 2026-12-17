import React, { useState, useEffect } from 'react'
import {
    Plus,
    Trash2,
    ClipboardCheck,
    Sparkles,
    HelpCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import quizService from '../../services/quizService.js'
import aiService from '../../services/aiService.js'
import Spinner from '../common/Spinner.jsx'
import Button from '../common/Button.jsx'
import Modal from '../common/Modal.jsx'
import QuizCard from './QuizCard.jsx'
import EmptyState from '../common/EmptyState.jsx'

const QUESTION_PRESETS = [5, 10, 15, 20]

const QuizManager = ({ documentId }) => {
    const [quizzes, setQuizzes] = useState([])
    const [loading, setLoading] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false)
    const [numQuestions, setNumQuestions] = useState(5)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [selectedQuiz, setSelectedQuiz] = useState(null)

    const fetchQuizzes = async () => {
        setLoading(true)
        try {
            const res = await quizService.getQuizzesForDocument(documentId)
            setQuizzes(res?.data || [])
        } catch (error) {
            toast.error(error.message || 'Failed to load quizzes')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (documentId) {
            fetchQuizzes()
        }
    }, [documentId])

    const handleGenerateQuiz = async (e) => {
        e.preventDefault()
        const safeCount = Math.min(20, Math.max(1, Number(numQuestions) || 5))
        setGenerating(true)

        try {
            await aiService.generateQuiz(documentId, { numQuestions: safeCount })
            toast.success('Quiz generated successfully')
            setIsGenerateModalOpen(false)
            fetchQuizzes()
        } catch (error) {
            toast.error(error.message || 'Failed to generate quiz')
        } finally {
            setGenerating(false)
        }
    }

    const handleDeleteRequest = (quiz) => {
        setSelectedQuiz(quiz)
        setIsDeleteModalOpen(true)
    }

    const handleConfirmDelete = async () => {
        if (!selectedQuiz) return
        setDeleting(true)
        try {
            await quizService.deleteQuiz(selectedQuiz._id)
            toast.success('Quiz deleted successfully')
            setIsDeleteModalOpen(false)
            setQuizzes((prev) => prev.filter((q) => q._id !== selectedQuiz._id))
            setSelectedQuiz(null)
        } catch (error) {
            toast.error(error.message || 'Failed to delete quiz')
        } finally {
            setDeleting(false)
        }
    }

    const renderQuizContent = () => {
        if (loading) {
            return (
                <div className="flex min-h-[220px] items-center justify-center p-6">
                    <Spinner size="lg" />
                </div>
            )
        }

        if (quizzes.length === 0) {
            return (
                <div className="p-6 sm:p-8">
                    <EmptyState
                        title="No Quizzes Available"
                        description="Generate quizzes based on your document to test your knowledge and track your scores."
                    />
                </div>
            )
        }

        return (
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                {quizzes.map((quiz) => (
                    <QuizCard
                        key={quiz._id}
                        quiz={quiz}
                        onDelete={() => handleDeleteRequest(quiz)}
                    />
                ))}
            </div>
        )
    }

    return (
        <>
            <section
                aria-label="Document quizzes manager"
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs"
            >
                {/* Header Bar */}
                <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-[#faf8ff] via-white to-[#f4fdf8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                            <ClipboardCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                Document Quizzes
                            </h3>
                            <p className="text-xs text-slate-500">
                                {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'} generated
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Generate New Quiz</span>
                    </Button>
                </div>

                {renderQuizContent()}
            </section>

            {/* Generate Quiz Modal */}
            <Modal
                isOpen={isGenerateModalOpen}
                onClose={() => !generating && setIsGenerateModalOpen(false)}
                title="Generate Quiz"
            >
                <form onSubmit={handleGenerateQuiz} className="space-y-5">
                    <div className="flex items-start gap-3 rounded-2xl border border-violet-200/70 bg-violet-50/60 p-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Sparkles className="h-4 w-4" />
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                            Choose how many questions you want generated from this document.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="num-questions-input"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                        >
                            <HelpCircle className="h-4 w-4 text-violet-600" />
                            <span>Number of Questions (1–20)</span>
                        </label>
                        <input
                            id="num-questions-input"
                            type="number"
                            min={1}
                            max={20}
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(parseInt(e.target.value, 10) || '')}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                            required
                        />

                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {QUESTION_PRESETS.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setNumQuestions(preset)}
                                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                        numQuestions === preset
                                            ? 'bg-[#7c3aed] text-white'
                                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-200 hover:text-violet-700'
                                    }`}
                                >
                                    {preset} Qs
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={generating}
                            onClick={() => setIsGenerateModalOpen(false)}
                            className="rounded-xl"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={generating}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d28d9]"
                        >
                            {generating ? (
                                <>
                                    <Spinner size="sm" />
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <span>Generate</span>
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => !deleting && setIsDeleteModalOpen(false)}
                title="Confirm Delete"
            >
                <div className="space-y-5">
                    <div className="flex items-start gap-3.5 rounded-2xl border border-rose-200/70 bg-rose-50/60 p-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                            <Trash2 className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-900">
                                {selectedQuiz?.title || 'This quiz'}
                            </p>
                            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                                Are you sure you want to delete this quiz? This action cannot be undone.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={deleting}
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="rounded-xl"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="danger"
                            disabled={deleting}
                            onClick={handleConfirmDelete}
                            className="inline-flex items-center justify-center gap-2 rounded-xl"
                        >
                            {deleting ? (
                                <>
                                    <Spinner size="sm" />
                                    <span>Deleting...</span>
                                </>
                            ) : (
                                <>
                                    <Trash2 className="h-4 w-4" />
                                    <span>Delete</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default QuizManager