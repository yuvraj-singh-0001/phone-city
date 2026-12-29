import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const DETECT_SUGGESTIONS = [
  'iPhone 15 Pro',
  'Galaxy S24 Ultra',
  'OnePlus 13',
  'vivo X200',
]

export function CameraScanModal({ open, lang = 'en', activeService = 'sell', onClose, onResult }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [camState, setCamState] = useState('starting') // 'live' | 'captured' | 'fallback'
  const [snapshot, setSnapshot] = useState('')
  const [customQuery, setCustomQuery] = useState('')

  const accentGrad =
    activeService === 'buy'
      ? 'from-[#9D174D] to-[#DB2777]'
      : activeService === 'repair'
        ? 'from-[#0E7490] to-[#06B6D4]'
        : activeService === 'warranty'
          ? 'from-[#064E3B] to-[#0D9488]'
          : 'from-[#5E22B8] to-[#7C3AED]'

  const stopCamera = () => {
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (!open) {
      stopCamera()
      setSnapshot('')
      setCustomQuery('')
      setCamState('starting')
      return
    }

    let cancelled = false
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) setCamState('fallback')
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setCamState('live')
      } catch {
        if (!cancelled) setCamState('fallback')
      }
    }
    start()

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
      stopCamera()
    }
  }, [open])

  const handleCapture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    setSnapshot(canvas.toDataURL('image/jpeg', 0.82))
    stopCamera()
    setCamState('captured')
  }

  const handleFilePick = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopCamera()
        setSnapshot(reader.result)
        setCamState('captured')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSelectModel = (modelName) => {
    stopCamera()
    onResult?.(modelName)
    onClose?.()
  }

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-slate-950 text-white shadow-2xl ring-1 ring-white/15"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h3 className="text-[15px] font-black">
              📷 {lang === 'hi' ? 'फ़ोन स्कैन कैमरा' : 'Phone Scan Camera'}
            </h3>
            <p className="text-[10.5px] font-medium text-slate-300">
              {camState === 'live'
                ? 'Point camera at phone & capture'
                : camState === 'captured'
                  ? 'Photo captured — pick your model below'
                  : 'Use camera app or upload a photo'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white hover:bg-white/25"
          >
            ✕
          </button>
        </div>

        {/* Camera Viewport */}
        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-black">
          <canvas ref={canvasRef} className="hidden" />

          {camState === 'live' && (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {/* Scanning Viewfinder Brackets */}
              <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/40">
                <span className="absolute -top-0.5 -left-0.5 h-6 w-6 rounded-tl-xl border-t-4 border-l-4 border-amber-300" />
                <span className="absolute -top-0.5 -right-0.5 h-6 w-6 rounded-tr-xl border-t-4 border-r-4 border-amber-300" />
                <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-xl border-b-4 border-l-4 border-amber-300" />
                <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-xl border-b-4 border-r-4 border-amber-300" />
                <span className="absolute inset-x-2 top-1/2 h-0.5 animate-pulse bg-amber-300 shadow-[0_0_12px_#FCD34D]" />
              </div>
            </>
          )}

          {camState === 'captured' && snapshot && (
            <img src={snapshot} alt="Captured phone" className="h-full w-full object-contain bg-slate-900" />
          )}

          {(camState === 'starting' || camState === 'fallback') && (
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-3xl">
                📷
              </span>
              <p className="text-xs font-semibold text-slate-200">
                {camState === 'starting'
                  ? 'Opening camera...'
                  : 'Camera preview unavailable — tap below to open your phone camera or pick a photo.'}
              </p>
              <label className={`cursor-pointer rounded-xl bg-gradient-to-r px-4 py-2.5 text-xs font-extrabold text-white shadow-md ${accentGrad}`}>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
                📸 Open Phone Camera / Gallery
              </label>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="space-y-3 bg-slate-900 p-4">
          {camState === 'live' && (
            <div className="flex items-center justify-between gap-3">
              <label className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
                🖼️ Gallery
              </label>
              <button
                type="button"
                onClick={handleCapture}
                className={`flex-1 cursor-pointer rounded-xl bg-gradient-to-r py-3 text-sm font-black text-white shadow-lg active:scale-95 ${accentGrad}`}
              >
                ● Capture & Scan
              </button>
            </div>
          )}

          {camState === 'captured' && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold text-amber-300">
                Pick the matching model or type it below:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DETECT_SUGGESTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectModel(m)}
                    className="cursor-pointer rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/25"
                  >
                    {m}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (customQuery.trim()) handleSelectModel(customQuery.trim())
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="Type phone model name..."
                  className="min-h-[38px] flex-1 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className={`cursor-pointer rounded-xl bg-gradient-to-r px-4 text-xs font-extrabold text-white ${accentGrad}`}
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
