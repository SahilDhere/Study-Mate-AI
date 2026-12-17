import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Compass,
  Upload,
  Sparkles,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
  CheckCircle2,
  Circle,
  ArrowRight,
  Clock,
  Lightbulb,
  Target,
  FileText,
  HelpCircle,
} from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload Your Materials',
    description:
      'Add PDF, DOCX, PPTX, TXT, or MD files (up to 10 MB each) to your document library so everything stays organized in one place.',
    icon: Upload,
    color: 'bg-violet-100 text-violet-700',
    action: { label: 'Open Documents', to: '/documents' },
  },
  {
    step: '02',
    title: 'Generate Flashcard Sets',
    description:
      'Turn any uploaded document into an interactive flashcard deck to break down key definitions, concepts, and takeaways.',
    icon: BookOpen,
    color: 'bg-emerald-100 text-emerald-700',
    action: { label: 'Go to Flashcards', to: '/flashcards' },
  },
  {
    step: '03',
    title: 'Review & Star Tricky Cards',
    description:
      'Flip through your deck, track how many cards you have reviewed, and star the challenging ones to revisit before exams.',
    icon: Target,
    color: 'bg-amber-100 text-amber-700',
    action: { label: 'Browse Sets', to: '/flashcards' },
  },
  {
    step: '04',
    title: 'Test & Track Your Progress',
    description:
      'Monitor your quiz attempts, weekly activity chart, and overall learning progress directly from your dashboard.',
    icon: TrendingUp,
    color: 'bg-sky-100 text-sky-700',
    action: { label: 'View Dashboard', to: '/dashboard' },
  },
]

const STUDY_TIPS = [
  {
    title: 'Use Active Recall',
    description:
      'Try answering each flashcard out loud or in your head before flipping it. Struggling briefly to remember strengthens retention.',
    icon: Lightbulb,
    badge: 'Memory',
  },
  {
    title: 'Keep Sessions Short',
    description:
      'Study in focused 25–30 minute blocks with a 5-minute break. Short, consistent reviews beat long cramming sessions.',
    icon: Clock,
    badge: 'Focus',
  },
  {
    title: 'Prioritize Starred Cards',
    description:
      'Spend extra time on the cards you starred rather than re-reading material you already know well.',
    icon: Target,
    badge: 'Strategy',
  },
]

const CHECKLIST_ITEMS = [
  { id: 'upload', label: 'Upload at least one study document' },
  { id: 'generate', label: 'Create a flashcard set from your document' },
  { id: 'review', label: 'Review cards and star the tricky ones' },
  { id: 'quiz', label: 'Check your quiz scores and weekly activity' },
]

const StudyGuidePage = () => {
  const [checkedIds, setCheckedIds] = useState(() => new Set(['upload']))

  const toggleCheck = (id) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const completedCount = checkedIds.size
  const totalCount = CHECKLIST_ITEMS.length
  const progressPercent = Math.round((completedCount / totalCount) * 100)

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-200/75 bg-gradient-to-r from-white via-[#f5f2ff] to-[#ebe5ff] p-6 sm:p-8 shadow-2xs">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-violet-300/30 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-violet-700 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5" />
                Learning Roadmap
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Study Guide
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Follow a simple four-step workflow to turn your documents into mastered concepts with flashcards, quizzes, and progress tracking.
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7c3aed] text-white shadow-md shadow-violet-500/20">
              <Compass className="h-7 w-7" strokeWidth={2} />
            </div>
          </div>
        </section>

        {/* 4-Step Workflow Grid */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">How to Study Effectively</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs transition hover:border-violet-200 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-bold tracking-wider text-slate-300">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-1">
                    <Link
                      to={item.action.to}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
                    >
                      <span>{item.action.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Middle Row: Study Tips + Interactive Session Checklist */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Study Tips */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">Best Practices</h2>
            <div className="space-y-3">
              {STUDY_TIPS.map((tip) => {
                const Icon = tip.icon
                return (
                  <div
                    key={tip.title}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          {tip.title}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          {tip.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {tip.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Session Checklist */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Quick Start Checklist</h2>
                  <p className="text-xs text-slate-500">Track your study routine</p>
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                  {completedCount}/{totalCount}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#7c3aed] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <ul className="space-y-2.5">
                {CHECKLIST_ITEMS.map((item) => {
                  const isDone = checkedIds.has(item.id)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                            : 'border-slate-200/80 bg-slate-50/60 text-slate-700 hover:border-violet-200'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 shrink-0 text-slate-400" />
                        )}
                        <span className={isDone ? 'line-through opacity-80' : 'font-medium'}>
                          {item.label}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom Quick Links */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Start your next session</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Jump straight to your library, flashcards, or help center.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/documents"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Documents</span>
              </Link>
              <Link
                to="/flashcards"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Flashcards</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>FAQ</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default StudyGuidePage