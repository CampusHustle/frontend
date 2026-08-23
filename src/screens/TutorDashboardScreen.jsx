import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  IconBell,
  IconBook,
  IconCalendarStats,
  IconCheck,
  IconExternalLink,
  IconReceipt,
  IconUsers,
  IconX,
} from '@tabler/icons-react'
import AppNavbar from '../components/AppNavbar.jsx'
import Footer from '../components/Footer.jsx'
import PaymentVerificationsSection from '../components/PaymentVerificationsSection.jsx'
import { queryKeys } from '../api/queryClient.js'
import { getMyUploadedNotes } from '../api/noteApi.js'
import { getUserBookings, updateBookingStatus } from '../api/bookingApi.js'
import {
  getIncomingPurchases,
} from '../api/noteApi.js'
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../api/notificationApi.js'

const TABS = [
  { key: 'materials', label: 'My Materials', icon: IconBook },
  { key: 'students', label: 'Students', icon: IconUsers },
  { key: 'bookings', label: 'Booking Requests', icon: IconCalendarStats },
  { key: 'purchases', label: 'Purchase Requests', icon: IconReceipt },
  { key: 'notifications', label: 'Notifications', icon: IconBell },
]

export default function TutorDashboardScreen({ user, onLogout, onNavigate }) {
  const [activeTab, setActiveTab] = useState('purchases')
  const userId = user?._id || user?.id

  const { data: myNotes = [] } = useQuery({
    queryKey: queryKeys.myNotes(userId),
    queryFn: async () => {
      const res = await getMyUploadedNotes(userId)
      return res?.notes || res?.data || []
    },
    enabled: Boolean(userId),
  })

  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings', 'tutor-requests', userId],
    queryFn: async () => {
      const res = await getUserBookings({ role: 'tutor' })
      return res?.data || res?.bookings || []
    },
  })

  const { data: purchases = [] } = useQuery({
    queryKey: ['purchases', 'all', userId],
    queryFn: async () => {
      const list = await getIncomingPurchases()
      return Array.isArray(list) ? list : []
    },
  })

  const pendingBookings = bookings.filter((b) => b.status === 'pending').length
  const pendingPurchases = purchases.filter((p) => p.status === 'pending').length

  const myStudents = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'confirmed')
        .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)),
    [bookings],
  )

  return (
    <div className="flex min-h-screen flex-col bg-background text-on-background font-body-md">
      <AppNavbar user={user} activeView="tutor-dashboard" onNavigate={onNavigate} onLogout={onLogout} />

      <main className="flex-grow mx-auto w-full max-w-6xl px-4 py-8 md:px-8">
        <header className="mb-6">
          <h1 className="font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl">Tutor Dashboard</h1>
          <p className="mt-1 text-sm text-on-surface-variant">Manage your materials, students, and payment verifications.</p>
        </header>

        {/* Tabs */}
        <nav aria-label="Dashboard sections" className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key
            const badge = key === 'bookings' ? pendingBookings : key === 'purchases' ? pendingPurchases : 0
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'border-primary bg-primary text-on-primary shadow-level-1'
                    : 'border-surface-variant bg-surface-lowest text-on-surface-variant hover:border-primary/40 hover:text-primary'
                }`}
              >
                <Icon size={15} />
                {label}
                {badge > 0 && (
                  <span className={`ml-0.5 rounded-full px-1.5 py-px text-[10px] font-black ${isActive ? 'bg-on-primary/20' : 'bg-error/10 text-error'}`}>
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {activeTab === 'materials' && <MaterialsTab notes={myNotes} onNavigate={onNavigate} />}
        {activeTab === 'students' && <StudentsTab students={myStudents} subjects={user?.subjects} />}
        {activeTab === 'bookings' && <BookingsTab bookings={bookings} />}
        {activeTab === 'purchases' && <PaymentVerificationsSection />}
        {activeTab === 'notifications' && <NotificationsTab />}
      </main>

      <Footer onNavigate={onNavigate} user={user} />
    </div>
  )
}

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-surface-variant bg-surface-low p-8 text-center text-sm text-on-surface-variant">
      {children}
    </div>
  )
}

function MaterialsTab({ notes, onNavigate }) {
  if (notes.length === 0) {
    return (
      <EmptyState>
        No materials yet.{' '}
        <button type="button" onClick={() => onNavigate?.('post-listing')} className="font-bold text-primary underline cursor-pointer">
          Upload your first note
        </button>
      </EmptyState>
    )
  }
  return (
    <ul className="space-y-3">
      {notes.map((note) => {
        const key = note._id || note.id
        return (
          <li key={key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-variant bg-surface-lowest p-4 shadow-level-1">
            <div className="min-w-0">
              <p className="text-sm font-bold text-on-surface truncate">{note.title || 'Untitled Note'}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {note.course || note.department || 'General'} · {(note.price ?? 0) > 0 ? `${note.price} ETB` : 'Free'}
                {typeof note.purchaseCount === 'number' ? ` · ${note.purchaseCount} sales` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate?.(`/notes/${key}`)}
                className="inline-flex items-center gap-1 rounded-lg border border-surface-variant px-3 py-1.5 text-xs font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <IconExternalLink size={13} />
                View
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.(`/post-listing?edit=${key}`)}
                className="rounded-lg bg-secondary-container px-3 py-1.5 text-xs font-bold text-on-secondary-container hover:brightness-105 transition-all cursor-pointer"
              >
                Edit
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

const DAY_LABELS = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
}

function formatTime(value) {
  if (!value) return '—'
  const [h, m] = String(value).split(':').map(Number)
  if (Number.isNaN(h)) return value
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m ?? 0).padStart(2, '0')} ${period}`
}

