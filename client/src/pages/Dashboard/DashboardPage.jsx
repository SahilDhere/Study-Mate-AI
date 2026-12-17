import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Spinner from '../../Components/common/Spinner';
import progressService from '../../services/progressService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FileText,
  BookOpen,
  ClipboardCheck,
  Clock,
  Search,
  TrendingUp,
  Calendar,
  Zap,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';
import FileTypeIcon, { resolveFileType } from '../../Components/documents/FileTypeIcon';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SEARCH_DEBOUNCE_MS = 300;

function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString();
}

function getUserDisplayName(user) {
  if (!user) return 'Learner';
  return user.name || user.fullName || user.username || user.email?.split('@')[0] || 'Learner';
}

function getUserFirstName(displayName) {
  return displayName.trim().split(/\s+/)[0] || 'Learner';
}

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const recentActivityRef = useRef(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearchInput, setDebouncedSearchInput] = useState('');
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState('all'); // 'all' | 'document' | 'quiz'
  const [showAllActivities, setShowAllActivities] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await progressService.getDashboard();
        setDashboardData(res?.data ?? res);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error(error?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Debounce raw input typing before committing to debounced state
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchInput(searchInput);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timerId);
  }, [searchInput]);

  const scrollToRecentActivity = () => {
    requestAnimationFrame(() => {
      recentActivityRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const queryToApply = (debouncedSearchInput || searchInput).trim();
    setAppliedSearchQuery(queryToApply);
    scrollToRecentActivity();
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedSearchInput('');
    setAppliedSearchQuery('');
  };

  const displayName = getUserDisplayName(user);
  const firstName = getUserFirstName(displayName);

  const allActivities = useMemo(() => {
    if (!dashboardData?.recentActivities) return [];

    const docs = (dashboardData.recentActivities.documents || []).map((doc) => ({
      id: doc._id,
      type: 'document',
      fileType: resolveFileType(doc),
      title: doc.title || 'Untitled Document',
      subtitle: 'Document activity',
      timestamp: doc.lastAccessed || doc.updatedAt || doc.createdAt,
      link: `/documents/${doc._id}`,
    }));

    const quizzes = (dashboardData.recentActivities.quizzes || []).map((quiz) => {
      const rawScore =
        typeof quiz.scorePercentage === 'number'
          ? quiz.scorePercentage
          : typeof quiz.lastScore === 'number'
          ? quiz.lastScore
          : typeof quiz.score === 'number' && typeof quiz.totalQuestions === 'number' && quiz.totalQuestions > 0
          ? Math.round((quiz.score / quiz.totalQuestions) * 100)
          : null;

      return {
        id: quiz._id,
        type: 'quiz',
        title: quiz.title || 'Untitled Quiz',
        subtitle: rawScore !== null ? `Score: ${rawScore}%` : 'Quiz attempt',
        scorePercentage: rawScore,
        timestamp: quiz.lastAttempt || quiz.updatedAt || quiz.createdAt,
        link: `/quizzes/${quiz._id}`,
      };
    });

    return [...docs, ...quizzes]
      .filter((item) => item.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [dashboardData]);

  const filteredActivities = useMemo(() => {
    const q = appliedSearchQuery.trim().toLowerCase();
    return allActivities.filter((item) => {
      const matchesType = activityFilter === 'all' || item.type === activityFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [allActivities, appliedSearchQuery, activityFilter]);

  const visibleActivities = showAllActivities
    ? filteredActivities
    : filteredActivities.slice(0, 5);

  const metrics = useMemo(() => {
    const overview = dashboardData?.overview || {};
    const totalDocuments = Number(overview.totalDocuments ?? 0);
    const totalFlashcards = Number(overview.totalFlashcards ?? 0);
    const totalQuizzes = Number(overview.totalQuizzes ?? 0);

    const quizItems = dashboardData?.recentActivities?.quizzes || [];
    const scoredQuizzes = quizItems
      .map((quiz) => {
        if (typeof quiz.scorePercentage === 'number') return quiz.scorePercentage;
        if (typeof quiz.lastScore === 'number') return quiz.lastScore;
        if (
          typeof quiz.score === 'number' &&
          typeof quiz.totalQuestions === 'number' &&
          quiz.totalQuestions > 0
        ) {
          return Math.round((quiz.score / quiz.totalQuestions) * 100);
        }
        return null;
      })
      .filter((val) => val !== null);

    const averageScore =
      typeof overview.averageScore === 'number'
        ? Math.round(overview.averageScore)
        : scoredQuizzes.length > 0
        ? Math.round(scoredQuizzes.reduce((sum, n) => sum + n, 0) / scoredQuizzes.length)
        : null;

    const totalItems = totalDocuments + totalFlashcards + totalQuizzes;
    const completionRatio =
      typeof overview.overallProgress === 'number'
        ? Math.min(100, Math.max(0, Math.round(overview.overallProgress)))
        : totalItems > 0 && scoredQuizzes.length > 0
        ? averageScore
        : null;

    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const mondayStart = new Date(now);
    mondayStart.setHours(0, 0, 0, 0);
    mondayStart.setDate(now.getDate() - diffToMonday);

    const sundayEnd = new Date(mondayStart);
    sundayEnd.setDate(mondayStart.getDate() + 7);

    const dailyCounts = [0, 0, 0, 0, 0, 0, 0];
    allActivities.forEach((item) => {
      const d = new Date(item.timestamp);
      if (d >= mondayStart && d < sundayEnd) {
        const jsDay = d.getDay();
        const monIndex = jsDay === 0 ? 6 : jsDay - 1;
        dailyCounts[monIndex] += 1;
      }
    });

    const maxDailyCount = Math.max(...dailyCounts, 1);

    return {
      totalDocuments,
      totalFlashcards,
      totalQuizzes,
      averageScore,
      completionRatio,
      dailyCounts,
      maxDailyCount,
      weeklyTotalActions: dailyCounts.reduce((a, b) => a + b, 0),
    };
  }, [dashboardData, allActivities]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!dashboardData || !dashboardData.overview) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <div>
          <p className="text-base font-semibold text-slate-900">No dashboard data available.</p>
          <p className="mt-1 text-sm text-slate-500">
            Upload a document or complete a quiz to start tracking your progress.
          </p>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      label: 'Documents Uploaded',
      value: metrics.totalDocuments,
      meta: `${allActivities.filter((a) => a.type === 'document').length} recent`,
      icon: FileText,
      cardBg: 'from-violet-100/80 via-purple-50 to-white border-violet-200/70',
      iconBg: 'bg-violet-600 text-white shadow-violet-200',
      accentText: 'text-violet-700',
      onClick: () => navigate('/documents'),
    },
    {
      label: 'Flashcards Created',
      value: metrics.totalFlashcards,
      meta: 'Study deck total',
      icon: BookOpen,
      cardBg: 'from-emerald-100/70 via-teal-50 to-white border-emerald-200/70',
      iconBg: 'bg-emerald-500 text-white shadow-emerald-200',
      accentText: 'text-emerald-700',
      onClick: () => navigate('/flashcards'),
    },
    {
      label: 'Quizzes Taken',
      value: metrics.totalQuizzes,
      meta:
        metrics.averageScore !== null
          ? `Avg score: ${metrics.averageScore}%`
          : 'Score data pending',
      icon: ClipboardCheck,
      cardBg: 'from-amber-100/75 via-orange-50 to-white border-amber-200/70',
      iconBg: 'bg-amber-500 text-white shadow-amber-200',
      accentText: 'text-amber-700',
      onClick: () => {
        setActivityFilter((prev) => (prev === 'quiz' ? 'all' : 'quiz'));
        scrollToRecentActivity();
      },
    },
    {
      label: 'Recent Actions',
      value: allActivities.length,
      meta: `${metrics.weeklyTotalActions} this week`,
      icon: Clock,
      cardBg: 'from-sky-100/80 via-blue-50 to-white border-sky-200/70',
      iconBg: 'bg-blue-600 text-white shadow-blue-200',
      accentText: 'text-blue-700',
      onClick: () => {
        setActivityFilter('all');
        scrollToRecentActivity();
      },
    },
  ];

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringPercent = metrics.completionRatio ?? 0;
  const ringDashOffset =
    metrics.completionRatio !== null
      ? ringCircumference - (ringPercent / 100) * ringCircumference
      : ringCircumference;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-indigo-50/30 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
        {/* Top Header: Top-Left Dashboard Title + Search Bar with Search Button */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </span>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full items-center gap-2 sm:max-w-lg"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search recent documents or quizzes..."
                aria-label="Search recent documents or quizzes"
                className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-violet-700 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
          </form>
        </header>

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-violet-200/60 bg-gradient-to-r from-white via-purple-50/70 to-indigo-100/70 p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Welcome back, {firstName}! <span aria-hidden="true">👋</span>
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Track your documents, flashcards, and quiz activity in one place.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-violet-200/80 bg-white/90 px-3.5 py-2 text-xs font-medium text-violet-800 shadow-xs">
              <Sparkles className="h-4 w-4 text-violet-600" />
              <span>
                {metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes} total study items
              </span>
            </div>
          </div>
        </section>

        {/* KPI Cards Row */}
        <section aria-label="Overview statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className={`group flex items-center justify-between rounded-2xl border bg-gradient-to-br p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${card.cardBg}`}
              >
                <div>
                  <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{card.value}</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-700">{card.label}</p>
                  <p className={`mt-2 text-xs font-semibold ${card.accentText}`}>{card.meta}</p>
                </div>
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-md transition-transform group-hover:scale-105 ${card.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </button>
            );
          })}
        </section>

        {/* Analytics Middle Row: Progress Summary + Weekly Activity */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-violet-600" />
                <h2 className="text-base font-semibold text-slate-900">Your Learning Progress</h2>
              </div>
              <Link
                to="/flashcards"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
              >
                <span>Open Flashcards</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="flex flex-col items-center justify-center sm:col-span-5">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="9"
                    />
                    {metrics.completionRatio !== null && (
                      <circle
                        cx="50"
                        cy="50"
                        r={ringRadius}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringDashOffset}
                      />
                    )}
                  </svg>
                  <span className="absolute text-xl font-bold text-slate-900">
                    {metrics.completionRatio !== null ? `${metrics.completionRatio}%` : '—'}
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {metrics.completionRatio !== null ? 'Measured Score / Progress' : 'No score recorded yet'}
                </p>
              </div>

              <div className="space-y-3 sm:col-span-7">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-600">Documents</span>
                    <span className="font-semibold text-slate-900">{metrics.totalDocuments}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all duration-300"
                      style={{
                        width: `${
                          metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes > 0
                            ? Math.round(
                                (metrics.totalDocuments /
                                  (metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes)) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-600">Flashcards</span>
                    <span className="font-semibold text-slate-900">{metrics.totalFlashcards}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${
                          metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes > 0
                            ? Math.round(
                                (metrics.totalFlashcards /
                                  (metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes)) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-600">Quizzes</span>
                    <span className="font-semibold text-slate-900">{metrics.totalQuizzes}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{
                        width: `${
                          metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes > 0
                            ? Math.round(
                                (metrics.totalQuizzes /
                                  (metrics.totalDocuments + metrics.totalFlashcards + metrics.totalQuizzes)) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-violet-600" />
                <h2 className="text-base font-semibold text-slate-900">Weekly Activity</h2>
              </div>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {metrics.weeklyTotalActions} {metrics.weeklyTotalActions === 1 ? 'event' : 'events'}
              </span>
            </div>

            <div className="mt-6 flex h-44 items-end justify-between gap-2 px-1">
              {DAY_LABELS.map((day, index) => {
                const count = metrics.dailyCounts[index];
                const heightPercent = count > 0 ? Math.max(18, Math.round((count / metrics.maxDailyCount) * 100)) : 6;

                return (
                  <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-[11px] font-semibold text-slate-700">
                      {count > 0 ? count : ''}
                    </span>
                    <div className="flex h-28 w-full max-w-[34px] items-end rounded-xl bg-slate-100/80 p-0.5">
                      <div
                        title={`${day}: ${count} recorded ${count === 1 ? 'activity' : 'activities'}`}
                        className={`w-full rounded-lg transition-all duration-300 ${
                          count > 0
                            ? 'bg-gradient-to-t from-violet-600 to-purple-400 shadow-xs'
                            : 'bg-slate-200'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">{day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Row: Recent Activity + Quick Actions */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recent Activity */}
          <div
            ref={recentActivityRef}
            className="scroll-mt-20 rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
                {appliedSearchQuery && (
                  <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700">
                    &ldquo;{appliedSearchQuery}&rdquo;
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                  {['all', 'document', 'quiz'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setActivityFilter(tab);
                        scrollToRecentActivity();
                      }}
                      className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                        activityFilter === tab
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab === 'all' ? 'All' : `${tab}s`}
                    </button>
                  ))}
                </div>

                {filteredActivities.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllActivities((prev) => !prev)}
                    className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                  >
                    {showAllActivities ? 'Show less' : `View all (${filteredActivities.length})`}
                  </button>
                )}
              </div>
            </div>

            {visibleActivities.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                {appliedSearchQuery || activityFilter !== 'all'
                  ? 'No matching recent activity found.'
                  : 'No recent activity yet. Engage with documents or quizzes to see them here.'}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visibleActivities.map((activity) => {
                  const isDoc = activity.type === 'document';
                  return (
                    <li key={`${activity.type}-${activity.id}`} className="transition hover:bg-slate-50/80">
                      <Link
                        to={activity.link}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {isDoc ? (
                            <FileTypeIcon type={activity.fileType} size="md" />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                              <ClipboardCheck className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                              {activity.title}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span>{activity.subtitle}</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {formatRelativeTime(activity.timestamp)}
                              </span>
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-violet-600" />
              <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to="/documents"
                className="flex flex-col justify-between rounded-xl border border-violet-200/70 bg-violet-50/70 p-4 transition hover:border-violet-300 hover:bg-violet-100/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-slate-900">Browse Documents</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-violet-700">
                    Open library <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </Link>

              <Link
                to="/flashcards"
                className="flex flex-col justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-4 transition hover:border-emerald-300 hover:bg-emerald-100/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-slate-900">Study Flashcards</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    Review cards <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </Link>

              <Link
                to="/profile"
                className="flex flex-col justify-between rounded-xl border border-amber-200/70 bg-amber-50/70 p-4 transition hover:border-amber-300 hover:bg-amber-100/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-white">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-slate-900">Your Profile</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                    Account details <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => {
                  handleClearSearch();
                  setActivityFilter('quiz');
                  scrollToRecentActivity();
                }}
                className="flex flex-col justify-between rounded-xl border border-sky-200/70 bg-sky-50/70 p-4 text-left transition hover:border-sky-300 hover:bg-sky-100/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-slate-900">Filter Quizzes</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                    Recent attempts <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;