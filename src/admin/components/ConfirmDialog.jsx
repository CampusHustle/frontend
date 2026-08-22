import { IconAlertTriangle, IconX, IconLoader2 } from '@tabler/icons-react'
import { useAdminTheme } from '../context/AdminThemeContext'

/**
 * Reusable Confirmation Dialog for destructive or high-consequence admin operations.
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  description = 'Are you sure you want to perform this action?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  intent = 'danger', // 'danger' | 'warning' | 'primary'
  loading = false,
  icon: Icon = IconAlertTriangle,
}) {
  const { isDark } = useAdminTheme()
  if (!isOpen) return null

  const intentButtonStyles = {
    danger: 'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/20',
    warning: 'bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-600/20',
    primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20',
  }

  const intentIconStyles = {
    danger: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    warning: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    primary: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`w-full max-w-md border rounded-2xl p-6 shadow-2xl space-y-5 transition-all ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${intentIconStyles[intent] || intentIconStyles.danger}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Moderation Action</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
              isDark ? 'text-slate-400 hover:text-white bg-slate-800' : 'text-slate-500 hover:text-slate-900 bg-slate-100'
            }`}
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        <div className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          {typeof description === 'string' ? <p>{description}</p> : description}
        </div>

        <div className={`flex justify-end gap-3 pt-3 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 ${
              intentButtonStyles[intent] || intentButtonStyles.danger
            }`}
          >
            {loading ? (
              <>
                <IconLoader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
