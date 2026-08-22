import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  IconUsers,
  IconFlag,
  IconClock,
  IconTrash,
  IconArrowRight,
  IconRefresh,
  IconAlertTriangle,
  IconSchool,
  IconUser,
  IconCircleCheck,
  IconBan,
} from '@tabler/icons-react'
import { getDashboardStats } from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function DashboardOverviewScreen() {
  const { isDark } = useAdminTheme()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDashboardStats()
      setStats(data)
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div
        className={`border p-6 rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-[#feae2c]">
            CampusHustle Moderation Center
          </span>
          <h1 className={`text-2xl font-black font-display mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Admin Operations Dashboard
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Real-time telemetry across student & tutor accounts, dispute tickets, and account deletions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50 ${
            isDark ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <IconRefresh className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Error View */}
      {error && (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IconAlertTriangle className="w-5 h-5 shrink-0" />
            <div>
              <h4 className="text-xs font-bold">Error Fetching Dashboard Data</h4>
              <p className="text-xs">{error}</p>
            </div>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-28 rounded-2xl ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-slate-200'}`} />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Users */}
          <Link
            to="/admin/users"
            className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] cursor-pointer ${
              isDark ? 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-500/50 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                <IconUsers className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Users</span>
            </div>
            <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{stats.totalUsers}</div>
            <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
              <span className="text-emerald-500 font-bold">{stats.tutorCount} Tutors</span>
              <span>•</span>
              <span className="text-indigo-400 font-bold">{stats.studentCount} Students</span>
            </div>
          </Link>

          {/* Card 2: Pending Reports */}
          <Link
            to="/admin/reports"
            className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] cursor-pointer ${
              isDark ? 'bg-slate-900/80 border-slate-800 hover:border-rose-500/50' : 'bg-white border-slate-200 hover:border-rose-500/50 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
                <IconFlag className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-500">Action Needed</span>
            </div>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">{stats.pendingReports}</div>
            <div className="text-[11px] text-slate-400 mt-2">Open dispute & moderation reports</div>
          </Link>

          {/* Card 3: Pending Deletions */}
          <Link
            to="/admin/deletion-requests"
            className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] cursor-pointer ${
              isDark ? 'bg-slate-900/80 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-500/50 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <IconTrash className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">Pending Review</span>
            </div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{stats.pendingDeletions}</div>
            <div className="text-[11px] text-slate-400 mt-2">User deletion requests in queue</div>
          </Link>

          {/* Card 4: Active Suspensions */}
          <Link
            to="/admin/users"
            className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] cursor-pointer ${
              isDark ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500 border border-purple-500/20">
                <IconClock className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Moderated</span>
            </div>
            <div className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{stats.activeSuspensions}</div>
            <div className="text-[11px] text-slate-400 mt-2">
              <span className="text-rose-500 font-bold">{stats.totalBlocked} Blocked</span> accounts
            </div>
          </Link>
        </div>
      ) : null}

      {/* Operations Quick Queues (Split Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Recent Reports Queue */}
        <div
          className={`border rounded-2xl p-6 shadow-xs space-y-4 ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <IconFlag className="w-5 h-5 text-rose-500" />
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Recent Disciplinary Reports
              </h3>
            </div>
            <Link
              to="/admin/reports"
              className="text-xs font-bold text-indigo-500 hover:text-indigo-400 flex items-center gap-1"
            >
              <span>View All</span>
              <IconArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {stats?.recentReports?.length ? (
              stats.recentReports.map((report) => (
                <Link
                  key={report.id}
                  to={`/admin/reports/${report.id}`}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all block ${
                    isDark ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Report against {report.reportedUser?.name}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/30">
                        {report.reason?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {report.description}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 border ml-2 ${
                      report.status === 'action_taken'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {report.status?.replace('_', ' ')}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No reports in moderation queue.</p>
            )}
          </div>
        </div>

        {/* Right Column: Recent Account Deletion Requests */}
        <div
          className={`border rounded-2xl p-6 shadow-xs space-y-4 ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <IconTrash className="w-5 h-5 text-amber-500" />
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Recent Deletion Requests
              </h3>
            </div>
            <Link
              to="/admin/deletion-requests"
              className="text-xs font-bold text-indigo-500 hover:text-indigo-400 flex items-center gap-1"
            >
              <span>View All</span>
              <IconArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {stats?.recentDeletions?.length ? (
              stats.recentDeletions.map((del) => (
                <div
                  key={del.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {del.requestedByUser?.name}
                      </span>
                      <span className="text-[10px] font-bold capitalize text-slate-400">
                        ({del.requesterRole})
                      </span>
                    </div>
                    <p className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {del.reason || 'Self-service account departure request'}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shrink-0 border ml-2 ${
                      del.status === 'approved' || del.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : del.status === 'rejected'
                        ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {del.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No deletion requests waiting.</p>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log Stream */}
      <div
        className={`border rounded-2xl p-6 shadow-xs space-y-4 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 border-b pb-3">
          <IconCircleCheck className="w-5 h-5 text-indigo-500" />
          <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Moderation Action Stream (Audit Log)
          </h3>
        </div>

        <div className="space-y-2">
          {stats?.recentAuditLogs?.map((log) => (
            <div
              key={log.id}
              className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200/80 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                    log.actionType === 'block'
                      ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                      : log.actionType === 'suspend'
                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                  }`}
                >
                  {log.actionType}
                </span>
                <span className="font-semibold">{log.reason}</span>
                {log.durationDays && (
                  <span className="text-[11px] text-amber-500 font-bold">({log.durationDays} days)</span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                {new Date(log.createdAt).toLocaleString()} by {log.performedByAdminName}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
