import { useEffect, useRef, useState } from 'react'

const STEPS = [
  {
    num: '01',
    labelEn: 'STEP 1',
    labelHi: 'स्टेप 1',
    titleEn: 'Pick a Service',
    titleHi: 'सर्विस चुनें',
    descEn: 'Choose Sell, Buy, Repair or Warranty and select your phone model in seconds.',
    descHi: 'Sell, Buy, Repair या Warranty चुनें और कुछ सेकंड में अपना मॉडल सेलेक्ट करें।',
    tagEn: '~10 Seconds',
    tagHi: '~10 सेकंड',
    accentGradient: 'linear-gradient(135deg, #0D9488 0%, #2563EB 100%)',
    barToNext: 'linear-gradient(90deg, #2563EB 0%, #6366F1 100%)',
    cardCls: 'border-blue-200/80 bg-gradient-to-br from-[#F4F9FF] via-white to-white hover:shadow-[0_18px_36px_-8px_rgba(37,99,235,0.28)]',
    tagCls: 'bg-blue-50 text-blue-700 ring-blue-200/80',
    iconBg: 'bg-blue-50 text-blue-600 ring-blue-100',
    arrowColor: '#4F46E5',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor" fillOpacity="0.16" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
        <path d="m14 16.8 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: '02',
    labelEn: 'STEP 2',
    labelHi: 'स्टेप 2',
    titleEn: 'See Honest Price',
    titleHi: 'सही कीमत देखें',
    descEn: 'Get a live, transparent quote upfront — zero hidden fees or surprise cuts.',
    descHi: 'पहले ही साफ़ और असली कीमत जानें — कोई छुपा शुल्क या अचानक कटौती नहीं।',
    tagEn: '0% Hidden Fees',
    tagHi: '0% छुपा शुल्क',
    accentGradient: 'linear-gradient(135deg, #4F46E5 0%, #9333EA 100%)',
    barToNext: 'linear-gradient(90deg, #9333EA 0%, #059669 100%)',
    cardCls: 'border-violet-200/80 bg-gradient-to-br from-[#F8F5FF] via-white to-white hover:shadow-[0_18px_36px_-8px_rgba(124,58,237,0.28)]',
    tagCls: 'bg-violet-50 text-violet-700 ring-violet-200/80',
    iconBg: 'bg-violet-50 text-violet-600 ring-violet-100',
    arrowColor: '#059669',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 3l7.5 3.2v5.4c0 4.5-3 7.9-7.5 9.4-4.5-1.5-7.5-4.9-7.5-9.4V6.2L12 3Z" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
        <path d="M9.5 10h5M9.5 13h3.2a1.7 1.7 0 1 0 0-3M10.5 13l3.2 3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: '03',
    labelEn: 'STEP 3',
    labelHi: 'स्टेप 3',
    titleEn: 'Get Doorstep Help',
    titleHi: 'घर पर सर्विस पाएं',
    descEn: 'Enjoy same-day pickup, fast home repair or live warranty claim support.',
    descHi: 'उसी दिन पिकअप, तेज़ होम रिपेयर या लाइव वारंटी क्लेम सपोर्ट का लाभ उठाएं।',
    tagEn: 'Same-Day Service',
    tagHi: 'उसी दिन सर्विस',
    accentGradient: 'linear-gradient(135deg, #059669 0%, #0D9488 100%)',
    barToNext: null,
    cardCls: 'border-emerald-200/80 bg-gradient-to-br from-[#F2FDF8] via-white to-white hover:shadow-[0_18px_36px_-8px_rgba(5,150,105,0.28)]',
    tagCls: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    arrowColor: null,
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3.5 10.5 12 3.8l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19v-8.5Z" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
        <path d="m9.2 13.8 2 2 3.8-4.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

export function HowItWorksSection({ lang = 'en' }) {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const hi = lang === 'hi'

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTimeout(() => setRevealed(true), 80)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pc-how-it-works"
      className="relative w-full overflow-hidden bg-gradient-to-b from-white via-[#F9FAFC] to-white px-4 py-12 lg:px-8 lg:py-14 xl:px-14"
    >
      {/* Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-1 text-[11.5px] font-black tracking-[0.14em] text-slate-600 uppercase shadow-2xs">
          {hi ? 'सिर्फ 3 आसान स्टेप' : '3 Simple Steps'}
        </span>
        <h2
          id="pc-how-it-works"
          className="mt-2.5 text-[28px] leading-tight font-black tracking-tight text-slate-900 lg:text-[36px]"
        >
          {hi ? 'यह कैसे काम करता है?' : 'How It Works'}
        </h2>
        <p className="mt-1.5 text-[15px] font-medium text-slate-500 lg:text-[16px]">
          {hi
            ? 'बिना किसी झंझट के — चुनें, कीमत देखें और घर बैठे काम करवाएं।'
            : 'Quick, transparent & completely hassle-free from start to finish.'}
        </p>
      </div>

      {/* Connected 3-Step Horizontal Timeline + Modern Cards */}
      <div className="relative mx-auto w-full">
        {/* Top Connected Progress Rail (1 → 2 → 3) */}
        <div className="relative mb-6 hidden grid-cols-3 md:grid">
          {STEPS.map((st, idx) => {
            const nodeDelay = idx * 420
            const lineDelay = nodeDelay + 240
            return (
              <div key={st.num} className="relative flex items-center justify-center">
                {/* Thin animated connecting gradient line to next step */}
                {st.barToNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[3.5px] w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      background: st.barToNext,
                      transform: revealed ? 'translateY(-50%) scaleX(1)' : 'translateY(-50%) scaleX(0)',
                      transitionDelay: revealed ? `${lineDelay}ms` : '0ms',
                    }}
                  />
                )}

                {/* Midpoint Arrow Chevron */}
                {st.barToNext && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-full z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm transition-all duration-400"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transform: revealed
                        ? 'translate(-50%, -50%) scale(1)'
                        : 'translate(-50%, -50%) scale(0.5)',
                      transitionDelay: revealed ? `${lineDelay + 220}ms` : '0ms',
                      color: st.arrowColor,
                    }}
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m6 3.5 4.5 4.5L6 12.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}

                {/* Raised 3D Step Number Circle */}
                <div
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full p-[4px] shadow-[0_10px_24px_rgba(15,23,42,0.16)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    background: st.accentGradient,
                    opacity: revealed ? 1 : 0,
                    transform: revealed ? 'scale(1)' : 'scale(0.65)',
                    transitionDelay: revealed ? `${nodeDelay}ms` : '0ms',
                  }}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-[19px] font-black text-slate-900 shadow-[0_4px_10px_rgba(15,23,42,0.12),inset_0_2px_2px_rgba(255,255,255,1)]">
                    {st.num}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 3 Elevated Step Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {STEPS.map((st, idx) => {
            const cardDelay = idx * 420 + 180
            return (
              <article
                key={st.num}
                className={`group flex flex-col justify-between rounded-3xl border-2 p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1.5 lg:p-7 ${st.cardCls}`}
                style={{
                  opacity: revealed ? 1 : 0,
                  transform: revealed ? 'translateY(0px)' : 'translateY(18px)',
                  transitionDelay: revealed ? `${cardDelay}ms` : '0ms',
                }}
              >
                <div className="flex flex-col items-center">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-110 ${st.iconBg}`}>
                    {st.icon}
                  </div>

                  <span className={`mt-4 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase ring-1 ${st.tagCls}`}>
                    {hi ? st.labelHi : st.labelEn} • {hi ? st.tagHi : st.tagEn}
                  </span>

                  <h3 className="mt-3 text-[21px] leading-snug font-black tracking-tight text-slate-900 lg:text-[23px]">
                    {hi ? st.titleHi : st.titleEn}
                  </h3>

                  <p className="mt-2 max-w-xs text-[14.5px] leading-relaxed font-medium text-slate-600 lg:text-[15px]">
                    {hi ? st.descHi : st.descEn}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
