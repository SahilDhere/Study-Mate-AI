import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
    LayoutDashboard,
    FileText,
    User,
    LogOut,
    BrainCircuit,
    BookOpen,
    HelpCircle,
    Compass,
    X,
    Mic,
} from 'lucide-react'

const Sidebar = ({ isSidebarOpen, toggleSidebar }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const mainMenuLinks = [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/documents', label: 'Documents', icon: FileText },
        { to: '/flashcards', label: 'Flashcards', icon: BookOpen },
        { to: '/interview', label: 'Mock Interview', icon: Mic },
        { to: '/profile', label: 'Profile', icon: User },
    ];

    const generalLinks = [
        { to: '/faq', label: 'FAQ', icon: HelpCircle },
        { to: '/study-guide', label: 'Study Guide', icon: Compass },
    ];

    const renderNavLink = (link) => (
        <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                    isActive
                        ? 'bg-[#7c3aed] text-white shadow-md shadow-violet-950/60'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
                }`
            }
            onClick={toggleSidebar}
        >
            {({ isActive }) => (
                <>
                    <link.icon
                        className={`h-[17px] w-[17px] shrink-0 ${
                            isActive ? 'text-white' : 'text-zinc-400'
                        }`}
                        strokeWidth={1.9}
                    />
                    <span className="truncate">{link.label}</span>
                </>
            )}
        </NavLink>
    );

    return (
        <>
            {/* Mobile overlay */}
            <div
                className={`fixed inset-0 bg-black/50 backdrop-blur-[1px] z-40 md:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={toggleSidebar}
                aria-hidden="true"
            />

            {/* Sidebar panel */}
            <aside
                className={`fixed z-50 inset-y-0 left-0 w-48 bg-[#111114] text-zinc-300 border-r border-white/[0.06] shadow-2xl transform transition-transform duration-300 md:translate-x-0 overflow-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Background pattern */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-35"
                    style={{
                        backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.22) 1.5px, transparent 1.5px)',
                        backgroundSize: '14px 14px',
                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
                    }}
                    aria-hidden="true"
                />

                <div className="relative z-10 flex h-full flex-col">
                    {/* Brand Header */}
                    <div className="flex items-center justify-between px-4 pt-6 pb-4">
                        <NavLink
                            to="/dashboard"
                            onClick={toggleSidebar}
                            className="flex items-center gap-2.5 min-w-0 rounded-xl transition-opacity hover:opacity-85"
                        >
                            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-400">
                                <BrainCircuit className="h-4 w-4" strokeWidth={2.1} />
                            </div>
                            <div className="leading-tight min-w-0">
                                <p className="truncate text-sm font-semibold tracking-tight text-white">StudyMate AI</p>
                                <p className="truncate text-[10px] text-zinc-400">Study Assistant</p>
                            </div>
                        </NavLink>

                        <button
                            onClick={toggleSidebar}
                            className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                            aria-label="Close sidebar"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="px-3 py-2 flex-1 overflow-y-auto space-y-5">
                        <div>
                            <p className="px-2.5 mb-2 text-xs font-medium text-zinc-500 tracking-wide">
                                Main Menu
                            </p>
                            <div className="space-y-1">
                                {mainMenuLinks.map(renderNavLink)}
                            </div>
                        </div>

                        <div>
                            <p className="px-2.5 mb-2 text-xs font-medium text-zinc-500 tracking-wide">
                                General
                            </p>
                            <div className="space-y-1">
                                {generalLinks.map(renderNavLink)}
                            </div>
                        </div>
                    </nav>

                    {/* Footer Logout */}
                    <div className="mt-auto px-3 pb-5 pt-2">
                        <button
                            onClick={handleLogout}
                            className="w-full inline-flex items-center gap-2.5 cursor-pointer rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] px-3 py-2.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                        >
                            <LogOut className="h-[17px] w-[17px] shrink-0 text-zinc-400" strokeWidth={1.9} />
                            <span className="truncate">Log Out</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;