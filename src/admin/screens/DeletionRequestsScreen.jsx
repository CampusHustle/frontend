import { useState, useEffect, useCallback } from 'react'
import {
  IconTrash,
  IconSearch,
  IconChevronLeft,
  IconChevronRight,
  IconRefresh,
  IconAlertTriangle,
  IconCheck,
} from '@tabler/icons-react'
import DeletionRequestRow from '../components/DeletionRequestRow'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  getDeletionRequests,
  approveDeletionRequest,
  rejectDeletionRequest,
} from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function DeletionRequestsScreen() {
  const { isDark } = useAdminTheme()
  const [requests, setRequests] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  // Actions
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [approveConfirmId, setApproveConfirmId] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getDeletionRequests({
        status: statusFilter,
        requesterRole: roleFilter,
        page: currentPage,
        limit: 6,
      })
      setRequests(res.data)
      setPagination(res.pagination)
    } catch (err) {
      setError(err.message || 'Failed to fetch deletion requests.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, roleFilter, currentPage])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const handleApprove = async () => {
    if (!approveConfirmId) return
    setActionLoadingId(approveConfirmId)
    try {
      await approveDeletionRequest(approveConfirmId)
      setApproveConfirmId(null)
      showToast('Account deletion request approved. User marked as deleted.')
      fetchRequests()
    } catch (err) {
      showToast(err.message || 'Failed to approve deletion', 'error')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleReject = async (id, payload) => {
    setActionLoadingId(id)
    try {
      await rejectDeletionRequest(id, payload)
      showToast('Account deletion request declined.')
      fetchRequests()
    } catch (err) {
      showToast(err.message || 'Failed to reject deletion', 'error')
    } finally {
      setActionLoadingId(null)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast */}
      {toast && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold shadow-lg animate-in slide-in-from-top-2 duration-200 ${
            toast.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'error' ? <IconAlertTriangle className="w-4 h-4" /> : <IconCheck className="w-4 h-4" />}
            <span>{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="text-xs hover:opacity-75 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div
        className={`border p-6 rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <IconTrash className="w-5 h-5" />
            </div>
            <h1 className={`text-xl font-black font-display ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Account Deletion Requests Queue
            </h1>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Process self-service account departure requests initiated by students or tutors.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1.5 rounded-xl border ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Total Requests: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.total}</strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className={`p-4 border rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 ${
        isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setCurrentPage(1)
          }}
          className={`border rounded-xl px-3 py-2.5 text-xs outline-none font-semibold ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="all">All Request Statuses (Pending, Approved, Rejected)</option>
          <option value="pending">Pending Approval Only</option>
          <option value="approved">Approved & Completed</option>
          <option value="rejected">Rejected Deletions</option>
        </select>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value)
            setCurrentPage(1)
          }}
          className={`border rounded-xl px-3 py-2.5 text-xs outline-none font-semibold ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="all">All Requester Roles (Student & Tutor)</option>
          <option value="student">Students Only</option>
          <option value="tutor">Tutors Only</option>
        </select>
      </div>

      {/* List */}
      <div className="space-y-3">
        {/* Error State */}
        {error && (
          <div className="p-8 text-center space-y-3 border rounded-2xl bg-rose-500/10 border-rose-500/20">
            <IconAlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{error}</h4>
            <button
              onClick={fetchRequests}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <IconRefresh className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {!error && loading && (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`h-24 rounded-2xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!error && !loading && requests.length === 0 && (
          <div className="p-12 text-center space-y-2 border rounded-2xl">
            <IconTrash className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              No deletion requests found
            </h4>
            <p className="text-xs text-slate-400">All account departure tickets have been processed.</p>
          </div>
        )}

        {/* Populated Rows */}
        {!error && !loading && requests.map((req) => (
          <DeletionRequestRow
            key={req.id}
            request={req}
            onApprove={(id) => setApproveConfirmId(id)}
            onReject={handleReject}
            actionLoadingId={actionLoadingId}
          />
        ))}
      </div>

      {/* Pagination */}
      {!error && !loading && requests.length > 0 && pagination.totalPages > 1 && (
        <div className={`p-4 border rounded-2xl flex items-center justify-between text-xs ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
            Showing Page <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.page}</strong> of{' '}
            <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.totalPages}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className={`p-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <IconChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage >= pagination.totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className={`p-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <IconChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Confirm Approve Dialog */}
      <ConfirmDialog
        isOpen={Boolean(approveConfirmId)}
        onClose={() => setApproveConfirmId(null)}
        onConfirm={handleApprove}
        title="Approve Permanent Account Deletion?"
        description="This will mark the user account as deleted and cancel any remaining bookings."
        confirmLabel="Approve Deletion"
        intent="danger"
        loading={Boolean(actionLoadingId)}
        icon={IconTrash}
      />
    </div>
  )
}
