import React from 'react'
import { Link } from 'react-router-dom'
import { Play, BarChart2, Trash2, Award, Clock } from 'lucide-react'
import moment from 'moment'

const QuizCard = ({ quiz, onDelete }) => {
    const hasAttempts = (quiz?.userAnswer?.length ?? 0) > 0
    const questionCount = quiz?.questions?.length ?? 0
    const createdLabel = quiz?.createdAt
        ? moment(quiz.createdAt).fromNow()
        : 'Recently created'
    const title =
        quiz?.title ||
        (quiz?.createdAt
            ? `Quiz - ${moment(quiz.createdAt).format('MMM D, YYYY')}`
            : 'Untitled quiz')
    const scoreLabel =
        typeof quiz?.score === 'number'
            ? `${quiz.score}%`
            : hasAttempts
            ? 'Completed'
            : 'Not taken yet'

    return (
        <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#faf8ff] via-white to-[#f4fdf8] p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md">
            <div className="space-y-4">
                {/* Top Badge & Delete Action */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                            <Award className="h-3.5 w-3.5" />
                            <span>{scoreLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>{createdLabel}</span>
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation()
                            onDelete?.(quiz)
                        }}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 text-slate-400 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
                        aria-label="Delete quiz"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>

                {/* Quiz Title */}
                <h3
                    className="line-clamp-2 text-base sm:text-lg font-bold text-slate-900 transition-colors group-hover:text-violet-700"
                    title={title}
                >
                    {title}
                </h3>

                {/* Stats Row */}
                <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2.5">
                        <p className="text-[11px] font-medium text-slate-500">Questions</p>
                        <p className="mt-0.5 text-base font-bold text-slate-900">
                            {questionCount}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2.5">
                        <p className="text-[11px] font-medium text-slate-500">Status</p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
                            <BarChart2 className="h-4 w-4 shrink-0 text-violet-600" />
                            <span className="truncate">
                                {hasAttempts ? 'Attempted' : 'Not attempted'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-400 truncate">
                    Updated {createdLabel}
                </span>

                {hasAttempts ? (
                    <Link
                        to={`/quizzes/${quiz._id}/results`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-2xs transition hover:bg-slate-800"
                    >
                        <BarChart2 className="h-4 w-4" />
                        <span>View Results</span>
                    </Link>
                ) : (
                    <Link
                        to={`/quizzes/${quiz._id}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#7c3aed] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-2xs transition hover:bg-[#6d28d9]"
                    >
                        <Play className="h-4 w-4" />
                        <span>Start Quiz</span>
                    </Link>
                )}
            </div>
        </article>
    )
}

export default QuizCard