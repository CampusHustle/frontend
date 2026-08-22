import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  IconArrowLeft,
  IconFlag,
  IconCalendar,
  IconSchool,
  IconUser,
  IconAlertTriangle,
  IconCheck,
  IconExternalLink,
  IconHistory,
} from '@tabler/icons-react'
import ReportReviewPanel from '../components/ReportReviewPanel'
import { getReportById, reviewReport } from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function ReportDetailScreen() {
  const { id } = useParams()
  const { isDark } = useAdminTheme()

  const [report, setReport] = useState(null)
  const [reportHistory, setReportHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const loadReport = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getReportById(id)
      setReport(res.data)
      setReportHistory(res.reportHistory || [])
    } catch (err) {
      setError(err.message || 'Report ticket not found.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadReport()
  }, [loadReport])

  const handleSubmitReview = async (payload) => {
    setReviewLoading(true)
    try {
      await reviewReport(report.id, payload)
      showToast('Moderation decision submitted and recorded to audit trail.')
      loadReport()
    } catch (err) {
      showToast(err.message || 'Failed to submit moderation review', 'error')
    } finally {
      setReviewLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className={`h-24 rounded-3xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
        <div className={`h-96 rounded-3xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="p-12 text-center space-y-4">
        <IconAlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{error || 'Report not found'}</h3>
        <Link
          to="/admin/reports"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
        >
          <IconArrowLeft className="w-4 h-4" />
          <span>Back to Reports Queue</span>
        </Link>
      </div>
    )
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

      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/reports"
          className={`inline-flex items-center gap-2 text-xs font-bold transition-colors ${
            isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <IconArrowLeft className="w-4 h-4" />
          <span>Back to Reports Queue</span>
        </Link>

        <span className="text-[11px] font-mono text-slate-400">Ticket ID: {report.id}</span>
      </div>

      {/* Ticket Overview Header */}
      <div
        className={`border p-6 rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <IconFlag className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Disciplinary Ticket #{report.id}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/30">
                {report.reason?.replace('_', ' ')}
              </span>
            </div>
            <p className={`text-xs mt-0.5 flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <IconCalendar className="w-3.5 h-3.5" />
              <span>Report filed {new Date(report.createdAt).toLocaleString()}</span>
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
            report.status === 'action_taken'
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
              : report.status === 'dismissed'
              ? 'bg-slate-500/10 text-slate-400 border-slate-500/30'
              : 'bg-amber-500/10 text-amber-500 border-amber-500/30 animate-pulse'
          }`}
        >
          Status: {report.status?.replace('_', ' ')}
        </span>
      </div>

      {/* Reported User & Reporting Student Profiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Reported User (Tutor) */}
        <div
          className={`border p-5 rounded-2xl shadow-xs space-y-3 ${
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 flex items-center gap-1.5">
              <IconSchool className="w-3.5 h-3.5" /> Reported User (Tutor)
            </span>
            {report.reportedUserId && (
              <Link
                to={`/admin/users/${report.reportedUserId}`}
                className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1"
              >
                <span>View Full Profile</span>
                <IconExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
          <div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{report.reportedUser?.name}</h3>
            <p className="text-xs text-slate-400">{report.reportedUser?.email}</p>
          </div>
        </div>

        {/* Reporting Student */}
        <div
          className={`border p-5 rounded-2xl shadow-xs space-y-3 ${
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
              <IconUser className="w-3.5 h-3.5" /> Reporting Student
            </span>
            {report.reportedByUserId && (
              <Link
                to={`/admin/users/${report.reportedByUserId}`}
                className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1"
              >
                <span>View Full Profile</span>
                <IconExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
          <div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{report.reportedByUser?.name}</h3>
            <p className="text-xs text-slate-400">{report.reportedByUser?.email}</p>
          </div>
        </div>
      </div>

      {/* Main Review Decision Panel */}
      <ReportReviewPanel
        report={report}
        onSubmitReview={handleSubmitReview}
        loading={reviewLoading}
      />

      {/* Previous Reports on the Same Tutor */}
      {reportHistory.length > 0 && (
        <div
          className={`border p-6 rounded-2xl shadow-xs space-y-4 ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 border-b pb-3">
            <IconHistory className="w-5 h-5 text-amber-500" />
            <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Prior Complaint History for {report.reportedUser?.name} ({reportHistory.length} previous tickets)
            </h3>
          </div>

          <div className="space-y-2.5">
            {reportHistory.map((item) => (
              <Link
                key={item.id}
                to={`/admin/reports/${item.id}`}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all block ${
                  isDark ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/20">
                      {item.reason?.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">#{item.id}</span>
                  </div>
                  <p className={`text-[11px] truncate mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {item.description}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shrink-0 border ml-2 ${
                    item.status === 'action_taken'
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  }`}
                >
                  {item.status?.replace('_', ' ')}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
