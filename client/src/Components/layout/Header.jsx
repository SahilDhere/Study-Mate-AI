
import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Menu,
  GraduationCap,
  Sparkles,
  ChevronDown,
} from 'lucide-react'

const Header = ({ toggleSidebar }) => {
  const { user } = useAuth()

  const displayName =
    user?.username ||
    user?.name ||
    user?.fullName ||
    user?.email?.split('@')[0] ||
    'Learner'
  const initial = displayName?.trim()?.charAt(0)?.toUpperCase() || 'U'
  const secondaryText = user?.email || 'Active Study Session'

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-2xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + StudyMate Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/80 text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 md:hidden"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>

          <Link
            to="/dashboard"
            className="group flex items-center gap-2.5 rounded-xl py-1 transition"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-indigo-600 text-white shadow-sm shadow-violet-500/25 transition-transform group-hover:scale-105">
              <GraduationCap className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Study<span className="text-[#7c3aed]">Mate AI</span>
              </span>
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                <Sparkles className="h-3 w-3" />
                AI Workspace
              </span>
            </div>
          </Link>
        </div>

        {/* Right: User Profile Pill */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <Link
            to="/profile"
            className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 py-1.5 pl-1.5 pr-2.5 sm:pr-3.5 transition hover:border-violet-200 hover:bg-violet-50/60"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white shadow-2xs">
              {initial}
            </div>
            <div className="hidden sm:flex flex-col leading-tight text-left">
              <span className="max-w-[130px] truncate text-sm font-semibold text-slate-900">
                {displayName}
              </span>
              <span className="max-w-[150px] truncate text-[11px] text-slate-500">
                {secondaryText}
              </span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header