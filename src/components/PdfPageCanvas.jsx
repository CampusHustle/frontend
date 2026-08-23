import { useEffect, useRef, useState } from 'react'

/**
 * Renders a specific page of a PDF document on an HTML5 canvas using PDF.js.
 * This guarantees in-browser visual display without triggering file downloads.
 */
export default function PdfPageCanvas({
  url,
  pageNumber = 1,
  scale = 1.2,
  className = '',
  onNumPagesReady,
}) {
  const canvasRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let isCancelled = false

    async function ensurePdfJsLoaded() {
      if (window.pdfjsLib) return window.pdfjsLib

      return new Promise((resolve, reject) => {
        const existingScript = document.querySelector('script[src*="pdf.min.js"]')
        if (existingScript) {
          existingScript.addEventListener('load', () => {
            if (window.pdfjsLib) {
              window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
              resolve(window.pdfjsLib)
            } else {
              reject(new Error('PDF.js not found'))
            }
          })
          return
        }

        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
        script.async = true
        script.onload = () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
            resolve(window.pdfjsLib)
          } else {
            reject(new Error('PDF.js failed to load'))
          }
        }
        script.onerror = () => reject(new Error('Network error loading PDF.js'))
        document.head.appendChild(script)
      })
    }

    async function renderPage() {
      if (!url) {
        setLoading(false)
        return
      }

      setLoading(true)
      setLoadError(false)

      try {
        const pdfjs = await ensurePdfJsLoaded()
        if (isCancelled) return

        const loadingTask = pdfjs.getDocument({
          url,
          withCredentials: false,
        })
        const pdf = await loadingTask.promise
        if (isCancelled) return

        if (typeof onNumPagesReady === 'function') {
          onNumPagesReady(pdf.numPages)
        }

        const targetPage = Math.min(Math.max(1, pageNumber), pdf.numPages)
        const page = await pdf.getPage(targetPage)
        if (isCancelled) return

        const viewport = page.getViewport({ scale })
        const canvas = canvasRef.current
        if (!canvas) return

        const context = canvas.getContext('2d')
        canvas.height = viewport.height
        canvas.width = viewport.width

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        }

        await page.render(renderContext).promise
        if (!isCancelled) setLoading(false)
      } catch (err) {
        console.warn('[PdfPageCanvas]:', err?.message)
        if (!isCancelled) {
          setLoadError(true)
          setLoading(false)
        }
      }
    }

    renderPage()

    return () => {
      isCancelled = true
    }
  }, [url, pageNumber, scale, onNumPagesReady])

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-lowest/85 backdrop-blur-xs z-10">
          <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent mb-2" />
          <span className="text-[11px] font-medium text-on-surface-variant">Rendering note page {pageNumber}...</span>
        </div>
      )}

      {loadError ? (
        <div className="flex flex-col items-center justify-center p-6 text-center text-on-surface-variant">
          <div className="rounded-full bg-primary/10 p-3 text-primary mb-2">
            📄
          </div>
          <p className="text-xs font-semibold text-primary">PDF Preview</p>
          <p className="text-[11px] text-on-surface-variant mt-0.5">Sample page {pageNumber}</p>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="max-h-full max-w-full object-contain rounded-lg shadow-sm transition-transform duration-200"
        />
      )}
    </div>
  )
}
