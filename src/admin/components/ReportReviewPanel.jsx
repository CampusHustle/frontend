import { useState } from 'react'
import {
  IconShieldCheck,
  IconClock,
  IconBan,
  IconCheck,
  IconLoader2,
  IconAlertCircle,
  IconExternalLink,
  IconFileText,
} from '@tabler/icons-react'
import { useAdminTheme } from '../context/AdminThemeContext'

/**
 * ReportReviewPanel Component
 * 
 * Interactive decision panel allowing admins to inspect report details,
 * select a moderation penalty (None, Suspend with duration, or Block),
 * and submit a resolution note.
 */
export default function ReportReviewPanel({ report, onSubmitReview, loading = false }) {
  const { isDark } = useAdminTheme()
  const [selectedAction, setSelectedAction] = useState('none') // 'none' | 'suspended' | 'blocked'
  const [resolutionStatus, setResolutionStatus] = useState('action_taken') // 'action_taken' | 'dismissed'
  const [durationDays, setDurationDays] = useState(7)
  const [customDays, setCustomDays] = useState('')
  const [resolutionNote, setResolutionNote] = useState('')
  const [error, setError] = useState('')

  if (!report) return null

  const presetDurations = [3, 7, 14, 30]

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!resolutionNote.trim()) {
      setError('Resolution note is required for the moderation audit trail.')
      return
    }

    let finalDuration = null
    if (selectedAction === 'suspended') {
      finalDuration = customDays ? parseInt(customDays, 10) : durationDays
      if (!finalDuration || finalDuration < 1 || finalDuration > 90) {
        setError('Suspension duration must be between 1 and 90 days.')
        return
      }
    }

    const finalStatus =
      selectedAction === 'none' && resolutionStatus === 'dismissed'
        ? 'dismissed'
        : 'action_taken'

    onSubmitReview({
      status: finalStatus,
      resolutionNote: resolutionNote.trim(),
      action: selectedAction,
      durationDays: finalDuration,
      reason: report.reason,
    })
  }

  return (
    <div
      className={`border rounded-2xl p-6 shadow-xs space-y-6 ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
            <IconShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Moderation Review & Decision
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Evaluate report against community guidelines and apply disciplinary actions
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
            report.status === 'action_taken'
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
              : report.status === 'dismissed'
              ? 'bg-slate-500/10 text-slate-400 border-slate-500/30'
              : 'bg-amber-500/10 text-amber-500 border-amber-500/30 animate-pulse'
          }`}
        >
          {report.status?.replace('_', ' ')}
        </span>
      </div>

      {/* Report Description & Evidence Box */}
      <div className="space-y-3">
        <div className={`p-4 rounded-xl border space-y-2 ${
          isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
            <IconFileText className="w-4 h-4" />
            <span>Report Description ({report.reason?.replace('_', ' ')})</span>
          </div>
          <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {report.description}
          </p>
        </div>

        {/* Evidence Links */}
        {report.evidenceUrls && report.evidenceUrls.length > 0 && (
          <div>
            <span className={`text-xs font-bold block mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Submitted Evidence Attachments ({report.evidenceUrls.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {report.evidenceUrls.map((url, idx) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold hover:border-indigo-500 transition-colors ${
                    isDark ? 'bg-slate-950 border-slate-800 text-indigo-400' : 'bg-white border-slate-200 text-indigo-600'
                  }`}
                >
                  <span className="truncate">Evidence Screenshot #{idx + 1}</span>
                  <IconExternalLink className="w-4 h-4 shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review Action Form */}
      <form onSubmit={handleSubmit} className="space-y-5 pt-2">
        <div>
          <label className={`text-xs font-bold block mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Moderation Action on Reported User ({report.reportedUser?.name})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* None / Dismiss */}
            <button
              type="button"
              onClick={() => {
                setSelectedAction('none')
                setResolutionStatus('dismissed')
                setError('')
              }}
              className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                selectedAction === 'none'
                  ? 'bg-slate-700/20 border-slate-500 ring-2 ring-slate-500/30'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <IconCheck className={`w-5 h-5 mt-0.5 shrink-0 ${selectedAction === 'none' ? 'text-slate-300' : 'text-slate-400'}`} />
              <div>
                <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>No Penalty / Dismiss</h4>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Close ticket with explanation</p>
              </div>
            </button>

            {/* Suspend */}
            <button
              type="button"
              onClick={() => {
                setSelectedAction('suspended')
                setResolutionStatus('action_taken')
                setError('')
              }}
              className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                selectedAction === 'suspended'
                  ? 'bg-amber-500/15 border-amber-500 ring-2 ring-amber-500/30'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <IconClock className={`w-5 h-5 mt-0.5 shrink-0 ${selectedAction === 'suspended' ? 'text-amber-500' : 'text-slate-400'}`} />
              <div>
                <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Temporary Suspension</h4>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Lock account for X days</p>
              </div>
            </button>

            {/* Block */}
            <button
              type="button"
              onClick={() => {
                setSelectedAction('blocked')
                setResolutionStatus('action_taken')
                setError('')
              }}
              className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                selectedAction === 'blocked'
                  ? 'bg-rose-500/15 border-rose-500 ring-2 ring-rose-500/30'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 hover:bg-slate-800/60'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <IconBan className={`w-5 h-5 mt-0.5 shrink-0 ${selectedAction === 'blocked' ? 'text-rose-500' : 'text-slate-400'}`} />
              <div>
                <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Permanent Ban</h4>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Block user completely</p>
              </div>
            </button>
          </div>
        </div>

        {/* Revealed Duration Picker for Suspension */}
        {selectedAction === 'suspended' && (
          <div className={`p-4 rounded-xl border animate-in fade-in duration-200 ${
            isDark ? 'bg-amber-500/5 border-amber-500/30' : 'bg-amber-50/60 border-amber-200'
          }`}>
            <label className={`text-xs font-bold block mb-2 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
              Select Suspension Duration (Days) *
            </label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {presetDurations.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setDurationDays(days)
                    setCustomDays('')
                  }}
                  className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                    durationDays === days && !customDays
                      ? 'bg-amber-600 text-white border-amber-500'
                      : isDark
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Or custom:</span>
              <input
                type="number"
                min="1"
                max="90"
                placeholder="1 - 90"
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
                className={`w-24 px-3 py-1.5 rounded-lg border text-xs outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-amber-500'
                    : 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                }`}
              />
              <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>days (max 90)</span>
            </div>
          </div>
        )}

        {/* Resolution Note */}
        <div>
          <label className={`text-xs font-bold block mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Official Resolution Note & Audit Trail *
          </label>
          <textarea
            rows={3}
            required
            placeholder="Explain the findings and justification for this resolution..."
            value={resolutionNote}
            onChange={(e) => {
              setResolutionNote(e.target.value)
              setError('')
            }}
            className={`w-full p-3 rounded-xl border text-xs outline-none transition-all ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 focus:bg-white'
            }`}
          />
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <IconAlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-2 disabled:opacity-60 transition-all"
          >
            {loading ? (
              <>
                <IconLoader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Decision...</span>
              </>
            ) : (
              <span>Finalize & Submit Moderation Decision</span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
