import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  IconArrowLeft,
  IconClock,
  IconBan,
  IconCircleCheck,
  IconTrash,
  IconStar,
  IconSchool,
  IconUser,
  IconCalendar,
  IconMail,
  IconBuilding,
  IconRefresh,
  IconAlertTriangle,
  IconShieldCheck,
  IconCheck,
} from '@tabler/icons-react'
import StatusBadge from '../components/StatusBadge'
import SuspendModal from '../components/SuspendModal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  getUserById,
  suspendUser,
  unsuspendUser,
  blockUser,
  unblockUser,
  deleteUser,
  deriveUserStatus,
} from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function UserDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDark } = useAdminTheme()

  const [user, setUser] = useState(null)
  const [actionHistory, setActionHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Modals
  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false)
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false)
  const [isUnblockModalOpen, setIsUnblockModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const loadUser = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getUserById(id)
      setUser(res.data)
      setActionHistory(res.actionHistory || [])
    } catch (err) {
      setError(err.message || 'User account not found.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const handleConfirmSuspend = async (userId, payload) => {
    setActionLoading(true)
    try {
      await suspendUser(userId, payload)
      setIsSuspendModalOpen(false)
      showToast(`User suspended for ${payload.durationDays} days.`)
      loadUser()
    } catch (err) {
      showToast(err.message || 'Failed to suspend user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmBlock = async () => {
    setActionLoading(true)
    try {
      await blockUser(user.id, { reason: 'Permanent moderation block applied' })
      setIsBlockModalOpen(false)
      showToast(`User ${user.name} has been blocked.`, 'error')
      loadUser()
    } catch (err) {
      showToast(err.message || 'Failed to block user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmUnblock = async () => {
    setActionLoading(true)
    try {
      await unblockUser(user.id)
      setIsUnblockModalOpen(false)
      showToast(`User ${user.name} has been unblocked.`)
      loadUser()
    } catch (err) {
      showToast(err.message || 'Failed to unblock user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    setActionLoading(true)
    try {
      await deleteUser(user.id)
      setIsDeleteModalOpen(false)
      showToast(`User ${user.name} marked as deleted.`, 'error')
      navigate('/admin/users')
    } catch (err) {
      showToast(err.message || 'Failed to delete user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className={`h-36 rounded-3xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`h-80 rounded-3xl lg:col-span-2 ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
          <div className={`h-80 rounded-3xl ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="p-12 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 mx-auto flex items-center justify-center">
          <IconAlertTriangle className="w-8 h-8" />
        </div>
        <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{error || 'User not found'}</h3>
        <Link
          to="/admin/users"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
        >
          <IconArrowLeft className="w-4 h-4" />
          <span>Back to Users</span>
        </Link>
      </div>
    )
  }

  const derived = deriveUserStatus(user)
  const isBlocked = derived === 'blocked'
  const isSuspended = derived === 'suspended'
  const isDeleted = derived === 'deleted'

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

      {/* Top Breadcrumb Nav */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/users"
          className={`inline-flex items-center gap-2 text-xs font-bold transition-colors ${
            isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <IconArrowLeft className="w-4 h-4" />
          <span>Back to User Directory</span>
        </Link>

        <span className="text-[11px] font-mono text-slate-400">ID: {user.id}</span>
      </div>

      {/* Profile Header Card */}
      <div
        className={`border p-6 sm:p-8 rounded-3xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={user.profilePicUrl || user.avatar}
            alt={user.name}
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-indigo-500/30 shadow-md shrink-0"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.name}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                  user.role === 'tutor'
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                    : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'
                }`}
              >
                {user.role === 'tutor' ? <IconSchool className="w-3 h-3" /> : <IconUser className="w-3 h-3" />}
                <span className="capitalize">{user.role}</span>
              </span>
              <StatusBadge user={user} />
            </div>

            <p className={`text-xs flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <IconMail className="w-3.5 h-3.5" />
              <span>{user.email}</span>
              <span>•</span>
              <IconBuilding className="w-3.5 h-3.5" />
              <span>{user.university} ({user.department})</span>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
              <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              <span>•</span>
              <span>Last Active: {new Date(user.lastActiveAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        {!isDeleted && (
          <div className="flex flex-wrap items-center gap-2 border-t md:border-t-0 pt-4 md:pt-0">
            {!isBlocked && (
              <button
                type="button"
                onClick={() => setIsSuspendModalOpen(true)}
                className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <IconClock className="w-4 h-4" />
                <span>{isSuspended ? 'Extend Suspension' : 'Suspend'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => (isBlocked ? setIsUnblockModalOpen(true) : setIsBlockModalOpen(true))}
              className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 transition-colors ${
                isBlocked
                  ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border-emerald-500/30'
                  : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border-rose-500/30'
              }`}
            >
              {isBlocked ? <IconCircleCheck className="w-4 h-4" /> : <IconBan className="w-4 h-4" />}
              <span>{isBlocked ? 'Unblock User' : 'Block User'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="px-3.5 py-2 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 border border-rose-500/20 rounded-xl text-xs font-bold cursor-pointer transition-colors"
            >
              <IconTrash className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Grid: Details & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Academic, Bio, Rating Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bio & Details */}
          <div
            className={`border p-6 rounded-2xl shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h3 className={`text-sm font-bold border-b pb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Account Profile & Academic Metadata
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px] uppercase">University Campus</span>
                <strong className={`block mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.university}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px] uppercase">Department / Major</span>
                <strong className={`block mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.department}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px] uppercase">Academic Year</span>
                <strong className={`block mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>Year {user.year || 1}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px] uppercase">Gender</span>
                <strong className={`block mt-0.5 capitalize ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.gender || 'Not specified'}</strong>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px] uppercase mb-1">User Bio</span>
              <p className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                isDark ? 'bg-slate-950/70 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                {user.bio || 'No bio provided.'}
              </p>
            </div>

            {/* Tutor specific details */}
            {user.role === 'tutor' && (
              <div className="space-y-4 pt-2 border-t">
                <h4 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                  Tutor Marketplace Profile
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Hourly Tutoring Rate</span>
                    <strong className="text-sm font-black text-emerald-500">{user.hourlyRate ? `${user.hourlyRate} ETB/hr` : 'Volunteer'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Availability Schedule</span>
                    <span className={`block font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {user.availability?.join(', ') || 'Flexible'}
                    </span>
                  </div>
                </div>

                {user.skillsTeaching && user.skillsTeaching.length > 0 && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-2">Subjects & Courses Tutored</span>
                    <div className="flex flex-wrap gap-1.5">
                      {user.skillsTeaching.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Rating Breakdown Card for Tutors */}
          {user.role === 'tutor' && user.rating && (
            <div
              className={`border p-6 rounded-2xl shadow-xs space-y-4 ${
                isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Student Evaluation Scores
                </h3>
                <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                  <IconStar className="w-4 h-4 fill-amber-500" />
                  <span>{user.rating.knowledge} / 5.0 ({user.rating.count} reviews)</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[11px] text-slate-400 block">Subject Knowledge</span>
                  <strong className="text-lg font-black text-emerald-500 block mt-1">{user.rating.knowledge}</strong>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[11px] text-slate-400 block">Communication</span>
                  <strong className="text-lg font-black text-indigo-500 block mt-1">{user.rating.communication}</strong>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[11px] text-slate-400 block">Punctuality</span>
                  <strong className="text-lg font-black text-purple-500 block mt-1">{user.rating.punctuality}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Moderation Action History Audit Log */}
        <div className="space-y-6">
          <div
            className={`border p-6 rounded-2xl shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <h3 className={`text-sm font-bold border-b pb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Account Action Audit Trail
            </h3>

            {actionHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No moderation actions recorded for this user.</p>
            ) : (
              <div className="space-y-3">
                {actionHistory.map((action) => (
                  <div
                    key={action.id}
                    className={`p-3.5 rounded-xl border space-y-1.5 text-xs ${
                      isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          action.actionType === 'block'
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                            : action.actionType === 'suspend'
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        }`}
                      >
                        {action.actionType}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(action.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{action.reason}</p>
                    <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800/40">
                      By {action.performedByAdminName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suspend Modal */}
      <SuspendModal
        user={user}
        isOpen={isSuspendModalOpen}
        onClose={() => setIsSuspendModalOpen(false)}
        onConfirmSuspend={handleConfirmSuspend}
        loading={actionLoading}
      />

      {/* Block Confirm Dialog */}
      <ConfirmDialog
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        onConfirm={handleConfirmBlock}
        title={`Permanently Block ${user.name}?`}
        description="This will lock the account, revoke platform login, and remove public profiles."
        confirmLabel="Block User"
        intent="danger"
        loading={actionLoading}
        icon={IconBan}
      />

      {/* Unblock Confirm Dialog */}
      <ConfirmDialog
        isOpen={isUnblockModalOpen}
        onClose={() => setIsUnblockModalOpen(false)}
        onConfirm={handleConfirmUnblock}
        title={`Unblock ${user.name}?`}
        description="Restore platform access for this user."
        confirmLabel="Unblock User"
        intent="primary"
        loading={actionLoading}
        icon={IconCheck}
      />

      {/* Delete User Confirm Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title={`Delete Account for ${user.name}?`}
        description="Mark account as deleted and erase personal information."
        confirmLabel="Confirm Deletion"
        intent="danger"
        loading={actionLoading}
        icon={IconTrash}
      />
    </div>
  )
}
