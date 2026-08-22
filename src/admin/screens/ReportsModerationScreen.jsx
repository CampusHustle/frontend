import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  IconFlag,
  IconSearch,
  IconChevronLeft,
  IconChevronRight,
  IconArrowRight,
  IconRefresh,
  IconAlertTriangle,
  IconCalendar,
  IconUser,
  IconSchool,
} from '@tabler/icons-react'
import { getReports } from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function ReportsModerationScreen() {
  const { isDark } = useAdminTheme()
  const [reports, setReports] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [reasonFilter, setReasonFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const fetchReports = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getReports({
        status: statusFilter,
        reason: reasonFilter,
        page: currentPage,
        limit: 6,
      })
      setReports(res.data)
      setPagination(res.pagination)
    } catch (err) {
      setError(err.message || 'Failed to fetch moderation reports.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, reasonFilter, currentPage])

  useEffect(() => {
    fetchReports()
  }, [fetchReports])

  const statusBadgeStyle = {
    pending: 'bg-amber-500/10 text-amber-500 border-amber-500/30 animate-pulse',
    under_review: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30',
    action_taken: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
    dismissed: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  }

  const reasonBadgeStyle = {
    harassment: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
    no_show: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
    fraud: 'bg-red-500/10 text-red-500 border-red-500/30 font-black',
    inappropriate_content: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
    other: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div
        className={`border p-6 rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
              <IconFlag className="w-5 h-5" />
            </div>
            <h1 className={`text-xl font-black font-display ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Disciplinary & Report Moderation Queue
            </h1>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Inspect student complaints filed against tutors for no-shows, harassment, fraud, and misconduct.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1.5 rounded-xl border ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Total Reports: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.total}</strong>
          </span>
        </div>
      </div>

      {/* Filter Tabs & Selectors */}
      <div className={`p-4 border rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3 ${
        isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        {/* Status Filter */}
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
          <option value="all">All Ticket Statuses (Pending, Review, Action, Dismissed)</option>
          <option value="pending">Pending Admin Review</option>
          <option value="under_review">Under Investigation</option>
          <option value="action_taken">Action Taken (Suspended / Blocked)</option>
          <option value="dismissed">Dismissed (No Action)</option>
        </select>

        {/* Reason Filter */}
        <select
          value={reasonFilter}
          onChange={(e) => {
            setReasonFilter(e.target.value)
            setCurrentPage(1)
          }}
          className={`border rounded-xl px-3 py-2.5 text-xs outline-none font-semibold ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="all">All Report Reasons</option>
          <option value="no_show">Unexcused No Show</option>
          <option value="harassment">Harassment / Misconduct</option>
          <option value="fraud">Fraud / Academic Dishonesty</option>
          <option value="inappropriate_content">Inappropriate Content</option>
          <option value="other">Other Inquiries</option>
        </select>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {/* Error State */}
        {error && (
          <div className="p-8 text-center space-y-3 border rounded-2xl bg-rose-500/10 border-rose-500/20">
            <IconAlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{error}</h4>
            <button
              onClick={fetchReports}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <IconRefresh className="w-3.5 h-3.5" />
              <span>Retry Fetch</span>
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {!error && loading && (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`h-24 rounded-2xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!error && !loading && reports.length === 0 && (
          <div className="p-12 text-center space-y-2 border rounded-2xl">
            <IconFlag className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              No reports in this queue
            </h4>
            <p className="text-xs text-slate-400">All matching tickets have been addressed.</p>
          </div>
        )}

        {/* Populated Report Cards */}
        {!error && !loading && reports.map((report) => (
          <div
            key={report.id}
            className={`border rounded-2xl p-5 transition-all space-y-3 ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                    statusBadgeStyle[report.status] || statusBadgeStyle.pending
                  }`}
                >
                  {report.status?.replace('_', ' ')}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                    reasonBadgeStyle[report.reason] || reasonBadgeStyle.other
                  }`}
                >
                  {report.reason?.replace('_', ' ')}
                </span>
                <span className="text-[11px] font-mono text-slate-400">#{report.id}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <IconCalendar className="w-3.5 h-3.5" />
                <span>Filed {new Date(report.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Target & Reporter info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className={`p-3 rounded-xl border flex items-center gap-3 ${
                isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                  <IconSchool className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Reported User (Tutor)</span>
                  <strong className={`block ${isDark ? 'text-white' : 'text-slate-900'}`}>{report.reportedUser?.name}</strong>
                  <span className="text-[11px] text-slate-400">{report.reportedUser?.email}</span>
                </div>
              </div>

              <div className={`p-3 rounded-xl border flex items-center gap-3 ${
                isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                  <IconUser className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Filed By (Student)</span>
                  <strong className={`block ${isDark ? 'text-white' : 'text-slate-900'}`}>{report.reportedByUser?.name}</strong>
                  <span className="text-[11px] text-slate-400">{report.reportedByUser?.email}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {report.description}
            </p>

            {/* Resolution note preview if finished */}
            {report.resolutionNote && (
              <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400">
                <strong className="block text-[10px] font-bold uppercase mb-0.5">Admin Resolution:</strong>
                <span>{report.resolutionNote}</span>
              </div>
            )}

            {/* Drill-in Button */}
            <div className="flex justify-end pt-2 border-t border-slate-800/40">
              <Link
                to={`/admin/reports/${report.id}`}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Inspect Report & Take Action</span>
                <IconArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {!error && !loading && reports.length > 0 && pagination.totalPages > 1 && (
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
    </div>
  )
}
