import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '../../services/authService.js'
import {
  BrainCircuit,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  BarChart3,
  Trophy,
  BookOpen,
  Lightbulb,
  GraduationCap,
} from 'lucide-react'
import toast from 'react-hot-toast'

const RegisterPage = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)
    setError('')

    try {
      await authService.register(username, email, password)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (error) {
      setError(error.message || 'Register failed, please try again.')
      toast.error(error.message || 'Failed to register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#f2fbf7] via-white to-[#eefaf4] flex items-center justify-center px-4 py-8 sm:py-12">
      {/* Background decorative mint blobs */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-emerald-200/45 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl"
        aria-hidden="true"
      />

      {/* Subtle corner dot grids */}
      <div
        className="pointer-events-none fixed left-6 top-6 hidden h-20 w-24 opacity-50 sm:block"
        style={{
          backgroundImage: 'radial-gradient(#10b981 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-6 right-6 hidden h-20 w-24 opacity-50 sm:block"
        style={{
          backgroundImage: 'radial-gradient(#10b981 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
        aria-hidden="true"
      />

      {/* Main Split Card */}
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-emerald-100/80 bg-white shadow-2xl shadow-emerald-950/10 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#dcfce7]/90 via-[#ecfdf5] to-[#d1fae5]/80 p-7 sm:p-9 lg:col-span-5">
          {/* Subtle inner glow */}
          <div
            className="pointer-events-none absolute -right-10 top-1/3 h-40 w-40 rounded-full bg-emerald-300/25 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm border border-emerald-100">
                <BrainCircuit className="h-6 w-6" strokeWidth={2.2} />
              </div>
              <div className="leading-tight">
                <p className="text-base font-bold text-slate-900">AI Learning</p>
                <p className="text-sm font-semibold text-emerald-600">Assistant</p>
              </div>
            </div>

            {/* Hero Copy */}
            <div className="space-y-2.5 pt-2">
              <h2 className="text-3xl sm:text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">
                Start Your
                <br />
                <span className="text-emerald-600">Learning</span> Journey
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 max-w-xs">
                Create an account and unlock a smarter way to learn with AI.
              </p>
            </div>

            {/* Stylized Icon Cluster Illustration */}
            <div className="relative flex items-center justify-center py-6">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-white/85 border border-emerald-100 shadow-md shadow-emerald-900/5">
                <GraduationCap className="h-14 w-14 text-emerald-600" strokeWidth={1.6} />

                <div className="absolute -left-6 -top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 border border-sky-100 text-sky-600 shadow-sm -rotate-12">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div className="absolute -right-6 -top-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 border border-amber-100 text-amber-500 shadow-sm rotate-12">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div className="absolute -bottom-3 -right-5 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <BrainCircuit className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 3 Feature Highlights */}
          <div className="relative z-10 mt-4 grid grid-cols-3 divide-x divide-emerald-200/80 pt-4 text-center">
            <div className="flex flex-col items-center gap-1.5 px-2">
              <Zap className="h-4 w-4 text-emerald-600" />
              <span className="text-[11px] font-semibold leading-tight text-slate-700">
                Learn
                <br />
                Smarter
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5 px-2">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <span className="text-[11px] font-semibold leading-tight text-slate-700">
                Track
                <br />
                Progress
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5 px-2">
              <Trophy className="h-4 w-4 text-emerald-600" />
              <span className="text-[11px] font-semibold leading-tight text-slate-700">
                Achieve
                <br />
                More
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
          <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto space-y-5">
            {/* Pill Badge + Heading */}
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                AI Learning Assistant
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Create Your Account
              </h1>
              <p className="text-sm text-slate-500">
                Join and start your learning journey.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 pt-1">
              {/* Username */}
              <div className="space-y-1.5">
                <label
                  htmlFor="register-username"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-800"
                >
                  <User
                    className={`h-4 w-4 transition-colors ${
                      focusedField === 'username' ? 'text-emerald-600' : 'text-slate-500'
                    }`}
                  />
                  <span>Username</span>
                </label>
                <input
                  id="register-username"
                  type="text"
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                    focusedField === 'username' ? 'border-emerald-500/70' : 'border-slate-200'
                  }`}
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="username"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="register-email"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-800"
                >
                  <Mail
                    className={`h-4 w-4 transition-colors ${
                      focusedField === 'email' ? 'text-emerald-600' : 'text-slate-500'
                    }`}
                  />
                  <span>Email Address</span>
                </label>
                <input
                  id="register-email"
                  type="email"
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                    focusedField === 'email' ? 'border-emerald-500/70' : 'border-slate-200'
                  }`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="register-password"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-800"
                >
                  <Lock
                    className={`h-4 w-4 transition-colors ${
                      focusedField === 'password' ? 'text-emerald-600' : 'text-slate-500'
                    }`}
                  />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`w-full rounded-xl border bg-white pl-4 pr-11 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                      focusedField === 'password' ? 'border-emerald-500/70' : 'border-slate-200'
                    }`}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Create Account
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.4} />
                </span>
              )}
            </button>

            {/* Footer Divider & Sign In Link */}
            <div className="flex items-center gap-3 pt-1">
              <div className="h-px flex-1 bg-slate-200" />
              <p className="text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-emerald-600 hover:text-emerald-500"
                >
                  Sign In
                </Link>
              </p>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Legal Notice */}
            <p className="text-center text-xs text-slate-500">
              By continuing you agree to our{' '}
              <span className="font-medium text-emerald-600">Terms of Service</span> and{' '}
              <span className="font-medium text-emerald-600">Privacy Policy</span>.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage