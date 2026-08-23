import { useState } from 'react'
import { IconLock, IconX } from '@tabler/icons-react'
import { changePassword } from '../api/authApi.js'

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.')
      return
    }
    if (newPassword.length < 8) {
      setError('New password must be 8 chars long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(onClose, 1600)
    } catch (err) {
      setError(err?.message || 'Failed to change password. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass =
    'w-full rounded-lg border border-surface-variant bg-surface-low px-3.5 py-2 text-sm text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-50/75 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-sm rounded-2xl border border-surface-variant bg-surface-lowest p-6 shadow-level-3 dark:border-white/10 dark:bg-surface">
        <div className="flex items-start justify-between pb-4">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-container/30 text-primary">
              <IconLock size={18} />
            </span>
            <div>
              <h2 id="change-password-title" className="font-display text-lg font-bold text-primary">
                Change Password
              </h2>
              <p className="text-xs text-on-surface-variant">Keep your account secure.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close change password modal"
            className="inline-flex size-8 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-high hover:text-on-surface cursor-pointer"
          >
            <IconX size={18} />
          </button>
        </div>

        {success ? (
          <p className="rounded-lg bg-secondary-container/40 px-4 py-3 text-sm font-semibold text-on-secondary-container">
            Password changed successfully!
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-current" className="text-xs font-semibold text-on-surface">
                Current Password
              </label>
              <input
                id="cp-current"
                type="password"
                autoComplete="current-password"
                className={fieldClass}
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-new" className="text-xs font-semibold text-on-surface">
                New Password
              </label>
              <input
                id="cp-new"
                type="password"
                autoComplete="new-password"
                className={fieldClass}
                placeholder="Pass 8 chars long"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cp-confirm" className="text-xs font-semibold text-on-surface">
                Confirm New Password
              </label>
              <input
                id="cp-confirm"
                type="password"
                autoComplete="new-password"
                className={fieldClass}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-[11px] font-medium text-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-level-1 transition-all hover:bg-primary-container active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
