// import React, { useState } from 'react'
// import { useParams } from 'react-router-dom'
// import {
//     Sparkles,
//     BookOpen,
//     Lightbulb,
//     Loader2,
//     FileText,
//     ArrowRight,
//     Wand2,
// } from 'lucide-react'
// import aiService from '../../services/aiService.js'
// import toast from 'react-hot-toast'
// import MarkdownRenderer from '../common/MarkdownRenderer.jsx'
// import Modal from '../common/Modal.jsx'

// const SAMPLE_PROMPTS = ['Key Takeaways', 'Core Definitions', 'Step-by-Step Overview']

// const AiAction = () => {
//     const { id: documentId } = useParams()
//     const [loadingAction, setLoadingAction] = useState(null)
//     const [isModalOpen, setIsModalOpen] = useState(false)
//     const [modalContent, setModalContent] = useState('')
//     const [modalTitle, setModalTitle] = useState('')
//     const [concept, setConcept] = useState('')

//     const handleGenerateSummary = async () => {
//         setLoadingAction('summary')
//         try {
//             const { summary } = await aiService.generateSummary(documentId)
//             setModalTitle('Document Summary')
//             setModalContent(summary)
//             setIsModalOpen(true)
//         } catch (error) {
//             toast.error(error.message || 'Failed to generate summary')
//         } finally {
//             setLoadingAction(null)
//         }
//     }

//     const handleExplainConcept = async (e) => {
//         e.preventDefault()
//         const trimmedConcept = concept.trim()
//         if (!trimmedConcept) {
//             toast.error('Please enter a concept to explain')
//             return
//         }
//         setLoadingAction('explain')
//         try {
//             const { explanation } = await aiService.explainConcept(documentId, trimmedConcept)
//             setModalTitle(`Explanation: ${trimmedConcept}`)
//             setModalContent(explanation)
//             setIsModalOpen(true)
//             setConcept('')
//         } catch (error) {
//             toast.error(error.message || 'Failed to explain concept')
//         } finally {
//             setLoadingAction(null)
//         }
//     }

//     const isAnyLoading = Boolean(loadingAction)

//     return (
//         <>
//             <section
//                 aria-label="AI study actions"
//                 className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs"
//             >
//                 {/* Top Header */}
//                 <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-r from-[#f8f6ff] via-white to-[#f2fbf7] px-5 py-5 sm:px-7">
//                     <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                         <div className="flex items-center gap-3.5">
//                             <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-indigo-600 text-white shadow-sm shadow-violet-500/20">
//                                 <Sparkles className="h-5 w-5" strokeWidth={2.1} />
//                             </div>
//                             <div>
//                                 <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
//                                     AI Assistant
//                                 </h3>
//                                 <p className="text-xs sm:text-sm text-slate-500">
//                                     Generate instant summaries or break down tricky concepts from this document.
//                                 </p>
//                             </div>
//                         </div>

//                         <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-200/80 bg-white px-3 py-1 text-xs font-semibold text-violet-700 shadow-2xs">
//                             <Wand2 className="h-3.5 w-3.5" />
//                             <span>Smart Study Tools</span>
//                         </span>
//                     </div>
//                 </div>

//                 {/* Action Cards Grid */}
//                 <div className="grid grid-cols-1 gap-5 p-5 sm:p-7 lg:grid-cols-2">
//                     {/* Generate Summary Card */}
//                     <div className="flex flex-col justify-between rounded-2xl border border-violet-200/70 bg-gradient-to-br from-[#faf8ff] to-white p-5 sm:p-6 transition hover:border-violet-300/90 hover:shadow-xs">
//                         <div className="space-y-3.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-3">
//                                     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
//                                         <BookOpen className="h-5 w-5" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-base font-bold text-slate-900">
//                                             Generate Summary
//                                         </h4>
//                                         <p className="text-xs text-slate-500">Quick document overview</p>
//                                     </div>
//                                 </div>
//                                 <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
//                                     <FileText className="h-3 w-3" />
//                                     <span>Overview</span>
//                                 </span>
//                             </div>

//                             <p className="text-sm leading-relaxed text-slate-600">
//                                 Get a concise, structured summary of the main points and ideas covered in your document.
//                             </p>
//                         </div>

//                         <button
//                             type="button"
//                             onClick={handleGenerateSummary}
//                             disabled={isAnyLoading}
//                             className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {loadingAction === 'summary' ? (
//                                 <>
//                                     <Loader2 className="h-4 w-4 animate-spin" />
//                                     <span>Summarizing...</span>
//                                 </>
//                             ) : (
//                                 <>
//                                     <span>Summarize Document</span>
//                                     <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
//                                 </>
//                             )}
//                         </button>
//                     </div>

//                     {/* Explain Concept Card */}
//                     <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/75 bg-gradient-to-br from-[#f4fdf8] to-white p-5 sm:p-6 transition hover:border-emerald-300/90 hover:shadow-xs">
//                         <div className="space-y-3.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-3">
//                                     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
//                                         <Lightbulb className="h-5 w-5" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-base font-bold text-slate-900">
//                                             Explain Concept
//                                         </h4>
//                                         <p className="text-xs text-slate-500">Targeted topic breakdown</p>
//                                     </div>
//                                 </div>
//                                 <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
//                                     Deep Dive
//                                 </span>
//                             </div>

