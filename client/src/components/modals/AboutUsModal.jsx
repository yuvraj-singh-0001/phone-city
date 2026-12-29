import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import logoMascotImg from '../../assets/logo-mascot.png'
import logoFullImg from '../../assets/logo-phone-city.png'

const PILLARS = [
  {
    id: 'sell',
    titleEn: 'Sell Old Phones',
    titleHi: 'पुराना फ़ोन बेचें',
    descEn: 'Instant 60-second price quote, free doorstep pickup & zero commission payout via UPI/Cash.',
    descHi: '60 सेकंड में सटीक कीमत, फ्री डोरस्टेप पिकअप और 0% कमीशन के साथ तुरंत UPI/कैश पेमेंट।',
    tone: 'bg-violet-50/80 border-violet-100 text-violet-700',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M12 3v18M16.5 7.5c0-1.66-2.01-3-4.5-3s-4.5 1.34-4.5 3 2.01 3 4.5 3 4.5 1.34 4.5 3-2.01 3-4.5 3-4.5-1.34-4.5-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'buy',
    titleEn: 'Buy Certified Phones',
    titleHi: 'सर्टिफाइड फ़ोन खरीदें',
    descEn: '32-point quality tested smartphones, transparent grading, honest pricing & 6-month warranty.',
    descHi: '32-पॉइंट क्वालिटी चेक किए हुए स्मार्टफोन, साफ़ ग्रेडिंग, सही कीमत और 6 महीने की वारंटी।',
    tone: 'bg-rose-50/80 border-rose-100 text-rose-700',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.4" />
        <path d="M10 17.5h4M9.8 9.8l1.6 1.6 3-3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'repair',
    titleEn: 'Doorstep Repair',
    titleHi: 'डोरस्टेप रिपेयर',
    descEn: 'Screen, battery, speaker & charging fixes at your home using genuine parts with pay-after-fix.',
    descHi: 'जेनुइन पार्ट्स के साथ घर बैठे स्क्रीन, बैटरी, स्पीकर और चार्जिंग रिपेयर — काम के बाद पेमेंट।',
    tone: 'bg-sky-50/80 border-sky-100 text-sky-700',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.3 2.3-2.5-.5-.5-2.5 2.3-2.3Z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'warranty',
    titleEn: 'Smart Warranty Care',
    titleHi: 'स्मार्ट वारंटी केयर',
    descEn: 'Instant PC-WAR digital protection codes, clear coverage rules & live online claim tracking.',
    descHi: 'तुरंत PC-WAR डिजिटल वारंटी कोड, साफ़ कवरेज नियम और ऑनलाइन लाइव क्लेम ट्रैकिंग।',
    tone: 'bg-emerald-50/80 border-emerald-100 text-emerald-700',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3Z" strokeLinejoin="round" />
        <path d="m9.2 12.2 2 2 3.8-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

const STATS = [
  { value: '50,000+', labelEn: 'Devices Handled', labelHi: 'डिवाइस हैंडल' },
  { value: '4.8 ★', labelEn: 'Customer Rating', labelHi: 'ग्राहक रेटिंग' },
  { value: '60 Mins', labelEn: 'Express Visit', labelHi: 'एक्सप्रेस विज़िट' },
  { value: '6 Months', labelEn: 'Care Warranty', labelHi: 'केयर वारंटी' },
]

export function AboutUsModal({ open, lang = 'en', location = 'Delhi NCR', onClose, onNavigate }) {
  useEffect(() => {
    if (!open) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const hi = lang === 'hi'

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={hi ? 'फ़ोन सिटी के बारे में' : 'About Phone City'}
    >
      <div
        className="relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200/80 bg-[#FCFCFE] shadow-[0_24px_70px_rgba(15,23,42,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Strip — Calm, Eye-Soothing */}
        <div className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-[#F4F1FC] via-[#F8FAFC] to-[#ECFDF5] px-6 py-6 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About Us"
            className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-500 shadow-2xs transition hover:bg-slate-100 hover:text-slate-800 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white bg-white p-2 shadow-sm">
              <img src={logoMascotImg} alt="Phone City" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/85 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-indigo-700 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {hi ? 'हमारे बारे में' : 'About Phone City'}
              </span>
              <h2 className="mt-1.5 text-2xl font-black tracking-tight text-slate-800">
                {hi ? 'स्मार्टफ़ोन के लिए आपका भरोसेमंद साथी' : 'Your Trusted Smartphone Hub'}
              </h2>
              <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed font-medium text-slate-600">
                {hi
                  ? `फ़ोन सिटी (${location}) एक ऐसा प्लेटफॉर्म है जहाँ आप अपना पुराना फ़ोन बेच सकते हैं, सर्टिफाइड फ़ोन खरीद सकते हैं, डोरस्टेप रिपेयर बुक कर सकते हैं और पारदर्शी वारंटी पा सकते हैं — सब कुछ एक ही जगह।`
                  : `Phone City (${location}) brings selling, buying certified devices, doorstep repairs, and digital warranty care together under one transparent, zero-hassle roof.`}
              </p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="space-y-6 px-6 py-6 sm:px-8">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((s) => (
              <div
                key={s.labelEn}
                className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-center shadow-2xs"
              >
                <p className="text-[19px] font-black tracking-tight text-slate-800">{s.value}</p>
                <p className="mt-0.5 text-[11.5px] font-semibold text-slate-500">
                  {hi ? s.labelHi : s.labelEn}
                </p>
              </div>
            ))}
          </div>

          {/* 4 Core Pillars */}
          <div>
            <h3 className="mb-3 text-[13px] font-extrabold tracking-wide text-slate-500 uppercase">
              {hi ? 'हम क्या करते हैं' : 'What We Do'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {PILLARS.map((p) => (
                <div
                  key={p.id}
                  className="flex gap-3 rounded-2xl border border-slate-200/75 bg-white p-4 transition hover:border-slate-300"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${p.tone}`}>
                    {p.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-extrabold text-slate-800">
                      {hi ? p.titleHi : p.titleEn}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed font-medium text-slate-500">
                      {hi ? p.descHi : p.descEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trust & Contact Row */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <img src={logoFullImg} alt="Phone City" className="h-9 w-auto object-contain" />
              <div className="text-[12px] text-slate-600">
                <p className="font-extrabold text-slate-800">
                  {hi ? '100% पारदर्शी प्राइसिंग • कोई छुपा शुल्क नहीं' : '100% Transparent Pricing • No Hidden Charges'}
                </p>
                <p className="font-medium text-slate-500">
                  {hi ? 'सेवा क्षेत्र:' : 'Serving:'} {location} • support@phonecity.in
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onNavigate?.('support')
                }}
                className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-[12.5px] font-extrabold text-emerald-800 transition hover:bg-emerald-100 active:scale-95"
              >
                {hi ? 'सपोर्ट से जुड़ें' : 'Contact Support'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full bg-slate-800 px-4 py-2 text-[12.5px] font-extrabold text-white transition hover:bg-slate-900 active:scale-95"
              >
                {hi ? 'ठीक है' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
