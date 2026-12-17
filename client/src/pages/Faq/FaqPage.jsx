import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  HelpCircle,
  Search,
  ChevronDown,
  FileText,
  BookOpen,
  ClipboardCheck,
  User,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react'

const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Topics' },
  { id: 'documents', label: 'Documents' },
  { id: 'flashcards', label: 'Flashcards & Quizzes' },
  { id: 'account', label: 'Account' },
]

const FAQ_ITEMS = [
  {
    id: 'doc-formats',
    category: 'documents',
    question: 'Which document formats and file sizes are supported?',
    answer:
      'You can upload PDF, DOCX, PPTX, TXT, and MD files up to 10 MB per file (up to 10 files at a time from the upload modal). Once uploaded, documents appear in your library and automatically refresh while processing completes.',
    link: { label: 'Go to Documents', to: '/documents' },
  },
  {
    id: 'doc-search',
    category: 'documents',
    question: 'How do search and file-type filters work in My Documents?',
    answer:
      'Use the search bar to match document titles, file names, descriptions, or extensions, and pair it with the type dropdown to narrow results down to PDF, DOCX, PPTX, TXT, or MD files.',
    link: { label: 'Browse Library', to: '/documents' },
  },
  {
    id: 'flashcard-create',
    category: 'flashcards',
    question: 'How do I generate flashcards from a document?',
    answer:
      'Open All Flashcard Sets and click Create Flashcards to pick a document, or jump into a specific document and generate flashcards directly from its study workspace. Once created, you can flip cards, star tricky ones, and navigate card by card.',
    link: { label: 'Open Flashcards', to: '/flashcards' },
  },
  {
    id: 'flashcard-progress',
    category: 'flashcards',
    question: 'How is my flashcard study progress tracked?',
    answer:
      'As you review cards in a set, your reviewed count, starred card count, and overall completion bar update so you can easily see what you have covered and pick up where you left off.',
    link: { label: 'View Flashcard Sets', to: '/flashcards' },
  },
  {
    id: 'quiz-activity',
    category: 'flashcards',
    question: 'Where can I see my recent quiz attempts and scores?',
    answer:
      'Head to the Dashboard to view your quiz count, score metrics, and weekly activity chart. In the Recent Activity panel, you can also filter between All, Documents, and Quizzes or search by title.',
    link: { label: 'Go to Dashboard', to: '/dashboard' },
  },
  {
    id: 'account-password',
    category: 'account',
    question: 'How do I check my account details or update my password?',
    answer:
      'Visit your Profile page to view your username and email address, and use the Change Password section to set a new password of at least 6 characters after entering your current password.',
    link: { label: 'Open Profile', to: '/profile' },
  },
]

const SEARCH_DEBOUNCE_MS = 500

const FaqPage = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [openIds, setOpenIds] = useState(() => new Set([FAQ_ITEMS[0].id]))

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredFaqs = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, debouncedQuery])

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setDebouncedQuery('')
  }

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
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
                Help &amp; Support
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Frequently Asked Questions
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Quick answers about uploading documents, creating flashcards, reviewing quizzes, and managing your account.
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7c3aed] text-white shadow-md shadow-violet-500/20">
              <HelpCircle className="h-7 w-7" strokeWidth={2} />
            </div>
          </div>

          {/* Search Input Inside Banner */}
          <div className="relative z-10 mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions or topics..."
              aria-label="Search frequently asked questions"
              className="w-full rounded-xl border border-slate-200/90 bg-white py-3 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 shadow-2xs transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear FAQ search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="FAQ categories"
        >
          {FAQ_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#7c3aed] text-white shadow-sm'
                    : 'border border-slate-200/80 bg-white text-slate-600 hover:border-violet-200 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-2xs space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">No matching questions found</h2>
            <p className="mx-auto max-w-md text-sm text-slate-500">
              Try another keyword or reset your topic filter to see all available answers.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClearSearch()
                setActiveCategory('all')
              }}
              className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((item) => {
              const isOpen = openIds.has(item.id)
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:border-violet-200/90"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-violet-100' : ''
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 pb-5 pt-3.5 sm:px-6 space-y-3">
                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                      {item.link && (
                        <Link
                          to={item.link.to}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
                        >
                          <span>{item.link.label}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Quick Workspace Shortcuts */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Ready to jump back in?</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Head directly to your study tools or update your account settings.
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
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <User className="h-3.5 w-3.5" />
                <span>Profile</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default FaqPage