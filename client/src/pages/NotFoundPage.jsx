import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Home,
  FileText,
  BookOpen,
  Compass,
  Sparkles,
} from 'lucide-react'

const NotFoundPage = () => {
  const navigate = useNavigate()

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f5fb] text-slate-900 flex items-center justify-center px-4 py-12">
      {/* Subtle background glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-violet-200/45 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-10 text-center shadow-sm">
        {/* Badge */}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50 px-3.5 py-1 text-xs font-semibold text-violet-700">
          <Sparkles className="h-3.5 w-3.5" />
          Learning AI
        </span>

        {/* 404 Visual */}
        <div className="mt-6 flex flex-col items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 shadow-2xs">
            <Compass className="h-8 w-8" strokeWidth={1.9} />
          </div>
          <p className="mt-4 text-6xl sm:text-7xl font-extrabold tracking-tight text-slate-900">
            4<span className="text-[#7c3aed]">0</span>4
          </p>
        </div>

        {/* Copy */}
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 mx-auto max-w-md text-sm text-slate-500 leading-relaxed">
          The page you are looking for doesn&apos;t exist, may have been moved, or the URL might be incorrect.
        </p>

        {/* Primary Actions */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back</span>
          </button>

          <Link
            to="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9]"
          >
            <Home className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="mt-8 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium text-slate-400 mb-3">
            Or jump straight to
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/documents"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Documents</span>
            </Link>
            <Link
              to="/flashcards"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Flashcards</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage