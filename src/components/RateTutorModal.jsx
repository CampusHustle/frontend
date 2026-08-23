import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { IconStar, IconStarFilled, IconX } from '@tabler/icons-react'
import { createReview, getBookingReview } from '../api/reviewApi.js'

const RATING_AXES = [
  { key: 'knowledge', label: 'Subject Knowledge' },
  { key: 'communication', label: 'Communication' },
  { key: 'punctuality', label: 'Punctuality' },
]

function StarRow({ label, value, onChange, disabled }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold text-on-surface">{label}</span>
      <div className="flex gap-0.5" role="radiogroup" aria-label={`${label} rating`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= value
          const Icon = filled ? IconStarFilled : IconStar
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              disabled={disabled}
              onClick={() => onChange(star)}
              className={`transition-transform ${disabled ? '' : 'hover:scale-110 cursor-pointer'} ${filled ? 'text-amber-400' : 'text-outline/50'}`}
            >
              <Icon size={22} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function RateTutorModal({ booking, tutorName, isOpen, onClose, onSubmitted }) {
  // Unmounting on close (parent returns null) resets all form state naturally
  if (!isOpen || !booking) return null
  return <RateTutorModalInner booking={booking} tutorName={tutorName} onClose={onClose} onSubmitted={onSubmitted} />
}

function RateTutorModalInner({ booking, tutorName, onClose, onSubmitted }) {
  const [ratings, setRatings] = useState({ knowledge: 0, communication: 0, punctuality: 0 })
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const queryClient = useQueryClient()

  const { data: existing, isLoading: checking } = useQuery({
    queryKey: ['reviews', 'booking', booking?.id],
    queryFn: async () => {
      const res = await getBookingReview(booking.id)
      return { exists: Boolean(res?.exists), review: res?.review || null }
    },
    staleTime: Infinity,
  })

  const alreadyRated = existing?.exists

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!booking) return
    if (Object.values(ratings).some((v) => v === 0)) {
      setError('Please rate all three categories.')
      return
    }

    setIsSubmitting(true)
    try {
      await createReview({
        bookingId: booking.id,
        rating: ratings,
        comment: comment.trim() || undefined,
      })
      setSuccess(true)
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
      onSubmitted?.()
      setTimeout(onClose, 1800)
    } catch (err) {
      const msg = err?.message || ''
      if (msg.toLowerCase().includes('already')) {
        setError('You already reviewed this session.')
      } else {
        setError(msg || 'Failed to submit review. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass =
    'w-full rounded-lg border border-surface-variant bg-surface-low px-3.5 py-2 text-sm text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'

  const starsOf = (r) =>
    RATING_AXES.map(({ key }) => ({ key, value: r?.[key] ?? 0 }))

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-tutor-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-50/75 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-surface-variant bg-surface-lowest p-6 shadow-level-3 dark:border-white/10 dark:bg-surface">
        <div className="flex items-start justify-between pb-4">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-container/30 text-amber-500">
              <IconStarFilled size={18} />
            </span>
            <div>
              <h2 id="rate-tutor-title" className="font-display text-lg font-bold text-primary">
                {alreadyRated ? 'Your Review' : 'Rate Your Session'}
              </h2>
              <p className="text-xs text-on-surface-variant">
                {checking ? 'Checking…' : alreadyRated ? `Feedback for ${tutorName}.` : `How was your session with ${tutorName}?`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="inline-flex size-8 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-high hover:text-on-surface cursor-pointer"
          >
            <IconX size={18} />
          </button>
        </div>

        {checking ? (
          <div className="space-y-3 py-2" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 animate-pulse rounded-lg bg-surface-high" />
            ))}
          </div>
        ) : alreadyRated && !success ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-secondary-container/40 bg-secondary-container/20 p-4 space-y-2">
              {starsOf(existing.review?.rating).map(({ key, value }) => {
                const axisLabel = RATING_AXES.find((a) => a.key === key)?.label
                return (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface">{axisLabel}</span>
                    <span className="flex gap-0.5 text-amber-400" aria-label={`${value} of 5`}>
                      {[1, 2, 3, 4, 5].map((s) => {
                        const Filled = s <= Math.round(value) ? IconStarFilled : IconStar
                        return <Filled key={s} size={16} />
                      })}
                    </span>
                  </div>
                )
              })}
              {existing.review?.comment && (
                <p className="border-t border-secondary-container/40 pt-2 text-xs italic text-on-surface-variant">
                  “{existing.review.comment}”
                </p>
              )}
            </div>
            <p className="text-center text-[11px] font-medium text-on-surface-variant">
              You've already rated this session — one review per booking.
            </p>
          </div>
        ) : success ? (
          <p className="rounded-lg bg-secondary-container/40 px-4 py-3 text-sm font-semibold text-on-secondary-container text-center">
            Thanks! Your review was submitted.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3 rounded-xl border border-surface-variant bg-surface-low p-4">
              {RATING_AXES.map(({ key, label }) => (
                <StarRow
                  key={key}
                  label={label}
                  value={ratings[key]}
                  disabled={isSubmitting}
                  onChange={(v) => setRatings((prev) => ({ ...prev, [key]: v }))}
                />
              ))}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="rt-comment" className="text-xs font-semibold text-on-surface">
                Review <span className="font-normal text-on-surface-variant">(optional)</span>
              </label>
              <textarea
                id="rt-comment"
                rows={3}
                maxLength={500}
                className={fieldClass}
                placeholder={`What stood out about ${tutorName}?`}
                value={comment}
                disabled={isSubmitting}
                onChange={(e) => setComment(e.target.value)}
              />
              <span className="self-end text-[10px] text-outline">{comment.length}/500</span>
            </div>

            {error && (
              <p role="alert" className="text-[11px] font-medium text-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary shadow-level-1 transition-all hover:bg-primary-container active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <IconStarFilled size={15} className="animate-pulse" />}
              {isSubmitting ? 'Submitting…' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
