import { useState } from 'react'
import {
  IconCheck,
  IconX,
  IconLoader2,
  IconUser,
  IconSchool,
  IconCalendar,
  IconAlertCircle,
} from '@tabler/icons-react'
import { useAdminTheme } from '../context/AdminThemeContext'

/**
 * DeletionRequestRow Component
 * 
 * Renders a single user account deletion request with inline Reject note input
 * and Approve button.
 */
export default function DeletionRequestRow({
  request,
  onApprove,
  onReject,
  actionLoadingId = null,
}) {
  const { isDark } = useAdminTheme()
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectionNote, setRejectionNote] = useState('')
  const [error, setError] = useState('')

  const isPending = request.status === 'pending'
  const isLoading = actionLoadingId === request.id

  const handleConfirmReject = () => {
    if (!rejectionNote.trim()) {
      setError('A rejection note is required to explain why deletion was declined.')
      return
    }
    onReject(request.id, { rejectionNote: rejectionNote.trim() })
  }

  const statusBadgeConfig = {
    pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 animate-pulse',
    approved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    completed: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    rejected: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
  }

  return (
    <div
      className={`border rounded-2xl p-5 transition-all space-y-3 ${
        isDark ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Requester Profile */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-sm border border-slate-700 shrink-0">
            {request.requestedByUser?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {request.requestedByUser?.name || 'User Account'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border flex items-center gap-1 ${
                  request.requesterRole === 'tutor'
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'
                }`}
              >
                {request.requesterRole === 'tutor' ? <IconSchool className="w-3 h-3" /> : <IconUser className="w-3 h-3" />}
                <span className="capitalize">{request.requesterRole}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <IconCalendar className="w-3.5 h-3.5" />
              <span>Requested {new Date(request.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Status Badge & Actions */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
              statusBadgeConfig[request.status] || statusBadgeConfig.pending
            }`}
          >
            {request.status}
          </span>

          {isPending && !showRejectForm && (
            <div className="flex items-center gap-2 ml-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onApprove(request.id)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-50 transition-all"
              >
                {isLoading ? <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> : <IconCheck className="w-3.5 h-3.5" />}
                <span>Approve</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => setShowRejectForm(true)}
                className="px-3 py-1.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 disabled:opacity-50 transition-all"
              >
                <IconX className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reason */}
      <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
        isDark ? 'bg-slate-950/70 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200/80 text-slate-700'
      }`}>
        <strong className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">Stated Reason:</strong>
        {request.reason || 'No specific reason provided by user.'}
      </div>

      {/* Rejection Note if Rejected */}
      {request.status === 'rejected' && request.rejectionNote && (
        <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs text-rose-600 dark:text-rose-400">
          <strong className="block text-[11px] font-bold uppercase mb-0.5">Admin Rejection Note:</strong>
          <span>{request.rejectionNote}</span>
        </div>
      )}

      {/* Inline Reject Form */}
      {showRejectForm && (
        <div className={`p-4 rounded-xl border space-y-3 animate-in fade-in duration-150 ${
          isDark ? 'bg-rose-950/20 border-rose-900/50' : 'bg-rose-50/50 border-rose-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
              Provide Reason for Declining Deletion Request *
            </span>
            <button
              onClick={() => {
                setShowRejectForm(false)
                setRejectionNote('')
                setError('')
              }}
              className="text-xs text-slate-400 hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <textarea
            rows={2}
            value={rejectionNote}
            onChange={(e) => {
              setRejectionNote(e.target.value)
              setError('')
            }}
            placeholder="e.g. Active bookings or pending dispute resolution required prior to deletion..."
            className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-rose-500'
                : 'bg-white border-slate-200 text-slate-900 focus:border-rose-500'
            }`}
          />

          {error && (
            <div className="text-xs text-rose-600 flex items-center gap-1.5">
              <IconAlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRejectForm(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Back
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleConfirmReject}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isLoading ? <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> : <IconX className="w-3.5 h-3.5" />}
              <span>Confirm Rejection</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
