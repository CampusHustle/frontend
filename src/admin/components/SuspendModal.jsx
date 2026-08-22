import { useState } from 'react'
import { IconClock, IconX, IconLoader2, IconAlertCircle } from '@tabler/icons-react'
import { useAdminTheme } from '../context/AdminThemeContext'

/**
 * SuspendModal Component
 * 
 * Implements duration selection (chips: 3, 7, 14, 30, or custom integer max 90),
 * mandatory reason textarea, and validation before confirming.
 */
export default function SuspendModal({
  user,
  isOpen,
  onClose,
  onConfirmSuspend,
  loading = false,
  linkedReportId = null,
}) {
  const { isDark } = useAdminTheme()
  const [durationDays, setDurationDays] = useState(7)
  const [customDays, setCustomDays] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  if (!isOpen || !user) return null

  const presetDurations = [3, 7, 14, 30]

  const handleSelectPreset = (days) => {
    setDurationDays(days)
    setCustomDays('')
    setError('')
  }

  const handleCustomChange = (e) => {
    const val = e.target.value
    setCustomDays(val)
    if (val) {
      const parsed = parseInt(val, 10)
      if (isNaN(parsed) || parsed < 1 || parsed > 90) {
        setError('Duration must be between 1 and 90 days.')
      } else {
        setDurationDays(parsed)
        setError('')
      }
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!reason.trim()) {
      setError('Suspension reason is required.')
      return
    }

    const finalDuration = customDays ? parseInt(customDays, 10) : durationDays
    if (!finalDuration || finalDuration < 1 || finalDuration > 90) {
      setError('Please provide a valid duration between 1 and 90 days.')
      return
    }

    onConfirmSuspend(user.id, {
      durationDays: finalDuration,
      reason: reason.trim(),
      linkedReportId,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg border rounded-2xl p-6 shadow-2xl space-y-5 transition-all ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border bg-amber-500/10 text-amber-500 border-amber-500/20">
              <IconClock className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Suspend User Account
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Temporarily restrict platform access
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
              isDark ? 'text-slate-400 hover:text-white bg-slate-800' : 'text-slate-500 hover:text-slate-900 bg-slate-100'
            }`}
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        {/* User Card */}
        <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
          isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <img src={user.profilePicUrl || user.avatar} alt={user.name} className="w-11 h-11 rounded-xl object-cover ring-1 ring-amber-500/30" />
          <div className="min-w-0">
            <h4 className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.name}</h4>
            <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{user.email}</p>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">
              {user.role} • {user.department || user.university}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Duration Chips */}
          <div>
            <label className={`font-bold block mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Suspension Duration (Days) *
            </label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {presetDurations.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handleSelectPreset(days)}
                  className={`py-2 px-3 rounded-xl font-bold border transition-all cursor-pointer ${
                    durationDays === days && !customDays
                      ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                      : isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>

            {/* Custom Days Input */}
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Or custom:</span>
              <input
                type="number"
                min="1"
                max="90"
                placeholder="1 - 90"
                value={customDays}
                onChange={handleCustomChange}
                className={`w-24 px-3 py-1.5 rounded-lg border text-xs outline-none transition-all ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-amber-500'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500 focus:bg-white'
                }`}
              />
              <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>days (max 90)</span>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className={`font-bold block mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Suspension Reason & Notes *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Detail reasons for audit trail (e.g. repeated no-show reports, conduct violation)..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                setError('')
              }}
              className={`w-full p-3 rounded-xl border text-xs outline-none transition-all ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-amber-500'
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500 focus:bg-white'
              }`}
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <IconAlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className={`flex justify-end gap-3 pt-3 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors ${
                isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <IconLoader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Suspending...</span>
                </>
              ) : (
                'Confirm Suspension'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
