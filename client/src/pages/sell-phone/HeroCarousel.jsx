import { useEffect, useRef, useState } from 'react'
import { HERO_SLIDES } from '../../data/homeData'
import { TopValueBadge } from '../../components/common/PromoGraphics'

const SLIDE_COUNT = HERO_SLIDES.length
const LOOP_SLIDES = [
  { ...HERO_SLIDES[SLIDE_COUNT - 1], loopKey: 'clone-last' },
  ...HERO_SLIDES.map((s) => ({ ...s, loopKey: `real-${s.id}` })),
  { ...HERO_SLIDES[0], loopKey: 'clone-first' },
]

export function HeroCarousel({ lang, onSlideAction }) {
  const [trackIndex, setTrackIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(true)
  const touchStartX = useRef(0)
  const didSwipeRef = useRef(false)

  const activeDot = (trackIndex - 1 + SLIDE_COUNT) % SLIDE_COUNT

  const moveTrack = (nextIndex) => {
    setIsAnimating(true)
    setTrackIndex(Math.max(0, Math.min(SLIDE_COUNT + 1, nextIndex)))
  }

  const goToDot = (dotIdx) => {
    setIsAnimating(true)
    setTrackIndex(dotIdx + 1)
  }

  const handleTrackTransitionEnd = (e) => {
    if (e.target !== e.currentTarget) return
    if (trackIndex === SLIDE_COUNT + 1) {
      setIsAnimating(false)
      setTrackIndex(1)
    } else if (trackIndex === 0) {
      setIsAnimating(false)
      setTrackIndex(SLIDE_COUNT)
    }
  }

  useEffect(() => {
    if (!isAnimating) {
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsAnimating(true))
      })
      return () => cancelAnimationFrame(id)
    }
  }, [isAnimating])

  useEffect(() => {
    const timer = setInterval(() => {
      setIsAnimating(true)
      setTrackIndex((prev) => (prev >= SLIDE_COUNT + 1 ? 1 : prev + 1))
    }, 4200)
    return () => clearInterval(timer)
  }, [trackIndex])

  return (
    <section className="mx-auto w-full max-w-6xl pt-3 md:max-w-none md:pt-0">
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX
          didSwipeRef.current = false
        }}
        onTouchMove={(e) => {
          if (Math.abs(e.touches[0].clientX - touchStartX.current) > 12) {
            didSwipeRef.current = true
          }
        }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - touchStartX.current
          if (Math.abs(delta) > 40) {
            moveTrack(delta < 0 ? trackIndex + 1 : trackIndex - 1)
          }
        }}
        className="group/hero relative w-full overflow-hidden py-1 md:py-0"
      >
        {/* Desktop Prev / Next Arrow Buttons */}
        <button
          type="button"
          onClick={() => moveTrack(trackIndex - 1)}
          aria-label="Previous slide"
          className="absolute top-1/2 left-4 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/85 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95 md:flex lg:left-6"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m14.5 6.5-5.5 5.5 5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => moveTrack(trackIndex + 1)}
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/85 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95 md:flex lg:right-6"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m9.5 6.5 5.5 5.5-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div
          onTransitionEnd={handleTrackTransitionEnd}
          className={`flex will-change-transform ${
            isAnimating
              ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
              : ''
          }`}
          style={{ transform: `translateX(-${trackIndex * 100}%)` }}
        >
          {LOOP_SLIDES.map((item) => (
            <div key={item.loopKey} className="w-full shrink-0 px-3 sm:px-6 md:px-0">
              <div
                onClick={() => {
                  if (!didSwipeRef.current) onSlideAction(item)
                }}
                className={`relative flex h-[176px] w-full cursor-pointer items-stretch justify-between gap-2 overflow-hidden rounded-2xl border-2 border-amber-300/80 bg-gradient-to-br shadow-[0_8px_20px_rgba(76,29,149,0.2)] sm:h-[220px] md:h-[330px] md:rounded-none md:border-x-0 md:border-t-0 md:border-b-2 md:border-amber-300/50 md:px-16 md:shadow-none lg:h-[380px] lg:px-24 xl:h-[410px] xl:px-28 ${item.bgClass}`}
              >
                <div
                  className={`pointer-events-none absolute -right-6 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full blur-3xl sm:h-60 sm:w-60 md:right-24 md:h-80 md:w-80 lg:h-96 lg:w-96 ${item.glowClass}`}
                />
                <div className="pointer-events-none absolute top-0 left-1/3 hidden h-72 w-72 -translate-y-1/3 rounded-full bg-white/8 blur-3xl md:block" />

                <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-3.5 pr-1 sm:p-6 md:justify-center md:gap-4 md:py-8 md:pr-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-slate-900 shadow sm:px-3 sm:py-1 sm:text-xs">
                        {lang === 'en' ? item.tagEn : item.tagHi}
                      </span>
                      <span className="hidden items-center gap-1 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm md:inline-flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                        {lang === 'en' ? 'Phone City Assured' : 'फ़ोन सिटी अश्योर्ड'}
                      </span>
                    </div>

                    <h2 className="mt-2 truncate text-[18px] leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:mt-3 md:text-5xl lg:text-[56px]">
                      {lang === 'en' ? item.titleEn : item.titleHi}
                    </h2>

                    <p className="mt-0.5 text-[14px] leading-tight font-extrabold text-amber-300 sm:text-xl md:mt-2 md:text-2xl lg:text-[30px]">
                      {lang === 'en' ? item.priceEn : item.priceHi}
                    </p>

                    <p className="mt-1 line-clamp-2 text-[10px] font-medium text-white/85 sm:text-xs md:mt-2 md:max-w-xl md:text-[15px]">
                      {lang === 'en' ? item.subEn : item.subHi}
                    </p>

                    {/* Desktop-Only Value Chips so wide banner feels rich & complete */}
                    <div className="mt-3.5 hidden flex-wrap items-center gap-2 md:flex">
                      {[
                        lang === 'en' ? '✓ Free Doorstep Pickup' : '✓ फ्री डोरस्टेप पिकअप',
                        lang === 'en' ? '✓ Instant UPI Cash' : '✓ तुरंत UPI कैश',
                        lang === 'en' ? '✓ 100% Safe Data Wipe' : '✓ सुरक्षित डेटा वाइप',
                      ].map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[11.5px] font-bold text-white/95 backdrop-blur-xs lg:text-[12px]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSlideAction(item)
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r px-3 py-1.5 text-[11px] font-bold text-white shadow-lg ring-1 ring-white/25 transition hover:brightness-110 active:scale-95 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm md:px-6 md:py-3 md:text-[15px] ${item.btnClass}`}
                    >
                      <span className="text-amber-300">⚡</span>
                      <span>{lang === 'en' ? item.ctaEn : item.ctaHi}</span>
                      <span>→</span>
                    </button>
                    <span className="hidden text-[12px] font-semibold text-white/80 lg:inline">
                      {lang === 'en'
                        ? '4.8 ★ Rated • 50,000+ Phones Sold • 0% Commission'
                        : '4.8 ★ रेटिंग • 50,000+ फ़ोन बिके • 0% कमीशन'}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 flex w-[40%] shrink-0 items-center justify-center p-2.5 pr-3 sm:w-[38%] sm:p-4 sm:pr-14 md:w-[40%] md:p-6 md:pr-24 lg:w-[42%] lg:pr-28">
                  <img
                    src={item.image}
                    alt={lang === 'en' ? item.titleEn : item.titleHi}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.42)] transition-transform duration-500 hover:scale-105"
                  />
                </div>

                <div className="pointer-events-none absolute right-3 bottom-3 z-20 hidden sm:block md:right-16 md:bottom-6 lg:right-20 lg:bottom-8">
                  <TopValueBadge
                    topLabel={item.badge[0]}
                    middleLabel={item.badge[1]}
                    bottomLabel={item.badge[2]}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7 Carousel Pagination Dots */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5 px-3 md:mt-4 md:gap-2">
        {HERO_SLIDES.map((dot, idx) => (
          <button
            key={dot.id}
            type="button"
            onClick={() => goToDot(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 md:h-2 ${
              activeDot === idx
                ? 'w-6 bg-[#6D28D9] md:w-8'
                : 'w-1.5 bg-slate-300 hover:bg-purple-300 md:w-2'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
