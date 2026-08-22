import { Link } from 'react-router-dom'
import {
  IconSearch,
  IconChevronLeft,
  IconChevronRight,
  IconStar,
  IconClock,
  IconBan,
  IconCircleCheck,
  IconTrash,
  IconEye,
  IconLoader2,
  IconAlertTriangle,
  IconSchool,
  IconUser,
  IconRefresh,
} from '@tabler/icons-react'
import StatusBadge from './StatusBadge'
import { deriveUserStatus } from '../../mocks/adminMockService'
import { useAdminTheme } from '../context/AdminThemeContext'

/**
 * Shared UserTable Component
 * 
 * Reused across both Tutors and Students views with loading skeletons,
 * empty state, error state with retry, and full action handling.
 */
export default function UserTable({
  users = [],
  pagination = {},
  loading = false,
  error = null,
  onRetry,
  roleFilter = 'all',
  onRoleFilterChange,
  statusFilter = 'all',
  onStatusFilterChange,
  departmentFilter = 'all',
  onDepartmentFilterChange,
  searchQuery = '',
  onSearchChange,
  currentPage = 1,
  onPageChange,
  onOpenSuspendModal,
  onOpenBlockModal,
  onOpenUnblockModal,
  onOpenDeleteModal,
  departments = [],
}) {
  const { isDark } = useAdminTheme()

  return (
    <div className="space-y-4">
      {/* Category Tabs: All / Students / Tutors */}
      <div className={`p-1.5 border rounded-2xl flex flex-wrap gap-2 ${
        isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        {[
          { key: 'all', label: 'All Users', icon: IconUser },
          { key: 'student', label: 'Students', icon: IconUser },
          { key: 'tutor', label: 'Tutors', icon: IconSchool },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = roleFilter.toLowerCase() === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onRoleFilterChange(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isDark
                  ? 'bg-slate-950/70 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 border p-4 rounded-2xl ${
        isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        {/* Search */}
        <div className="relative">
          <IconSearch className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email, or campus..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none border transition-all ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500 focus:border-indigo-500'
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white'
            }`}
          />
        </div>

        {/* Department Filter */}
        <select
          value={departmentFilter}
          onChange={(e) => onDepartmentFilterChange(e.target.value)}
          className={`border rounded-xl px-3 py-2.5 text-xs outline-none font-semibold ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="all">All Academic Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className={`border rounded-xl px-3 py-2.5 text-xs outline-none font-semibold ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <option value="all">All Moderation Statuses</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Accounts</option>
          <option value="blocked">Blocked / Banned</option>
          <option value="deleted">Deleted Accounts</option>
        </select>
      </div>

      {/* Table Container */}
      <div className={`border rounded-2xl overflow-hidden shadow-xs ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        {/* Error State */}
        {error && (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 mx-auto flex items-center justify-center">
              <IconAlertTriangle className="w-6 h-6" />
            </div>
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Failed to load user accounts
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <IconRefresh className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        {/* Loading Skeletons */}
        {!error && loading && (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`h-14 rounded-xl ${isDark ? 'bg-slate-800/60' : 'bg-slate-100'}`} />
            ))}
          </div>
        )}

        {/* Normal Populated Table */}
        {!error && !loading && users.length === 0 && (
          <div className="p-12 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
              <IconSearch className="w-6 h-6" />
            </div>
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              No matching user accounts
            </h4>
            <p className="text-xs text-slate-400">Try adjusting your search query, role tab, or status filters.</p>
          </div>
        )}

        {!error && !loading && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className={`border-b font-bold uppercase tracking-wider ${
                  isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}>
                  <th className="py-3.5 px-4">User Details</th>
                  <th className="py-3.5 px-4">University & Department</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Rating / Rate</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Joined Date</th>
                  <th className="py-3.5 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {users.map((user) => {
                  const derived = deriveUserStatus(user)
                  const isBlocked = derived === 'blocked'
                  const isSuspended = derived === 'suspended'
                  const isDeleted = derived === 'deleted'

                  return (
                    <tr
                      key={user.id}
                      className={`transition-colors ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                    >
                      {/* Avatar & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.profilePicUrl || user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-300 shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/admin/users/${user.id}`}
                              className={`font-bold block truncate hover:text-indigo-500 transition-colors ${
                                isDark ? 'text-slate-200' : 'text-slate-900'
                              }`}
                            >
                              {user.name}
                            </Link>
                            <span className={`text-[11px] truncate block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* University & Department */}
                      <td className="py-3.5 px-4">
                        <span className={`font-semibold block ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                          {user.department || 'General'}
                        </span>
                        <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {user.university}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold text-[10px] border flex items-center gap-1 w-fit ${
                            user.role === 'tutor'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
                          }`}
                        >
                          {user.role === 'tutor' ? <IconSchool className="w-3 h-3" /> : <IconUser className="w-3 h-3" />}
                          <span className="capitalize">{user.role}</span>
                        </span>
                      </td>

                      {/* Rating / Rate */}
                      <td className="py-3.5 px-4">
                        {user.role === 'tutor' ? (
                          <div>
                            <div className="flex items-center gap-1 font-bold text-amber-500">
                              <IconStar className="w-3.5 h-3.5 fill-amber-500" />
                              <span>{user.rating?.knowledge || '5.0'}</span>
                              <span className="text-[10px] text-slate-400 font-normal">({user.rating?.count || 0})</span>
                            </div>
                            <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {user.hourlyRate ? `${user.hourlyRate} ETB/hr` : 'Volunteer'}
                            </span>
                          </div>
                        ) : (
                          <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Year {user.year || 1} Student
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge user={user} />
                      </td>

                      {/* Joined Date */}
                      <td className={`py-3.5 px-4 font-mono font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Drill-in Details */}
                          <Link
                            to={`/admin/users/${user.id}`}
                            title="View Full Profile & Audit History"
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isDark
                                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                            }`}
                          >
                            <IconEye className="w-3.5 h-3.5" />
                          </Link>

                          {!isDeleted && (
                            <>
                              {/* Suspend Button */}
                              {!isBlocked && (
                                <button
                                  type="button"
                                  onClick={() => onOpenSuspendModal(user)}
                                  title={isSuspended ? 'Update suspension duration' : 'Suspend user account'}
                                  className="p-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-colors cursor-pointer"
                                >
                                  <IconClock className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Block / Unblock Button */}
                              <button
                                type="button"
                                onClick={() => (isBlocked ? onOpenUnblockModal(user) : onOpenBlockModal(user))}
                                title={isBlocked ? 'Unblock user account' : 'Permanently block user account'}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                  isBlocked
                                    ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border-emerald-500/30'
                                    : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border-rose-500/30'
                                }`}
                              >
                                {isBlocked ? <IconCircleCheck className="w-3.5 h-3.5" /> : <IconBan className="w-3.5 h-3.5" />}
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => onOpenDeleteModal(user)}
                                title="Mark user account as deleted"
                                className="p-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 transition-colors cursor-pointer"
                              >
                                <IconTrash className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {!error && !loading && users.length > 0 && pagination.totalPages > 1 && (
          <div className={`p-4 border-t flex items-center justify-between text-xs ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Page <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.page}</strong> of{' '}
              <strong className={isDark ? 'text-white' : 'text-slate-900'}>{pagination.totalPages}</strong> ({pagination.total} total accounts)
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
                className={`p-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs'
                }`}
              >
                <IconChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage >= pagination.totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                className={`p-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs'
                }`}
              >
                <IconChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
