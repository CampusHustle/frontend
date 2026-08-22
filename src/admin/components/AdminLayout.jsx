import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  IconLayoutDashboard,
  IconUsers,
  IconFlag,
  IconTrash,
  IconShieldCheck,
  IconSun,
  IconMoon,
  IconLogout,
  IconMenu2,
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconBug,
} from '@tabler/icons-react'
import Logo from '../../components/Logo.jsx'
import { AdminThemeProvider, useAdminTheme } from '../context/AdminThemeContext'
import {
  getDashboardStats,
  setSimulatedError,
  isSimulatedErrorEnabled,
} from '../../mocks/adminMockService'

function AdminLayoutInner({ children, onLogout, user }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useAdminTheme()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [stats, setStats] = useState({ pendingReports: 0, pendingDeletions: 0 })
  const [errorSimulated, setErrorSimulated] = useState(isSimulatedErrorEnabled())

  const profileMenuRef = useRef(null)

  useEffect(() => {
    async function loadCounts() {
      try {
        const data = await getDashboardStats()
        setStats({
          pendingReports: data.pendingReports,
          pendingDeletions: data.pendingDeletions,
        })
      } catch {
        // silent fail for badge counts
      }
    }
    loadCounts()
  }, [location.pathname])

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleSimulatedError = () => {
    const nextState = !errorSimulated
    setErrorSimulated(nextState)
    setSimulatedError(nextState)
  }

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/admin',
      icon: IconLayoutDashboard,
    },
    {
      id: 'users',
      label: 'Users',
      path: '/admin/users',
      icon: IconUsers,
    },
    {
      id: 'verifications',
      label: 'Verification Queue',
      path: '/admin/verifications',
      icon: IconShieldCheck,
      badge: 48,
      badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    },
    {
      id: 'reports',
      label: 'Reports & Moderation',
      path: '/admin/reports',
      icon: IconFlag,
      badge: stats.pendingReports > 0 ? stats.pendingReports : null,
      badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    },
    {
      id: 'deletion-requests',
      label: 'Deletion Requests',
      path: '/admin/deletion-requests',
      icon: IconTrash,
      badge: stats.pendingDeletions > 0 ? stats.pendingDeletions : null,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
  ]

  // Check active route including detail drill-ins (/admin/users/:id -> users, /admin/reports/:id -> reports)
  const isNavActive = (item) => {
    if (item.path === '/admin') {
      return location.pathname === '/admin' || location.pathname === '/admin/'
    }
    return location.pathname.startsWith(item.path)
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Header */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'
      }`}>
        <div className="flex items-center justify-between px-4 sm:px-6 h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`p-2 rounded-xl border md:hidden cursor-pointer ${
                isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              {isMobileMenuOpen ? <IconX className="w-5 h-5" /> : <IconMenu2 className="w-5 h-5" />}
            </button>

            <Link to="/admin" className="flex items-center gap-2.5">
              <Logo className="w-7 h-7 text-[#feae2c]" />
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-primary font-display flex items-center gap-1.5">
                  CampusHustle
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-md">
                    Admin
                  </span>
                </span>
              </div>
            </Link>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Dev Error Simulator Toggle */}
            <button
              type="button"
              onClick={toggleSimulatedError}
              title={errorSimulated ? 'Simulated API Error Active (Click to disable)' : 'Simulate API Network Error'}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                errorSimulated
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500 animate-pulse'
                  : isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <IconBug className="w-3.5 h-3.5" />
              <span>{errorSimulated ? 'Simulated Error: ON' : 'Test Error State'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isDark ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <IconSun className="w-4 h-4" /> : <IconMoon className="w-4 h-4" />}
            </button>

            {/* Profile / Admin menu */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2.5 p-1 rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
              >
                <img
                  src={user?.profilePicUrl || user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                  alt="Admin Avatar"
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-[#feae2c]/50"
                />
                <div className="hidden sm:block text-left">
                  <span className={`block text-xs font-bold leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {user?.name || 'Mock Admin'}
                  </span>
                  <span className="block text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
                    Super Admin
                  </span>
                </div>
              </button>

              {showProfileMenu && (
                <div
                  className={`absolute right-0 mt-2 w-48 border rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                    isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="p-2 border-b mb-1">
                    <p className="text-xs font-bold truncate">{user?.name || 'Mock Admin'}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email || 'admin@campushustle.com'}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false)
                      onLogout?.()
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                  >
                    <IconLogout className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container with Sidebar + Content */}
      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Desktop Sidebar (4 Primary Tabs) */}
        <aside
          className={`hidden md:flex flex-col border-r transition-all duration-200 ${
            isSidebarCollapsed ? 'w-20' : 'w-64'
          } ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}
        >
          <div className="p-4 space-y-1.5 flex-1">
            <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
              {!isSidebarCollapsed && 'Navigation'}
            </div>

            {navItems.map((item) => {
              const Icon = item.icon
              const active = isNavActive(item)
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isSidebarCollapsed && <span>{item.label}</span>}
                  </div>
                  {!isSidebarCollapsed && item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        active ? 'bg-white/20 text-white border-white/30' : item.badgeColor
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>

          {/* Sidebar Collapse Toggle */}
          <div className="p-3 border-t border-slate-800/40">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className={`w-full flex items-center justify-center p-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {isSidebarCollapsed ? <IconChevronRight className="w-4 h-4" /> : <IconChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
              className={`w-4/5 max-w-xs h-full border-r p-5 space-y-4 ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-4">
                <span className="font-bold text-sm">Admin Navigation</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const active = isNavActive(item)
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : isDark
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>

              <div className="pt-4 border-t">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false)
                    onLogout?.()
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs text-rose-500 bg-rose-500/10"
                >
                  <IconLogout className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  )
}

export default function AdminLayout(props) {
  return (
    <AdminThemeProvider>
      <AdminLayoutInner {...props} />
    </AdminThemeProvider>
  )
}

export { AdminLayout }
