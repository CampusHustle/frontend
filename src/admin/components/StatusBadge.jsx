import { deriveUserStatus } from '../../mocks/adminMockService'

/**
 * StatusBadge Component
 * 
 * Derives user status from underlying user flags:
 * - isDeleted -> 'deleted' (gray)
 * - isBlocked / blockedAt -> 'blocked' (red)
 * - suspendedUntil > now -> 'suspended' (amber)
 * - else -> 'active' (green)
 * 
 * Never relies on a raw flat status string.
 */
export default function StatusBadge({ user, customStatus = null, size = 'sm' }) {
  const status = customStatus || deriveUserStatus(user)

  const config = {
    active: {
      label: 'Active',
      color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      dotColor: 'bg-emerald-500 animate-pulse',
    },
    suspended: {
      label: 'Suspended',
      color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
      dotColor: 'bg-amber-500',
    },
    blocked: {
      label: 'Blocked',
      color: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30 font-black',
      dotColor: 'bg-rose-600',
    },
    deleted: {
      label: 'Deleted',
      color: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30 line-through',
      dotColor: 'bg-slate-400',
    },
  }

  const current = config[status.toLowerCase()] || config.active
  const sizeClasses = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider border ${sizeClasses} ${current.color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dotColor}`} />
      <span>{current.label}</span>
    </span>
  )
}
