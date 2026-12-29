import { useState } from 'react'
import { LOCATIONS } from '../../data/homeData'
import { detectCurrentLocation } from '../../data/indiaLocations'

export function LocationSheet({ open, location, detectedLocation, t, onSelect, onDetected, onClose }) {
  const [detecting, setDetecting] = useState(false)
  const [error, setError] = useState('')

  if (!open) return null

  const handleAutoDetect = async () => {
    setDetecting(true)
    setError('')
    try {
      const loc = await detectCurrentLocation()
      onDetected?.(loc)
      onClose()
    } catch {
      setError('Location detect nahi ho paya — niche se city choose karein.')
    } finally {
      setDetecting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />
        <h3 className="text-base font-extrabold text-slate-900">{t.chooseCity}</h3>

        {/* 1-Tap Live Auto-Detect Current Location */}
        <button
          type="button"
          onClick={handleAutoDetect}
          disabled={detecting}
          className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-purple-200 bg-purple-50/80 px-3.5 py-2.5 text-left transition hover:bg-purple-100/80 active:scale-[0.99] disabled:opacity-60"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">{detecting ? '⏳' : '📍'}</span>
            <div>
              <p className="text-sm font-extrabold text-[#5B21B6]">
                {detecting ? 'Detecting your location...' : 'Use My Current Location'}
              </p>
              <p className="text-[11px] font-medium text-slate-600">
                {detectedLocation?.district
                  ? `${detectedLocation.area ? `${detectedLocation.area}, ` : ''}${detectedLocation.district}${detectedLocation.pincode ? ` - ${detectedLocation.pincode}` : ''}`
                  : 'Auto-fetch State, District, Area & Pincode'}
              </p>
            </div>
          </div>
          <span className="text-sm font-black text-[#6D28D9]">›</span>
        </button>

        {error && (
          <p className="mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
            {error}
          </p>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          {LOCATIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onSelect(city)}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
                location === city
                  ? 'border-[#6D28D9] bg-purple-50 text-[#6D28D9]'
                  : 'border-slate-200 text-slate-700 hover:border-purple-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
