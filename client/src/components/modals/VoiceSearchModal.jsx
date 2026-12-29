import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const QUICK_PHRASES = [
  'iPhone 15 Pro',
  'Samsung S24 Ultra',
  'OnePlus 13',
  'vivo display',
  'iPhone battery',
]

export function VoiceSearchModal({ open, lang = 'en', activeService = 'sell', onClose, onResult }) {
  const [status, setStatus] = useState('idle') // 'listening' | 'done' | 'unsupported' | 'denied'
  const [transcript, setTranscript] = useState('')
  const recRef = useRef(null)

  const accentGrad =
    activeService === 'buy'
      ? 'from-[#9D174D] to-[#DB2777]'
      : activeService === 'repair'
        ? 'from-[#0E7490] to-[#06B6D4]'
        : activeService === 'warranty'
          ? 'from-[#064E3B] to-[#0D9488]'
          : 'from-[#5E22B8] to-[#7C3AED]'

  const startListening = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRec) {
      setStatus('unsupported')
      return
    }
    try {
      recRef.current?.abort()
    } catch {
      // ignore
    }
    const rec = new SpeechRec()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.interimResults = true
    rec.maxAlternatives = 1

    rec.onstart = () => {
      setStatus('listening')
      setTranscript('')
    }
    rec.onresult = (event) => {
      const text = Array.from(event.results)
        .map((r) => r[0]?.transcript || '')
        .join(' ')
        .trim()
      setTranscript(text)
      if (event.results[event.results.length - 1]?.isFinal && text) {
        setStatus('done')
        setTimeout(() => {
          onResult?.(text)
          onClose?.()
        }, 420)
      }
    }
    rec.onerror = (err) => {
      if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
        setStatus('denied')
      } else {
        setStatus('unsupported')
      }
    }
    rec.onend = () => {
      setStatus((prev) => (prev === 'listening' ? 'idle' : prev))
    }

    recRef.current = rec
    try {
      rec.start()
    } catch {
      setStatus('unsupported')
    }
  }

  useEffect(() => {
    if (!open) return
    startListening()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      try {
        recRef.current?.abort()
      } catch {
        // ignore
      }
    }
  }, [open, lang])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold tracking-wide text-slate-400 uppercase">
            {lang === 'hi' ? 'वॉइस सर्च' : 'Voice Search'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice search"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 hover:bg-slate-200"
          >
            ✕
          </button>
        </div>

        {/* Pulsing Mic Ring */}
        <div className="relative mx-auto mt-5 flex h-28 w-28 items-center justify-center">
          {status === 'listening' && (
            <>
              <span className={`absolute inset-0 animate-ping rounded-full bg-gradient-to-r opacity-25 ${accentGrad}`} />
              <span className={`absolute inset-3 animate-pulse rounded-full bg-gradient-to-r opacity-30 ${accentGrad}`} />
            </>
          )}
          <button
            type="button"
            onClick={startListening}
            aria-label="Tap to speak"
            className={`relative z-10 flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br text-white shadow-xl transition active:scale-95 ${accentGrad}`}
          >
            <svg viewBox="0 0 24 24" className="h-9 w-9" fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
            </svg>
          </button>
        </div>

        {/* Equalizer Wave Bars while listening */}
        {status === 'listening' && (
          <div className="mt-4 flex h-6 items-center justify-center gap-1.5">
            <span className="h-3 w-1.5 animate-bounce rounded-full bg-purple-500" />
            <span className="h-5 w-1.5 animate-bounce rounded-full bg-pink-500 [animation-delay:120ms]" />
            <span className="h-6 w-1.5 animate-bounce rounded-full bg-cyan-500 [animation-delay:240ms]" />
            <span className="h-4 w-1.5 animate-bounce rounded-full bg-amber-500 [animation-delay:360ms]" />
            <span className="h-3 w-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:180ms]" />
          </div>
        )}

        <h3 className="mt-3 text-[17px] font-black text-slate-900">
          {status === 'listening'
            ? lang === 'hi' ? 'सुन रहे हैं... बोलिए' : 'Listening... Speak now'
            : status === 'done'
              ? lang === 'hi' ? 'मिल गया!' : 'Got it!'
              : status === 'denied'
                ? lang === 'hi' ? 'माइक परमिशन बंद है' : 'Mic permission blocked'
                : lang === 'hi' ? 'बोलकर खोजें' : 'Tap mic to speak'}
        </h3>

        <p className="mt-1 min-h-[22px] text-[13.5px] font-bold text-[#6D28D9]">
          {transcript
            ? `“${transcript}”`
            : status === 'denied'
              ? lang === 'hi'
                ? 'ब्राउज़र सेटिंग में माइक Allow करें या नीचे चुनें'
                : 'Allow microphone access or pick a quick search below'
              : lang === 'hi'
                ? 'जैसे: "iPhone 15" या "vivo display"'
                : 'Try saying: “iPhone 15” or “Samsung S24”'}
        </p>

        {/* Quick Voice Search Chips */}
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {QUICK_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => {
                onResult?.(phrase)
                onClose?.()
              }}
              className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 hover:border-purple-300 hover:bg-purple-50 hover:text-[#5B21B6]"
            >
              {phrase}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
        >
          {lang === 'hi' ? 'बंद करें' : 'Cancel'}
        </button>
      </div>
    </div>,
    document.body,
  )
}
