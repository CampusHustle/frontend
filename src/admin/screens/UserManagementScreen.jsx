import { useState, useEffect, useCallback } from 'react'
import {
  IconUsers,
  IconCheck,
  IconAlertTriangle,
  IconBan,
  IconTrash,
  IconClock,
} from '@tabler/icons-react'
import UserTable from '../components/UserTable'
import SuspendModal from '../components/SuspendModal'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  getUsers,
  suspendUser,
  unsuspendUser,
  blockUser,
  unblockUser,
  deleteUser,
} from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

export default function UserManagementScreen() {
  const { isDark } = useAdminTheme()
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filters
  const [roleFilter, setRoleFilter] = useState('all') // 'all' | 'student' | 'tutor'
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'suspended' | 'blocked' | 'deleted'
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Feedback Toast
  const [toast, setToast] = useState(null)

  // Modal States
  const [selectedUser, setSelectedUser] = useState(null)
  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false)
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false)
  const [isUnblockModalOpen, setIsUnblockModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getUsers({
        role: roleFilter,
        status: statusFilter,
        department: departmentFilter,
        search: searchQuery,
        page: currentPage,
        limit: 8,
      })
      setUsers(res.data)
      setPagination(res.pagination)
    } catch (err) {
      setError(err.message || 'Failed to fetch user accounts.')
    } finally {
      setLoading(false)
    }
  }, [roleFilter, statusFilter, departmentFilter, searchQuery, currentPage])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Modals & Handlers
  const handleConfirmSuspend = async (userId, payload) => {
    setActionLoading(true)
    try {
      await suspendUser(userId, payload)
      setIsSuspendModalOpen(false)
      setSelectedUser(null)
      showToast(`User suspended for ${payload.durationDays} days.`)
      fetchUsers()
    } catch (err) {
      showToast(err.message || 'Failed to suspend user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmBlock = async () => {
    if (!selectedUser) return
    setActionLoading(true)
    try {
      await blockUser(selectedUser.id, {
        reason: 'Permanent moderation block applied by administrator',
      })
      setIsBlockModalOpen(false)
      setSelectedUser(null)
      showToast(`User ${selectedUser.name} has been blocked.`, 'error')
      fetchUsers()
    } catch (err) {
      showToast(err.message || 'Failed to block user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmUnblock = async () => {
    if (!selectedUser) return
    setActionLoading(true)
    try {
      await unblockUser(selectedUser.id)
      setIsUnblockModalOpen(false)
      setSelectedUser(null)
      showToast(`User ${selectedUser.name} has been unblocked.`)
      fetchUsers()
    } catch (err) {
      showToast(err.message || 'Failed to unblock user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedUser) return
    setActionLoading(true)
    try {
      await deleteUser(selectedUser.id)
      setIsDeleteModalOpen(false)
      setSelectedUser(null)
      showToast(`User ${selectedUser.name} marked as deleted.`, 'error')
      fetchUsers()
    } catch (err) {
      showToast(err.message || 'Failed to delete user', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const departments = [
    'Computer Science',
    'Electrical Engineering',
    'Civil Engineering',
    'Information Technology',
    'Software Engineering',
    'Chemical Engineering',
    'Medicine',
    'Economics',
    'Mathematics',
    'Physics',
    'Law',
    'Pharmacy',
    'Accounting & Finance',
    'Biotechnology',
    'Statistics',
    'Applied Chemistry',
  ]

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
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <IconUsers className="w-5 h-5" />
            </div>
            <h1 className={`text-xl font-black font-display ${isDark ? 'text-white' : 'text-slate-900'}`}>
              User Account Directory & Moderation
            </h1>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Full administration for students and tutors across AAU, ASTU, Hawassa, Jimma, and BDU.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1.5 rounded-xl border ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Total in Database: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.total}</strong>
          </span>
        </div>
      </div>

      {/* User Table Component */}
      <UserTable
        users={users}
        pagination={pagination}
        loading={loading}
        error={error}
        onRetry={fetchUsers}
        roleFilter={roleFilter}
        onRoleFilterChange={(role) => {
          setRoleFilter(role)
          setCurrentPage(1)
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(status) => {
          setStatusFilter(status)
          setCurrentPage(1)
        }}
        departmentFilter={departmentFilter}
        onDepartmentFilterChange={(dept) => {
          setDepartmentFilter(dept)
          setCurrentPage(1)
        }}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q)
          setCurrentPage(1)
        }}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onOpenSuspendModal={(user) => {
          setSelectedUser(user)
          setIsSuspendModalOpen(true)
        }}
        onOpenBlockModal={(user) => {
          setSelectedUser(user)
          setIsBlockModalOpen(true)
        }}
        onOpenUnblockModal={(user) => {
          setSelectedUser(user)
          setIsUnblockModalOpen(true)
        }}
        onOpenDeleteModal={(user) => {
          setSelectedUser(user)
          setIsDeleteModalOpen(true)
        }}
        departments={departments}
      />

      {/* Suspend Modal */}
      <SuspendModal
        user={selectedUser}
        isOpen={isSuspendModalOpen}
        onClose={() => {
          setIsSuspendModalOpen(false)
          setSelectedUser(null)
        }}
        onConfirmSuspend={handleConfirmSuspend}
        loading={actionLoading}
      />

      {/* Block Confirm Dialog */}
      <ConfirmDialog
        isOpen={isBlockModalOpen}
        onClose={() => {
          setIsBlockModalOpen(false)
          setSelectedUser(null)
        }}
        onConfirm={handleConfirmBlock}
        title={`Permanently Block ${selectedUser?.name}?`}
        description={
          <span>
            This will immediately revoke <strong>{selectedUser?.name}</strong>&apos;s access to CampusHustle, cancel active tutoring bookings, and flag the account.
          </span>
        }
        confirmLabel="Block User"
        intent="danger"
        loading={actionLoading}
        icon={IconBan}
      />

      {/* Unblock Confirm Dialog */}
      <ConfirmDialog
        isOpen={isUnblockModalOpen}
        onClose={() => {
          setIsUnblockModalOpen(false)
          setSelectedUser(null)
        }}
        onConfirm={handleConfirmUnblock}
        title={`Unblock ${selectedUser?.name}?`}
        description={`Restore platform login and marketplace access for ${selectedUser?.name}.`}
        confirmLabel="Unblock User"
        intent="primary"
        loading={actionLoading}
        icon={IconCheck}
      />

      {/* Delete User Confirm Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false)
          setSelectedUser(null)
        }}
        onConfirm={handleConfirmDelete}
        title={`Delete Account for ${selectedUser?.name}?`}
        description="Mark this user account as deleted and remove profile from public listings."
        confirmLabel="Confirm Deletion"
        intent="danger"
        loading={actionLoading}
        icon={IconTrash}
      />
    </div>
  )
}