function formatDay(day) {
  const key = String(day || '').toLowerCase()
  return DAY_LABELS[key] || day
}

function StudentsTab({ students, subjects }) {
  if (students.length === 0)
    return <EmptyState>No confirmed students yet. Accept a booking request and the student appears here.</EmptyState>
  const sessionLabel = Array.isArray(subjects) && subjects.length > 0 ? subjects[0] : '1-on-1 Tutoring'
  return (
    <div className="overflow-hidden rounded-xl border border-surface-variant bg-surface-lowest shadow-level-1">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-surface-variant bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant">
            <th scope="col" className="px-4 py-3 font-bold">Student</th>
            <th scope="col" className="px-4 py-3 font-bold">Session</th>
            <th scope="col" className="hidden px-4 py-3 font-bold sm:table-cell">Date</th>
            <th scope="col" className="px-4 py-3 font-bold">Time</th>
            <th scope="col" className="px-4 py-3 font-bold">Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((b) => {
            const key = b._id || b.id
            const student = b.studentId || {}
            const slot = b.availabilityId || {}
            return (
              <tr key={key} className="border-b border-surface-variant/60 last:border-0 hover:bg-surface-low/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {student.profilePicUrl ? (
                      <img src={student.profilePicUrl} alt="" className="size-8 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container/40 text-xs font-black text-primary">
                        {(student.name || 'S')[0]?.toUpperCase()}
                      </span>
                    )}
                    <span className="font-semibold text-on-surface truncate">{student.name || 'Student'}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-on-surface-variant">{sessionLabel}</td>
                <td className="hidden px-4 py-3 text-on-surface-variant sm:table-cell">{formatDay(slot.dayOfWeek)}</td>
                <td className="px-4 py-3 text-on-surface-variant">{formatTime(slot.startTime)}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold capitalize text-emerald-700 dark:text-emerald-400">
                    <IconCheck size={12} />
                    {b.status}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function BookingsTab({ bookings }) {
  const queryClient = useQueryClient()
  const [busyId, setBusyId] = useState(null)
  const pending = bookings.filter((b) => b.status === 'pending')
  const confirmed = bookings.filter((b) => b.status === 'confirmed')

  async function respond(id, status) {
    setBusyId(id)
    try {
      await updateBookingStatus(id, status)
      await queryClient.invalidateQueries({ queryKey: ['bookings'] })
    } catch {
      // row stays pending on failure
    } finally {
      setBusyId(null)
    }
  }

  async function markComplete(id) {
    setBusyId(id)
    try {
      await updateBookingStatus(id, 'completed')
      await queryClient.invalidateQueries({ queryKey: ['bookings'] })
    } catch {
      // row stays confirmed on failure
    } finally {
      setBusyId(null)
    }
  }

  if (pending.length === 0 && confirmed.length === 0) return <EmptyState>No pending or confirmed bookings right now.</EmptyState>
  return (
    <div className="space-y-4">
      {pending.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Pending</h3>
          <ul className="space-y-3">
            {pending.map((b) => {
              const key = b._id || b.id
              const student = b.studentId || {}
              const slot = b.availabilityId ? `${b.availabilityId.dayOfWeek || ''} ${b.availabilityId.startTime || ''}`.trim() : b.scheduledDate
              return (
                <li key={key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-variant bg-surface-lowest p-4 shadow-level-1">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{student.name || 'Student'}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {b.subject || b.title || 'Tutoring Session'}{slot ? ` · ${slot}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === key}
                      onClick={() => respond(key, 'declined')}
                      className="inline-flex items-center gap-1 rounded-lg border border-error/40 px-3 py-1.5 text-xs font-bold text-error hover:bg-error/10 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <IconX size={13} /> Decline
                    </button>
                    <button
                      type="button"
                      disabled={busyId === key}
                      onClick={() => respond(key, 'confirmed')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <IconCheck size={13} /> Accept
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {confirmed.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Confirmed</h3>
          <ul className="space-y-3">
            {confirmed.map((b) => {
              const key = b._id || b.id
              const student = b.studentId || {}
              const slot = b.availabilityId ? `${b.availabilityId.dayOfWeek || ''} ${b.availabilityId.startTime || ''}`.trim() : b.scheduledDate
              return (
                <li key={key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-level-1">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{student.name || 'Student'}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {b.subject || b.title || 'Tutoring Session'}{slot ? ` · ${slot}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === key}
                    onClick={() => markComplete(key)}
                    className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <IconCheck size={13} /> Mark Complete
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

function NotificationsTab() {
  const queryClient = useQueryClient()
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await getNotifications({ limit: 30 })
      return res?.notifications || []
    },
  })

  async function markRead(id) {
    await markNotificationAsRead(id)
    queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  async function markAll() {
    await markAllNotificationsAsRead()
    queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  if (notifications.length === 0) return <EmptyState>You're all caught up — no notifications.</EmptyState>
  const unread = notifications.filter((n) => !(n.read ?? n.isRead))
  return (
    <div className="space-y-3">
      {unread.length > 0 && (
        <div className="flex justify-end">
          <button type="button" onClick={markAll} className="text-xs font-bold text-primary hover:underline cursor-pointer">
            Mark all as read ({unread.length})
          </button>
        </div>
      )}
      <ul className="space-y-2">
        {notifications.map((n) => {
          const isUnread = !(n.read ?? n.isRead)
          const key = n._id || n.id
          return (
            <li
              key={key}
              className={`flex items-start justify-between gap-3 rounded-xl border p-4 ${
                isUnread ? 'border-primary/25 bg-primary/5' : 'border-surface-variant bg-surface-lowest'
              }`}
            >
              <div className="min-w-0">
                <p className={`text-sm truncate ${isUnread ? 'font-bold text-on-surface' : 'font-semibold text-on-surface-variant'}`}>
                  {n.title || 'Notification'}
                </p>
                <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">{n.message}</p>
                <p className="mt-1 text-[11px] text-outline">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {isUnread && (
                <button
                  type="button"
                  onClick={() => markRead(key)}
                  aria-label="Mark as read"
                  className="shrink-0 rounded-lg border border-surface-variant px-2.5 py-1 text-[11px] font-bold text-on-surface-variant hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  Read
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