//                             <p className="text-sm leading-relaxed text-slate-600">
//                                 Enter a topic or term from this document to get a clear, easy-to-follow explanation.
//                             </p>

//                             {/* Quick suggestion chips */}
//                             <div className="flex flex-wrap gap-1.5 pt-0.5">
//                                 {SAMPLE_PROMPTS.map((sample) => (
//                                     <button
//                                         key={sample}
//                                         type="button"
//                                         disabled={isAnyLoading}
//                                         onClick={() => setConcept(sample)}
//                                         className="rounded-lg border border-emerald-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
//                                     >
//                                         {sample}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>

//                         <form onSubmit={handleExplainConcept} className="mt-4 space-y-3">
//                             <input
//                                 type="text"
//                                 value={concept}
//                                 onChange={(e) => setConcept(e.target.value)}
//                                 disabled={isAnyLoading}
//                                 placeholder="e.g. Gradient descent"
//                                 aria-label="Concept to explain"
//                                 className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
//                             />
//                             <button
//                                 type="submit"
//                                 disabled={isAnyLoading || !concept.trim()}
//                                 className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
//                             >
//                                 {loadingAction === 'explain' ? (
//                                     <>
//                                         <Loader2 className="h-4 w-4 animate-spin" />
//                                         <span>Explaining...</span>
//                                     </>
//                                 ) : (
//                                     <>
//                                         <span>Explain Concept</span>
//                                         <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
//                                     </>
//                                 )}
//                             </button>
//                         </form>
//                     </div>
//                 </div>
//             </section>

//             {/* Result Modal */}
//             <Modal
//                 isOpen={isModalOpen}
//                 onClose={() => setIsModalOpen(false)}
//                 title={modalTitle}
//             >
//                 <div className="max-h-[65vh] overflow-y-auto pr-1 text-sm leading-relaxed text-slate-700">
//                     <MarkdownRenderer content={modalContent} />
//                 </div>
//             </Modal>
//         </>
//     )
// }

// export default AiAction

