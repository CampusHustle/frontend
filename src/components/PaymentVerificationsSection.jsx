import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  IconCircleCheckFilled,
  IconClock,
  IconReceipt,
  IconRefresh,
  IconX,
} from '@tabler/icons-react'
import { getIncomingPurchases, updatePurchaseStatus } from '../api/noteApi.js'
import { API_BASE_URL } from '../config/env.js'
import { queryKeys } from '../api/queryClient.js'

function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) return url
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

/**
 * Tutor-facing queue of manual payment confirmations submitted for this
 * tutor's notes. Approving grants the student download access server-side;
 * rejecting lets the student resubmit corrected proof.
 */
export default function PaymentVerificationsSection() {
  const queryClient = useQueryClient()
  const { data: purchases = [], isLoading, refetch } = useQuery({
    queryKey: queryKeys.incomingPurchases(),
    queryFn: async () => {
      const list = await getIncomingPurchases({ status: 'pending' })
      return Array.isArray(list) ? list : []
    },
  })
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  async function handleDecision(purchaseId, status) {
    setBusyId(purchaseId)
    setActionError('')
    try {
      await updatePurchaseStatus(purchaseId, status)
      // Refresh the queue and everything affected by the unlock decision
      await queryClient.invalidateQueries({ queryKey: queryKeys.incomingPurchases() })
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      queryClient.invalidateQueries({ queryKey: ['note'] })
    } catch (err) {
      setActionError(err?.message || 'Could not process this payment. Try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleRefresh() {
    setActionError('')
    await refetch()
  }

  return (
    <section className="rounded-xl border border-surface-variant bg-surface-lowest p-5 shadow-level-1" data-testid="payment-verifications">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-container/20 text-amber-500">
            <IconReceipt size={18} />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-primary">Purchase Requests</h3>
            <p className="text-xs text-on-surface-variant">Manual transfers students sent for your notes</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh verification queue"
          className="rounded-lg border border-surface-variant p-2 text-on-surface-variant hover:text-primary hover:border-primary transition-colors cursor-pointer"
        >
          <IconRefresh size={14} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {actionError && (
        <p className="mb-3 rounded-lg bg-error/10 border border-error/20 px-3 py-2 text-xs font-semibold text-error">{actionError}</p>
      )}

      {isLoading ? (
        <p className="text-xs text-on-surface-variant py-4 text-center">Loading pending payments…</p>
      ) : purchases.length === 0 ? (
        <p className="text-xs text-on-surface-variant py-4 text-center">No payment confirmations waiting for review.</p>
      ) : (
        <ul className="space-y-3">
          {purchases.map((purchase) => {
            const key = purchase._id || purchase.id
            const student = purchase.studentId || {}
            const noteDoc = purchase.noteId || {}
            const receiptUrl = resolveAssetUrl(purchase.receiptUrl)
            const isBusy = busyId === key
            return (
              <li key={key} className="rounded-xl border border-surface-variant bg-surface-low p-3.5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">{noteDoc.title || 'Untitled Note'}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {student.name || 'Student'} · {purchase.paymentMethod?.toUpperCase() || 'Transfer'} · Ref{' '}
                      <span className="font-mono font-semibold text-on-surface">{purchase.transactionRef}</span>
                    </p>
                    {purchase.payerName && (
                      <p className="text-[11px] text-outline mt-0.5">Payer: {purchase.payerName}{purchase.payerPhone ? ` · ${purchase.payerPhone}` : ''}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary-container/15 px-2.5 py-1 text-xs font-extrabold text-secondary">
                    {purchase.price ?? noteDoc.price ?? '—'} ETB
                  </span>
                </div>

                {receiptUrl && (
                  <a
                    href={receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`receipt-link-${key}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
                  >
                    <IconReceipt size={14} />
                    View Payment Receipt Proof
                  </a>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    <IconClock size={13} />
                    Submitted {new Date(purchase.createdAt).toLocaleDateString()} — awaiting your review
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDecision(key, 'failed')}
                      data-testid={`reject-purchase-${key}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-error/40 px-3 py-1.5 text-xs font-bold text-error hover:bg-error/10 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <IconX size={13} />
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDecision(key, 'completed')}
                      data-testid={`approve-purchase-${key}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <IconCircleCheckFilled size={13} />
                      {isBusy ? 'Processing…' : 'Approve & Unlock'}
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
