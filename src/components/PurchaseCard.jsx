import {
  IconBolt,
  IconDownload,
  IconFileText,
  IconShieldCheck,
  IconCheck,
  IconClock,
} from '@tabler/icons-react'

export default function PurchaseCard({ note, handleMakePayment }) {
  const isFree = note.isFree || note.price === 0 || note.priceEtb === 0
  const hasAccess = note.hasAccess || isFree
  const isPending = !hasAccess && !isFree && note.purchaseStatus === 'pending'

  const handleDownload = () => {
    if (note.fileUrl) {
      window.open(note.fileUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="w-full flex flex-col justify-between rounded-2xl border border-surface-variant bg-surface-lowest p-4 sm:p-5 shadow-level-1 space-y-4">
      {/* Price Row */}
      <div className="flex flex-wrap items-center justify-between border-b border-surface-variant pb-3 gap-2">
        <div>
          <p className="text-[10px] sm:text-[11px] uppercase font-bold tracking-wider text-outline">
            {isFree ? 'Resource Type' : 'Total Price'}
          </p>
          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-primary font-display tracking-tight">
              {isFree ? 'Free' : `${note.priceEtb || note.price || 150} ETB`}
            </span>
            {hasAccess && !isFree && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                <IconCheck size={12} />
                <span>Unlocked</span>
              </span>
            )}
          </div>
        </div>
        <span className="rounded-lg bg-surface-container px-3 py-1 text-[10px] sm:text-xs font-semibold text-on-surface-variant border border-surface-variant">
          {isFree ? 'Open Access' : 'Digital PDF'}
        </span>
      </div>

      {/* Note Specs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center text-xs">
        <div className="rounded-xl bg-surface-low p-2 border border-surface-variant flex flex-col items-center justify-center">
          <span className="text-[10px] text-outline block font-medium">Format</span>
          <strong className="text-on-surface font-semibold text-[10px] sm:text-xs mt-0.5 block break-words w-full">{note.format}</strong>
        </div>
        <div className="rounded-xl bg-surface-low p-2 border border-surface-variant flex flex-col items-center justify-center">
          <span className="text-[10px] text-outline block font-medium">Pages</span>
          <strong className="text-on-surface font-semibold text-[10px] sm:text-xs mt-0.5 block break-words w-full">{note.length}</strong>
        </div>
        <div className="rounded-xl bg-surface-low p-2 border border-surface-variant flex flex-col items-center justify-center">
          <span className="text-[10px] text-outline block font-medium">Downloads</span>
          <strong className="text-on-surface font-semibold text-[10px] sm:text-xs mt-0.5 block break-words w-full">{note.sales}</strong>
        </div>
      </div>

      {/* Description */}
      <div className="text-[11px] sm:text-xs text-on-surface-variant leading-relaxed bg-surface-low p-3 rounded-xl border border-surface-variant">
        <p className="font-semibold text-on-surface mb-1 flex items-center gap-1">
          <IconFileText size={14} className="text-amber-500" />
          <span>About these notes</span>
        </p>
        <p className="line-clamp-3 sm:line-clamp-2">{note.description}</p>
      </div>

      {/* Action Button: Download if unlocked/free, under-review banner if pending, Buy Note if paid and locked */}
      {hasAccess ? (
        <button
          type="button"
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-level-1 hover:bg-emerald-700 hover:shadow-level-2 transition-all active:scale-95 cursor-pointer font-display"
        >
          <IconDownload size={18} />
          <span>{isFree ? 'Download Free Notes' : 'Download / View Full Notes'}</span>
        </button>
      ) : isPending ? (
        <div
          data-testid="purchase-pending-banner"
          className="w-full space-y-2"
        >
          <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 py-3 sm:py-3.5 px-4 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-300">
            <IconClock size={18} className="animate-pulse shrink-0" />
            <span>Payment Under Review</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-on-surface-variant text-center leading-relaxed">
            The tutor will verify your transfer shortly. You&apos;ll get a notification once the note unlocks.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleMakePayment}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-secondary-container py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-on-secondary-container shadow-level-1 hover:brightness-105 hover:shadow-level-2 transition-all active:scale-95 cursor-pointer font-display"
        >
          <IconBolt size={18} />
          <span>Buy Note ({note.priceEtb || note.price || 150} ETB)</span>
        </button>
      )}

      <p className="text-[10px] sm:text-[11px] text-outline flex flex-wrap items-center justify-center gap-1 text-center">
        <IconShieldCheck size={14} className="text-emerald-500 shrink-0" />
        <span>{isFree ? 'Verified Free Resource' : 'Verified Telebirr, CBE & BOA manual unlock'}</span>
      </p>
    </div>
  )
}
