import React from 'react'

const Tabs = ({ tabs = [], activeTab, setActiveTab, onTabChange }) => {
  const handleSelect = (key) => {
    setActiveTab(key)
    onTabChange?.(key)
  }

  return (
    <div className="w-full border-b border-slate-200/80 bg-white/60 backdrop-blur-xs">
      <nav
        role="tablist"
        aria-label="Workspace sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:gap-6"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key
          const Icon = tab.icon

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelect(tab.key)}
              className={`group relative inline-flex shrink-0 items-center gap-2 px-2.5 pb-3 pt-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 rounded-t-lg ${
                isActive
                  ? 'text-[#7c3aed]'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {Icon && (
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#7c3aed]'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
              )}

              <span>{tab.label}</span>

              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
                    isActive
                      ? 'bg-violet-100 text-[#7c3aed]'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/80'
                  }`}
                >
                  {tab.count}
                </span>
              )}

              {isActive && (
                <span
                  className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-indigo-500"
                  aria-hidden="true"
                />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default Tabs