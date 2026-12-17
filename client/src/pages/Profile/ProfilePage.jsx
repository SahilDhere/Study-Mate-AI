
import React, { useEffect, useState } from 'react'
import {
  Mail,
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Pencil,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import authService from '../../services/authService'
import Spinner from '../../Components/common/Spinner'

const ProfilePage = () => {
  const { user, updateUser } = useAuth()

  const [profile, setProfile] = useState({ username: '', email: '' })
  const [originalProfile, setOriginalProfile] = useState({
    username: '',
    email: '',
  })

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })

  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingPassword, setSavingPassword] = useState(false)

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      setLoadingProfile(true)

      try {
        const response = await authService.getProfile()
        const data = response?.data || response?.user || response || {}

        const nextProfile = {
          username: data.username || user?.username || '',
          email: data.email || user?.email || '',
        }

        setProfile(nextProfile)
        setOriginalProfile(nextProfile)
        updateUser(nextProfile)

      } catch (error) {
        toast.error(error.message || 'Failed to load profile')
      } finally {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [])

  // Handle profile input changes
  const handleProfileInput = (key, value) => {
    setProfile((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  // Update user profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault()

    if (!profile.username.trim() || !profile.email.trim()) {
      toast.error('Username and email are required')
      return
    }

    setSavingProfile(true)

    try {
      const response = await authService.updateProfile({
        username: profile.username.trim(),
        email: profile.email.trim(),
      })

      const updatedProfile =
        response?.data?.user ||
        response?.data ||
        response?.user ||
        response

      const nextProfile = {
        username: updatedProfile.username,
        email: updatedProfile.email,
      }

      setProfile(nextProfile)
      setOriginalProfile(nextProfile)

      updateUser(nextProfile)

      setIsEditingProfile(false)

      toast.success('Profile updated successfully')

    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  // Cancel profile editing
  const handleCancelEdit = () => {
    setProfile(originalProfile)
    setIsEditingProfile(false)
  }

  // Change password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New password and confirmation do not match')
      return
    }

    setSavingPassword(true)

    try {
      await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })

      toast.success('Password updated')

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

    } catch (error) {
      toast.error(error.message || 'Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  const handlePasswordInput = (key, value) => {
    setPasswords((prev) => ({ ...prev, [key]: value }))
  }

  const toggleVisibility = (key) => {
    setShowPasswords((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const passwordFields = [
    {
      key: 'currentPassword',
      label: 'Current password',
      placeholder: 'Current password',
      autoComplete: 'current-password',
    },
    {
      key: 'newPassword',
      label: 'New password',
      placeholder: 'New password',
      autoComplete: 'new-password',
    },
    {
      key: 'confirmPassword',
      label: 'Confirm new password',
      placeholder: 'Confirm new password',
      autoComplete: 'new-password',
    },
  ]

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">

        {/* Top Lavender Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-200/70 bg-gradient-to-r from-[#ede9fe] via-[#f3efff] to-[#e9e4ff] px-6 py-7 sm:px-8 sm:py-8 shadow-2xs">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-violet-300/35 blur-2xl"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute bottom-0 right-24 h-36 w-56 rounded-full bg-indigo-200/45 blur-xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Profile
              </h1>

              <p className="mt-1 text-sm text-slate-600">
                Manage your account details and password.
              </p>

              <div
                className="mt-3 h-1 w-12 rounded-full bg-[#7c3aed]"
                aria-hidden="true"
              />
            </div>

            {/* Decorative Avatar */}
            <div className="relative hidden sm:flex items-center justify-center pr-2">
              <Sparkles
                className="absolute -left-5 top-1 h-4 w-4 text-amber-400 fill-amber-300"
                aria-hidden="true"
              />

              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/80 bg-white/85 text-violet-600 shadow-sm backdrop-blur-xs">
                <User className="h-10 w-10 fill-violet-500/20" strokeWidth={2} />
              </div>
            </div>
          </div>
        </section>

        {/* Account Information Card */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-2xs space-y-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <User className="h-6 w-6 fill-emerald-600/20" strokeWidth={2.2} />
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Account Information
                </h2>

                <p className="text-xs sm:text-sm text-slate-500">
                  Your username and email.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">

              {!isEditingProfile ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Account Active</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1.5 text-xs font-semibold text-violet-700">
                  <Pencil className="h-3.5 w-3.5" />
                  Editing Profile
                </span>
              )}

            </div>
          </div>

          {loadingProfile ? (
            <div className="flex items-center justify-center py-8">
              <Spinner />
            </div>
          ) : (
            <form onSubmit={handleProfileSubmit} className="space-y-5">

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {/* Username */}
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/75 bg-slate-50/60 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <User className="h-5 w-5 fill-violet-600/20" strokeWidth={2.1} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="profile-username"
                      className="text-xs font-medium text-slate-500"
                    >
                      Username
                    </label>

                    <input
                      id="profile-username"
                      type="text"
                      value={profile.username}
                      onChange={(e) =>
                        handleProfileInput('username', e.target.value)
                      }
                      readOnly={!isEditingProfile}
                      className={`mt-0.5 w-full truncate border-0 bg-transparent p-0 text-base font-bold text-slate-900 outline-none ${
                        isEditingProfile
                          ? 'border-b border-violet-400 focus:border-violet-600'
                          : ''
                      }`}
                      placeholder="Enter username"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/75 bg-slate-50/60 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <Mail className="h-5 w-5" strokeWidth={2.1} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="profile-email"
                      className="text-xs font-medium text-slate-500"
                    >
                      Email
                    </label>

                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        handleProfileInput('email', e.target.value)
                      }
                      readOnly={!isEditingProfile}
                      className={`mt-0.5 w-full truncate border-0 bg-transparent p-0 text-base font-bold text-slate-900 outline-none ${
                        isEditingProfile
                          ? 'border-b border-violet-400 focus:border-violet-600'
                          : ''
                      }`}
                      placeholder="Enter email"
                    />
                  </div>
                </div>

              </div>

              {/* Save and Cancel Buttons */}
              {isEditingProfile && (
                <div className="flex flex-wrap justify-end gap-3">

                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <CheckCircle2 className="h-4 w-4" />

                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>

                </div>
              )}

            </form>
          )}
        </section>

        {/* Change Password Card */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-2xs space-y-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <Lock className="h-5 w-5" strokeWidth={2.2} />
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Change Password
                </h2>

                <p className="text-xs sm:text-sm text-slate-500">
                  Use a strong, unique password.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
              <span>Keep your account secure</span>
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">

            {/* Left Shield & Lock Emblem */}
            <div className="flex flex-col items-center justify-center py-2 lg:col-span-4">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-b from-indigo-50/90 to-white">

                <div
                  className="absolute inset-3 rounded-full border border-indigo-200/70 -rotate-12"
                  aria-hidden="true"
                />

                <div className="relative flex h-24 w-20 items-center justify-center rounded-b-3xl rounded-t-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-white shadow-md shadow-indigo-200">
                  <Lock className="h-9 w-9" strokeWidth={2.2} />
                </div>

              </div>
            </div>

            {/* Right Password Form */}
            <form
              className="space-y-4 lg:col-span-8"
              onSubmit={handlePasswordSubmit}
            >
              {passwordFields.map((field) => {
                const isVisible = showPasswords[field.key]

                return (
                  <div key={field.key} className="space-y-1.5">
                    <label htmlFor={field.key} className="sr-only">
                      {field.label}
                    </label>

                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>

                      <input
                        id={field.key}
                        type={isVisible ? 'text' : 'password'}
                        placeholder={field.placeholder}
                        aria-label={field.label}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-11 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                        value={passwords[field.key]}
                        onChange={(e) =>
                          handlePasswordInput(field.key, e.target.value)
                        }
                        autoComplete={field.autoComplete}
                      />

                      <button
                        type="button"
                        onClick={() => toggleVisibility(field.key)}
                        aria-label={
                          isVisible
                            ? `Hide ${field.label}`
                            : `Show ${field.label}`
                        }
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-700"
                      >
                        {isVisible ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      savingPassword ? 'animate-spin' : ''
                    }`}
                  />

                  <span>
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </span>

                  <span aria-hidden="true">→</span>
                </button>
              </div>

            </form>
          </div>
        </section>

      </div>
    </div>
  )
}

export default ProfilePage