import React, { useState, useMemo, useRef } from 'react'
import { useParams } from 'react-router-dom'
import {
    Sparkles,
    BookOpen,
    Lightbulb,
    Loader2,
    FileText,
    ArrowRight,
    Wand2,
    Copy,
    Check,
    Download,
    Clock,
    Tag,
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
    const [modalType, setModalType] = useState('summary') // 'summary' | 'explain'
    const [modalConcept, setModalConcept] = useState('')
    const [modalContent, setModalContent] = useState('')
    const [modalTitle, setModalTitle] = useState('')
    const [concept, setConcept] = useState('')
    const [copied, setCopied] = useState(false)

    const contentRef = useRef(null)

    const stats = useMemo(() => {
        const text = (modalContent || '').trim()
        if (!text) return { words: 0, readMinutes: 0 }
        const words = text.split(/\s+/).length
        const readMinutes = Math.max(1, Math.ceil(words / 200))
        return { words, readMinutes }
    }, [modalContent])

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setCopied(false)
    }

    const handleGenerateSummary = async () => {
        setLoadingAction('summary')
        try {
            const res = await aiService.generateSummary(documentId)
            const summaryText = res?.summary || res?.data?.summary || ''
            if (!summaryText) {
                toast.error('No summary content was returned')
                return
            }
            setModalType('summary')
            setModalConcept('')
            setModalTitle('Document Summary')
            setModalContent(summaryText)
            setCopied(false)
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
            const res = await aiService.explainConcept(documentId, trimmedConcept)
            const explanationText = res?.explanation || res?.data?.explanation || ''
            if (!explanationText) {
                toast.error('No explanation content was returned')
                return
            }
            setModalType('explain')
            setModalConcept(trimmedConcept)
            setModalTitle(`Explanation: ${trimmedConcept}`)
            setModalContent(explanationText)
            setCopied(false)
            setIsModalOpen(true)
            setConcept('')
        } catch (error) {
            toast.error(error.message || 'Failed to explain concept')
        } finally {
            setLoadingAction(null)
        }
    }

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(modalContent)
            setCopied(true)
            toast.success('Copied to clipboard')
            setTimeout(() => setCopied(false), 2000)
        } catch {
            toast.error('Could not copy text')
        }
    }

    const handleDownloadPDF = () => {
        const renderedHtml = contentRef.current?.innerHTML || modalContent
        const printWindow = window.open('', '_blank', 'width=850,height=650')

        if (!printWindow) {
            toast.error('Please allow pop-ups to download the PDF')
            return
        }

        const isSummary = modalType === 'summary'
        const dateStr = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8" />
                    <title>${modalTitle || (isSummary ? 'Document Summary' : 'Concept Explanation')}</title>
                    <style>
                        * { box-sizing: border-box; }
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                            color: #1e293b;
                            line-height: 1.7;
                            padding: 40px 48px;
                            max-width: 800px;
                            margin: 0 auto;
                        }
                        .header {
                            border-bottom: 2px solid #e2e8f0;
                            padding-bottom: 16px;
                            margin-bottom: 24px;
                        }
                        .badge {
                            display: inline-block;
                            font-size: 11px;
                            font-weight: 700;
                            text-transform: uppercase;
                            letter-spacing: 0.05em;
                            color: ${isSummary ? '#6d28d9' : '#047857'};
                            background: ${isSummary ? '#f5f3ff' : '#ecfdf5'};
                            padding: 4px 10px;
                            border-radius: 999px;
                            margin-bottom: 8px;
                        }
                        h1.doc-title {
                            font-size: 24px;
                            margin: 0 0 6px 0;
                            color: #0f172a;
                        }
                        .meta {
                            font-size: 12px;
                            color: #64748b;
                        }
                        .content h1, .content h2, .content h3 {
                            color: #0f172a;
                            margin-top: 20px;
                            margin-bottom: 8px;
                        }
                        .content p { margin: 0 0 12px 0; }
                        .content ul, .content ol { padding-left: 22px; margin: 0 0 12px 0; }
                        .content li { margin-bottom: 6px; }
                        .content code {
                            background: #f1f5f9;
                            padding: 2px 5px;
                            border-radius: 4px;
                            font-size: 0.9em;
                        }
                        .content pre {
                            background: #f8fafc;
                            border: 1px solid #e2e8f0;
                            padding: 12px;
                            border-radius: 8px;
                            overflow-x: auto;
                        }
                        .content blockquote {
                            border-left: 3px solid ${isSummary ? '#a78bfa' : '#34d399'};
                            margin: 12px 0;
                            padding-left: 14px;
                            color: #475569;
                        }
                        @media print {
                            body { padding: 16px 24px; }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <span class="badge">${isSummary ? 'AI Summary' : 'Concept Explanation'}</span>
                        <h1 class="doc-title">${modalTitle}</h1>
                        <div class="meta">Generated on ${dateStr} • ${stats.words} words • ~${stats.readMinutes} min read</div>
                    </div>
                    <div class="content">${renderedHtml}</div>
                </body>
            </html>
        `)

        printWindow.document.close()
        printWindow.focus()

        setTimeout(() => {
            printWindow.print()
            printWindow.close()
        }, 300)
    }

    const isAnyLoading = Boolean(loadingAction)
    const isSummaryModal = modalType === 'summary'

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

            {/* Result Modal (Summary + Concept Explanation) */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={modalTitle}
            >
                <div className="flex flex-col gap-4">
                    {/* Context Strip + Copy & Download PDF Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                                    isSummaryModal
                                        ? 'bg-violet-100 text-violet-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                }`}
                            >
                                {isSummaryModal ? (
                                    <BookOpen className="h-3.5 w-3.5" />
                                ) : (
                                    <Lightbulb className="h-3.5 w-3.5" />
                                )}
                                {isSummaryModal ? 'AI Summary' : 'Concept Breakdown'}
                            </span>

                            {!isSummaryModal && modalConcept && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 font-medium text-emerald-800">
                                    <Tag className="h-3 w-3 text-emerald-600" />
                                    {modalConcept}
                                </span>
                            )}

                            <span className="inline-flex items-center gap-1 text-slate-500">
                                <Clock className="h-3.5 w-3.5" />
                                ~{stats.readMinutes} min read
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500">{stats.words} words</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                                        <span className="text-emerald-700">Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleDownloadPDF}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition ${
                                    isSummaryModal
                                        ? 'bg-violet-600 hover:bg-violet-700'
                                        : 'bg-emerald-600 hover:bg-emerald-700'
                                }`}
                            >
                                <Download className="h-3.5 w-3.5" />
                                <span>Download PDF</span>
                            </button>
                        </div>
                    </div>

                    {/* Concept Spotlight Banner (Explain Concept only) */}
                    {!isSummaryModal && modalConcept && (
                        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-teal-50/40 px-4 py-3">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                <Lightbulb className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                    Focused Topic
                                </p>
                                <p className="text-sm font-semibold text-slate-900">
                                    {modalConcept}
                                </p>
                                <p className="text-xs text-slate-600">
                                    Tailored breakdown grounded in your uploaded document.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Rendered Markdown Content */}
                    <div
                        ref={contentRef}
                        className={`rounded-2xl border bg-white px-5 py-4 text-sm leading-7 text-slate-700 shadow-2xs ${
                            isSummaryModal
                                ? 'border-slate-200/70'
                                : 'border-emerald-200/60'
                        }`}
                    >
                        <MarkdownRenderer content={modalContent} />
                    </div>

                    {/* Modal Footer */}
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <p className="text-xs text-slate-400">
                            {isSummaryModal
                                ? 'Generated from your document context.'
                                : `Explanation for "${modalConcept}" based on your document.`}
                        </p>
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                            Done
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default AiAction