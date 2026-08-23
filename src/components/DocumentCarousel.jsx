import { useState } from 'react'
import {
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheckFilled,
  IconClock,
  IconEye,
  IconX,
  IconZoomIn,
  IconDownload,
  IconBolt,
  IconFileText,
} from '@tabler/icons-react'
import PdfPageCanvas from './PdfPageCanvas.jsx'

export default function DocumentCarousel({ note, handleMakePayment }) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  const slides = Array.isArray(note?.previewSlides) && note.previewSlides.length > 0
    ? note.previewSlides
    : [{ id: 1, title: note?.title || 'Note Overview', url: note?.coverImage || note?.fileUrl || '' }]

  const nextSlide = () => {
    if (slides.length <= 1) return
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  }

  const prevSlide = () => {
    if (slides.length <= 1) return
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  const activeSlideData = slides[currentSlide] || slides[0]
  const isFree = note?.isFree || note?.price === 0 || note?.priceEtb === 0
  const hasAccess = note?.hasAccess || isFree

  const handleDownload = () => {
    if (note?.fileUrl) {
      window.open(note.fileUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="flex w-full flex-col gap-3 lg:col-span-7">
      {/* Title & Page Badge */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-primary font-display leading-snug">
          {note.title}
        </h1>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[10px] sm:text-xs font-bold text-on-surface-variant shrink-0 border border-surface-variant">
            {activeSlideData?.isCover
              ? 'Cover Page'
              : (slides.length === 1 ? 'Preview Page 1' : `Preview Page ${currentSlide + 1} of ${slides.length}`)}
          </span>
          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="rounded-full bg-primary/10 px-3 py-0.5 text-[10px] sm:text-xs font-bold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
          >
            Show Preview Page
          </button>
        </div>
      </div>

      {/* Slide Viewer Card */}
      <div className="group relative flex-1 w-full min-h-[250px] sm:min-h-[350px] aspect-video sm:aspect-auto overflow-hidden rounded-2xl border border-surface-variant bg-surface-lowest shadow-level-1 flex items-center justify-center">
        {activeSlideData?.isPdf ? (
          <div
            onClick={() => setIsPreviewModalOpen(true)}
            className="h-full w-full flex items-center justify-center bg-surface-low cursor-pointer p-2"
          >
            <PdfPageCanvas
              url={activeSlideData.url}
              pageNumber={activeSlideData.pageNumber || currentSlide + 1}
              scale={1.2}
              className="max-h-full max-w-full"
              onNumPagesReady={() => {}}
            />
          </div>
        ) : activeSlideData?.url ? (
          <img
            key={activeSlideData.id || currentSlide}
            src={activeSlideData.url}
            alt={activeSlideData.title}
            onClick={() => setIsPreviewModalOpen(true)}
            className="h-full w-full object-contain bg-surface-low cursor-pointer transition-all duration-300 hover:scale-[1.01]"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/5 via-surface-container to-secondary/5 text-primary text-center">
            <IconFileText size={64} className="opacity-40 mb-3" />
            <p className="font-display font-bold text-base">{note.title}</p>
            <p className="text-xs text-on-surface-variant mt-1">{note.course} · {note.format}</p>
          </div>
        )}

        {/* Navigation Left Arrow (only if > 1 slide) */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous sample slide"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/60 text-white shadow-lg backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 active:scale-95 cursor-pointer z-10"
          >
            <IconChevronLeft size={20} />
          </button>
        )}

        {/* Navigation Right Arrow (only if > 1 slide) */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next sample slide"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/60 text-white shadow-lg backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 active:scale-95 cursor-pointer z-10"
          >
            <IconChevronRight size={20} />
          </button>
        )}

        {/* Bottom Slide Info & Interactive Dots */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 z-10">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-white text-[10px] sm:text-xs font-medium backdrop-blur-md bg-black/50 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/20 truncate max-w-[180px] sm:max-w-xs">
              <IconEye size={14} className="text-amber-400 shrink-0" />
              <span className="truncate">{activeSlideData.title}</span>
            </div>

            {/* Clickable Slide Dots (only if > 1 slide) */}
            {slides.length > 1 && (
              <div className="flex items-center gap-1.5">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id || idx}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 sm:h-2.5 rounded-full transition-all cursor-pointer ${
                      currentSlide === idx
                        ? 'w-5 sm:w-6 bg-amber-400 shadow-sm'
                        : 'w-2 sm:w-2.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="rounded-full bg-secondary-container px-3 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-bold text-on-secondary-container shadow-sm hover:brightness-105 transition-all active:scale-95 shrink-0 cursor-pointer flex items-center gap-1"
          >
            <IconZoomIn size={14} />
            <span>Show Full Preview</span>
          </button>
        </div>
      </div>

      {/* Highlights Chips Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
        {note.whatsInside.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 rounded-xl border border-surface-variant bg-surface-lowest p-2.5 sm:p-2 text-xs sm:text-[11px] font-medium text-on-surface-variant shadow-2xs"
          >
            <IconCircleCheckFilled size={14} className="shrink-0 text-amber-400" />
            <span className="break-words text-on-surface">{item}</span>
          </div>
        ))}
      </div>

      {/* High-Resolution Fullscreen Preview Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
          <div className="relative flex flex-col w-full max-w-5xl max-h-[90vh] bg-surface-lowest rounded-2xl overflow-hidden shadow-2xl border border-surface-variant">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-variant bg-surface-low">
              <div>
                <p className="font-display font-bold text-base sm:text-lg text-primary truncate max-w-md sm:max-w-xl">
                  {note.title} — {activeSlideData.title}
                </p>
                <p className="text-xs text-on-surface-variant">
                  {activeSlideData?.isCover
                    ? 'Cover Page'
                    : (slides.length === 1 ? 'Preview Page 1' : `Preview Page ${currentSlide + 1} of ${slides.length}`)} · {note.course}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomLevel((prev) => (prev === 1 ? 1.5 : 1))}
                  className="rounded-lg border border-surface-variant p-2 text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
                  title="Toggle Zoom"
                >
                  <IconZoomIn size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPreviewModalOpen(false)
                    setZoomLevel(1)
                  }}
                  className="rounded-lg border border-surface-variant p-2 text-on-surface hover:bg-surface-high transition-colors cursor-pointer"
                  title="Close Preview"
                >
                  <IconX size={18} />
                </button>
              </div>
            </div>

            {/* Modal Content / Preview Area */}
            <div className="relative flex-1 overflow-auto p-4 flex items-center justify-center bg-surface-container/30 min-h-[400px]">
              {activeSlideData?.isPdf ? (
                <div className="w-full flex items-center justify-center p-2">
                  <PdfPageCanvas
                    url={activeSlideData.url}
                    pageNumber={activeSlideData.pageNumber || currentSlide + 1}
                    scale={zoomLevel === 1 ? 1.5 : 2.2}
                    className="max-h-[65vh] max-w-full"
                  />
                </div>
              ) : activeSlideData?.url ? (
                <img
                  src={activeSlideData.url}
                  alt={activeSlideData.title}
                  style={{ transform: `scale(${zoomLevel})` }}
                  className="max-h-[65vh] max-w-full object-contain rounded-lg shadow-md transition-transform duration-200"
                />
              ) : (
                <div className="text-center p-8 text-on-surface-variant">
                  <IconFileText size={64} className="mx-auto text-primary/40 mb-3" />
                  <p className="font-bold text-primary">No preview image provided for this note.</p>
                  <p className="text-xs mt-1">You can download or view the full document below.</p>
                </div>
              )}

              {/* Modal Previous Arrow */}
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white shadow-lg backdrop-blur-sm hover:bg-black/80 transition-all cursor-pointer"
                >
                  <IconChevronLeft size={24} />
                </button>
              )}

              {/* Modal Next Arrow */}
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white shadow-lg backdrop-blur-sm hover:bg-black/80 transition-all cursor-pointer"
                >
                  <IconChevronRight size={24} />
                </button>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between px-6 py-3 border-t border-surface-variant bg-surface-low gap-3">
              {/* Thumbnail strip if > 1 slide */}
              {slides.length > 1 ? (
                <div className="flex items-center gap-2 overflow-x-auto max-w-xs sm:max-w-md py-1">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      className={`relative h-12 w-10 rounded border overflow-hidden shrink-0 transition-all cursor-pointer ${
                        currentSlide === idx ? 'border-primary ring-2 ring-primary/40' : 'border-surface-variant opacity-60 hover:opacity-100'
                      }`}
                    >
                      {s.url ? (
                        <img src={s.url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full bg-surface-container flex items-center justify-center text-[10px]">
                          {s.isCover ? 'Cover' : idx + 1}
                        </div>
                      )}
                      {s.isCover && (
                        <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] text-white text-center py-0.2">
                          Cover
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-on-surface-variant">
                  {isFree ? 'Free Open Access Document' : 'Sample preview page'}
                </div>
              )}

              <div className="flex items-center gap-3 ml-auto">
                {hasAccess ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <IconDownload size={16} />
                    <span>Download Full Note</span>
                  </button>
                ) : note?.purchaseStatus === 'pending' ? (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                    <IconClock size={16} className="animate-pulse" />
                    <span>Payment Under Review</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewModalOpen(false)
                      handleMakePayment()
                    }}
                    className="flex items-center gap-2 rounded-xl bg-secondary-container px-5 py-2.5 text-xs font-bold text-on-secondary-container shadow-sm hover:brightness-105 transition-colors cursor-pointer"
                  >
                    <IconBolt size={16} />
                    <span>Unlock Full Document ({note.priceEtb || note.price || 150} ETB)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
