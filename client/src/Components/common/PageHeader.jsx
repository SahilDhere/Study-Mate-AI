
import React from 'react'

const PageHeader = ({ title, subtitle, children }) => {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="h-6 w-1 shrink-0 rounded-full bg-[#7c3aed]"
            aria-hidden="true"
          />
          <h1 className="truncate text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
        </div>
        {subtitle && (
          <p className="mt-1 pl-3.5 text-xs sm:text-sm leading-relaxed text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {children && (
        <div className="flex flex-wrap items-center gap-2.5 pl-3.5 sm:pl-0 shrink-0">
          {children}
        </div>
      )}
    </header>
  )
}

export default PageHeader