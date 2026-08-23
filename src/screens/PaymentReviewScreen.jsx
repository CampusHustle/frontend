import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  IconArrowLeft,
  IconCircleCheckFilled,
  IconClock,
  IconReceipt,
  IconX,
} from '@tabler/icons-react'
import { getPurchaseById, updatePurchaseStatus } from '../api/noteApi.js'
import { API_BASE_URL } from '../config/env.js'
import { queryKeys } from '../api/queryClient.js'
import AppNavbar from '../components/AppNavbar.jsx'
import Footer from '../components/Footer.jsx'

function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) return url
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export default function PaymentReviewScreen({ user, onNavigate, onLogout }) {
  const { id: purchaseId } = useParams()
  const queryClient = useQueryClient()
  const [decision, setDecision] = useState(null)
  const [success, setSuccess] = useState('')

  const { data: purchase, isLoading, error } = useQuery({
    queryKey: ['purchase', purchaseId],
    queryFn: async () => {
      const res = await getPurchaseById(purchaseId)
      return res?.purchase || res
    },
    enabled: Boolean(purchaseId),
  })

  async function handleDecision(status) {
    setDecision(status)
    try {
      await updatePurchaseStatus(purchaseId, status)
      await queryClient.invalidateQueries({ queryKey: queryKeys.incomingPurchases() })
      queryClient.invalidateQueries({ queryKey: ['purchase', purchaseId] })
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      queryClient.invalidateQueries({ queryKey: ['note'] })
      setSuccess(status === 'completed'
        ? 'Payment approved — student download access granted.'
        : 'Payment rejected — student may resubmit proof.')
    } catch (err) {
      setSuccess('')
      alert(err?.message || 'Failed to process payment.')
    } finally {
      setDecision(null)
    }
  }

  const student = purchase?.studentId || {}
  const noteDoc = purchase?.noteId || {}
  const receiptUrl = resolveAssetUrl(purchase?.receiptUrl)

  return (
    <div className="flex min-h-screen flex-col bg-surface font-body text-on-surface">
      <AppNavbar user={user} activeView="profile" onNavigate={onNavigate} onLogout={onLogout} />

      <main className="mx-auto w-full max-w-3xl flex-grow px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate?.('tutor-dashboard')}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <IconArrowLeft size={16} />
          Back to Dashboard
        </button>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-sm text-on-surface-variant">Loading payment details…</p>
          </div>
        ) : error || !purchase ? (
          <div className="rounded-xl border border-error/30 bg-error/5 p-6 text-center">
            <h2 className="font-display text-lg font-bold text-error">Purchase Not Found</h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              This payment verification link may be invalid or expired.
            </p>
          </div>
        ) : purchase.status !== 'pending' ? (
          <div className="rounded-xl border border-surface-variant bg-surface-lowest p-6 text-center">
            <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
              purchase.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
            }`}>
              {purchase.status === 'completed' ? <IconCircleCheckFilled size={24} /> : <IconX size={24} />}
            </div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              {purchase.status === 'completed' ? 'Payment Already Approved' : 'Payment Already Rejected'}
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              This payment was {purchase.status === 'completed' ? 'verified' : 'rejected'} on{' '}
              {purchase.reviewedAt ? new Date(purchase.reviewedAt).toLocaleDateString() : 'a previous date'}.
            </p>
            <button
              type="button"
              onClick={() => onNavigate?.('tutor-dashboard')}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container transition-colors cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        ) : (
          <>
            {success && (
              <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {success}
              </div>
            )}

            <div className="rounded-xl border border-surface-variant bg-surface-lowest p-6 shadow-level-1">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h1 className="font-display text-xl font-bold text-primary sm:text-2xl">
                    Payment Verification
                  </h1>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    Review the payment proof below and approve or reject.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-secondary-container/15 px-3 py-1.5 text-sm font-extrabold text-secondary">
                  {purchase.price ?? noteDoc.price ?? '—'} ETB
                </span>
              </div>

              {/* Student & Note Info */}
              <div className="grid gap-4 sm:grid-cols-2 mb-5">
                <div className="rounded-lg border border-surface-variant bg-surface-low p-4">
                  <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Student</h3>
                  <p className="text-sm font-semibold text-on-surface">{student.name || 'Unknown'}</p>
                  <p className="text-xs text-on-surface-variant">{student.email || ''}</p>
                  {student.university && (
                    <p className="text-xs text-on-surface-variant mt-0.5">{student.university}</p>
                  )}
                </div>
                <div className="rounded-lg border border-surface-variant bg-surface-low p-4">
                  <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Note Material</h3>
                  <p className="text-sm font-semibold text-on-surface">{noteDoc.title || 'Untitled'}</p>
                  <p className="text-xs text-on-surface-variant">{noteDoc.course || ''}</p>
                </div>
              </div>

              {/* Payment Details */}
              <div className="rounded-lg border border-surface-variant bg-surface-low p-4 mb-5">
                <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-3">Payment Details</h3>
                <dl className="grid gap-2 sm:grid-cols-2 text-sm">
                  <div>
                    <dt className="text-on-surface-variant">Method</dt>
                    <dd className="font-semibold text-on-surface">{purchase.paymentMethod?.toUpperCase() || 'Transfer'}</dd>
                  </div>
                  <div>
                    <dt className="text-on-surface-variant">Transaction Ref</dt>
                    <dd className="font-mono font-semibold text-on-surface">{purchase.transactionRef || '—'}</dd>
                  </div>
                  {purchase.payerName && (
                    <div>
                      <dt className="text-on-surface-variant">Payer Name</dt>
                      <dd className="font-semibold text-on-surface">{purchase.payerName}</dd>
                    </div>
                  )}
                  {purchase.payerPhone && (
                    <div>
                      <dt className="text-on-surface-variant">Payer Phone</dt>
                      <dd className="font-semibold text-on-surface">{purchase.payerPhone}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-on-surface-variant">Submitted</dt>
                    <dd className="font-semibold text-on-surface">
                      {purchase.createdAt ? new Date(purchase.createdAt).toLocaleString() : '—'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Receipt Proof */}
              {receiptUrl && (
                <div className="mb-5">
                  <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                    Payment Receipt Proof
                  </h3>
                  <a
                    href={receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline cursor-pointer mb-3"
                  >
                    <IconReceipt size={16} />
                    Open full receipt in new tab
                  </a>
                  <div className="rounded-lg border border-surface-variant overflow-hidden bg-black/5">
                    <img
                      src={receiptUrl}
                      alt="Payment receipt screenshot"
                      className="w-full h-auto max-h-96 object-contain"
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  </div>
                </div>
              )}

              {/* Status indicator */}
              <div className="flex items-center gap-2 mb-5 text-xs font-semibold text-amber-600 dark:text-amber-300">
                <IconClock size={14} />
                Awaiting your review — submitted {purchase.createdAt ? new Date(purchase.createdAt).toLocaleDateString() : ''}
              </div>

              {/* Approve / Reject Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-surface-variant">
                <button
                  type="button"
                  disabled={Boolean(decision)}
                  onClick={() => handleDecision('failed')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-error/40 px-4 py-2.5 text-sm font-bold text-error hover:bg-error/10 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <IconX size={15} />
                  Reject Payment
                </button>
                <button
                  type="button"
                  disabled={Boolean(decision)}
                  onClick={() => handleDecision('completed')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <IconCircleCheckFilled size={15} />
                  {decision === 'completed' ? 'Approving…' : 'Approve & Unlock'}
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer onNavigate={onNavigate} user={user} />
    </div>
  )
}
