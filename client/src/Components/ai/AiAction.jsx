import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
    Sparkles,
    BookOpen,
    Lightbulb,
    Loader2,
    FileText,
    ArrowRight,
    Wand2,
} from 'lucide-react'
import aiService from '../../services/aiService.js'
import toast from 'react-hot-toast'
import MarkdownRenderer from '../common/MarkdownRenderer.jsx'
import Modal from '../common/Modal.jsx'

const SAMPLE_PROMPTS = ['Key Takeaways', 'Core Definitions', 'Step-by-Step Overview']

const AiAction = () => {
    const { id: documentId } = useParams()
    const [loadingAction, setLoadingAction] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [modalContent, setModalContent] = useState('')
    const [modalTitle, setModalTitle] = useState('')
    const [concept, setConcept] = useState('')

    const handleGenerateSummary = async () => {
        setLoadingAction('summary')
        try {
            const { summary } = await aiService.generateSummary(documentId)
            setModalTitle('Document Summary')
            setModalContent(summary)
            setIsModalOpen(true)
        } catch (error) {
            toast.error(error.message || 'Failed to generate summary')
        } finally {
            setLoadingAction(null)
        }
    }

    const handleExplainConcept = async (e) => {
        e.preventDefault()
        const trimmedConcept = concept.trim()
        if (!trimmedConcept) {
            toast.error('Please enter a concept to explain')
            return
        }
        setLoadingAction('explain')
        try {
            const { explanation } = await aiService.explainConcept(documentId, trimmedConcept)
            setModalTitle(`Explanation: ${trimmedConcept}`)
            setModalContent(explanation)
            setIsModalOpen(true)
            setConcept('')
        } catch (error) {
            toast.error(error.message || 'Failed to explain concept')
        } finally {
            setLoadingAction(null)
        }
    }

    const isAnyLoading = Boolean(loadingAction)

    return (
        <>
            <section
                aria-label="AI study actions"
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs"
            >
                {/* Top Header */}
                <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-r from-[#f8f6ff] via-white to-[#f2fbf7] px-5 py-5 sm:px-7">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-indigo-600 text-white shadow-sm shadow-violet-500/20">
                                <Sparkles className="h-5 w-5" strokeWidth={2.1} />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                                    AI Assistant
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-500">
                                    Generate instant summaries or break down tricky concepts from this document.
                                </p>
                            </div>
                        </div>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-200/80 bg-white px-3 py-1 text-xs font-semibold text-violet-700 shadow-2xs">
                            <Wand2 className="h-3.5 w-3.5" />
                            <span>Smart Study Tools</span>
                        </span>
                    </div>
                </div>

                {/* Action Cards Grid */}
                <div className="grid grid-cols-1 gap-5 p-5 sm:p-7 lg:grid-cols-2">
                    {/* Generate Summary Card */}
                    <div className="flex flex-col justify-between rounded-2xl border border-violet-200/70 bg-gradient-to-br from-[#faf8ff] to-white p-5 sm:p-6 transition hover:border-violet-300/90 hover:shadow-xs">
                        <div className="space-y-3.5">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                        <BookOpen className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold text-slate-900">
                                            Generate Summary
                                        </h4>
                                        <p className="text-xs text-slate-500">Quick document overview</p>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                                    <FileText className="h-3 w-3" />
                                    <span>Overview</span>
                                </span>
                            </div>

                            <p className="text-sm leading-relaxed text-slate-600">
                                Get a concise, structured summary of the main points and ideas covered in your document.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleGenerateSummary}
                            disabled={isAnyLoading}
                            className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loadingAction === 'summary' ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Summarizing...</span>
                                </>
                            ) : (
                                <>
                                    <span>Summarize Document</span>
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                </>
                            )}
                        </button>
                    </div>

                    {/* Explain Concept Card */}
                    <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/75 bg-gradient-to-br from-[#f4fdf8] to-white p-5 sm:p-6 transition hover:border-emerald-300/90 hover:shadow-xs">
                        <div className="space-y-3.5">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                        <Lightbulb className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold text-slate-900">
                                            Explain Concept
                                        </h4>
                                        <p className="text-xs text-slate-500">Targeted topic breakdown</p>
                                    </div>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    Deep Dive
                                </span>
                            </div>

                            <p className="text-sm leading-relaxed text-slate-600">
                                Enter a topic or term from this document to get a clear, easy-to-follow explanation.
                            </p>

                            {/* Quick suggestion chips */}
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {SAMPLE_PROMPTS.map((sample) => (
                                    <button
                                        key={sample}
                                        type="button"
                                        disabled={isAnyLoading}
                                        onClick={() => setConcept(sample)}
                                        className="rounded-lg border border-emerald-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                                    >
                                        {sample}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={handleExplainConcept} className="mt-4 space-y-3">
                            <input
                                type="text"
                                value={concept}
                                onChange={(e) => setConcept(e.target.value)}
                                disabled={isAnyLoading}
                                placeholder="e.g. Gradient descent"
                                aria-label="Concept to explain"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                            />
                            <button
                                type="submit"
                                disabled={isAnyLoading || !concept.trim()}
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingAction === 'explain' ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Explaining...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Explain Concept</span>
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Result Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalTitle}
            >
                <div className="max-h-[65vh] overflow-y-auto pr-1 text-sm leading-relaxed text-slate-700">
                    <MarkdownRenderer content={modalContent} />
                </div>
            </Modal>
        </>
    )
}

export default AiAction