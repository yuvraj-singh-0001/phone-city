import { useEffect, useState } from 'react'
import { BRANDS } from '../../data/homeData'
import { ConnectedServicesFlow } from './ConnectedServicesFlow'
import { HowItWorksSection } from './HowItWorksSection'
import heroApple from '../../assets/hero-apple.png'
import heroSamsung from '../../assets/hero-samsung.png'
import heroDisplayFix from '../../assets/repair/hero-display-fix.png'

const HOME_SLIDES = [
  {
    id: 'all',
    service: 'sell',
    tagEn: 'WELCOME TO PHONE CITY',
    tagHi: 'फ़ोन सिटी में आपका स्वागत है',
    titleEn: 'Sell, Buy, Repair & Protect Your Phone',
    titleHi: 'फ़ोन बेचें, खरीदें, रिपेयर और वारंटी — सब एक जगह',
    subEn: 'Instant 60-second quotes, 32-point certified phones, 30-min doorstep repair & transparent digital warranty.',
    subHi: '60 सेकंड में सटीक कीमत, 32-पॉइंट सर्टिफाइड फ़ोन, 30 मिनट डोरस्टेप रिपेयर और पारदर्शी डिजिटल वारंटी।',
    ctaEn: 'Sell Old Phone',
    ctaHi: 'पुराना फ़ोन बेचें',
    cta2En: 'Explore Buy Deals',
    cta2Hi: 'फ़ोन खरीदें',
    cta2Service: 'buy',
    image: heroApple,
    bg: 'from-[#1E1B4B] via-[#312E81] to-[#4C1D95]',
    chipsEn: ['0% Commission', '32-Point Tested', '30-Min Home Fix', '6-Mo Warranty'],
    chipsHi: ['0% कमीशन', '32-पॉइंट टेस्टेड', '30 मिनट रिपेयर', '6 माह वारंटी'],
  },
  {
    id: 'buy',
    service: 'buy',
    tagEn: 'CERTIFIED REFURBISHED',
    tagHi: 'सर्टिफाइड रिफ़र्बिश्ड',
    titleEn: 'Upgrade to Flagship Phones, Save Up to 45%',
    titleHi: 'फ्लैगशिप फ़ोन पर 45% तक बचत करें',
    subEn: 'Every device passes a 32-point check with 6-month Phone City warranty & 7-day replacement guarantee.',
    subHi: 'हर फ़ोन 32-पॉइंट जांच, 6 महीने वारंटी और 7 दिन रिप्लेसमेंट गारंटी के साथ आता है।',
    ctaEn: 'Shop Certified Phones',
    ctaHi: 'सर्टिफाइड फ़ोन देखें',
    cta2En: 'Check Warranty',
    cta2Hi: 'वारंटी देखें',
    cta2Service: 'warranty',
    image: heroSamsung,
    bg: 'from-[#500724] via-[#831843] to-[#6B21A8]',
    chipsEn: ['6-Mo Warranty', 'No-Cost EMI', '₹1,500 UPI Off', 'Free Delivery'],
    chipsHi: ['6 माह वारंटी', 'नो-कॉस्ट EMI', '₹1,500 UPI छूट', 'फ्री डिलीवरी'],
  },
  {
    id: 'repair',
    service: 'repair',
    tagEn: 'DOORSTEP REPAIR SERVICE',
    tagHi: 'डोरस्टेप रिपेयर सर्विस',
    titleEn: 'Screen, Battery & Port Fixed at Your Doorstep',
    titleHi: 'स्क्रीन, बैटरी और पोर्ट घर बैठे ठीक करवाएं',
    subEn: 'Genuine spare parts, certified technicians, pay only after repair is completed — starting at ₹349.',
    subHi: 'जेनुइन पार्ट्स, सर्टिफाइड टेक्नीशियन, रिपेयर के बाद भुगतान — ₹349 से शुरू।',
    ctaEn: 'Book Doorstep Repair',
    ctaHi: 'रिपेयर बुक करें',
    cta2En: 'View Protection Plans',
    cta2Hi: 'वारंटी प्लान देखें',
    cta2Service: 'warranty',
    image: heroDisplayFix,
    bg: 'from-[#082F49] via-[#0C4A6E] to-[#0E7490]',
    chipsEn: ['30-Min Visit', 'Genuine Parts', 'Pay After Fix', '6-Mo Care'],
    chipsHi: ['30 मिनट विज़िट', 'जेनुइन पार्ट्स', 'काम के बाद पेमेंट', '6 माह केयर'],
  },
]

const TRUST_POINTS = [
  { value: '50,000+', labelEn: 'Devices Served', labelHi: 'डिवाइस सेवा' },
  { value: '4.8 ★', labelEn: 'Verified Rating', labelHi: 'वेरिफाइड रेटिंग' },
  { value: '60 Mins', labelEn: 'Express Doorstep', labelHi: 'एक्सप्रेस विज़िट' },
  { value: '100%', labelEn: 'Transparent Pricing', labelHi: 'पारदर्शी प्राइसिंग' },
]

export function DesktopHomePage({
  lang = 'en',
  location = 'Delhi NCR',
  onSelectService,
  onSelectBrand,
  onViewAllCategories,
}) {
  const [slideIdx, setSlideIdx] = useState(0)
  const hi = lang === 'hi'

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HOME_SLIDES.length)
    }, 5200)
    return () => clearInterval(id)
  }, [])

  const slide = HOME_SLIDES[slideIdx]

  return (
    <main className="hidden w-full flex-1 bg-white md:block">
      {/* True Edge-to-Edge Full-Bleed Unified Hero Banner */}
      <section className={`relative w-full overflow-hidden bg-gradient-to-br text-white transition-colors duration-700 ${slide.bg}`}>
        <div className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute right-20 bottom-0 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl" />

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HOME_SLIDES.length) % HOME_SLIDES.length)}
          aria-label="Previous slide"
          className="absolute top-1/2 left-4 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/80 text-slate-800 shadow-lg backdrop-blur transition hover:bg-white active:scale-95 lg:left-6"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m14.5 6.5-5.5 5.5 5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HOME_SLIDES.length)}
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/80 text-slate-800 shadow-lg backdrop-blur transition hover:bg-white active:scale-95 lg:right-6"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m9.5 6.5 5.5 5.5-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="flex min-h-[340px] w-full items-center justify-between gap-8 px-16 py-9 lg:min-h-[385px] lg:px-24 xl:min-h-[410px] xl:px-28">
          <div className="relative z-10 max-w-2xl flex-1 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-amber-300 px-3 py-1 text-[11px] font-black tracking-wide text-slate-950 uppercase">
                {hi ? slide.tagHi : slide.tagEn}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[11px] font-bold text-white/95">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {location}
              </span>
            </div>

            <h1 className="text-4xl leading-[1.08] font-black tracking-tight text-white lg:text-5xl xl:text-[54px]">
              {hi ? slide.titleHi : slide.titleEn}
            </h1>

            <p className="max-w-xl text-[14.5px] leading-relaxed font-medium text-white/85 lg:text-[15.5px]">
              {hi ? slide.subHi : slide.subEn}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {(hi ? slide.chipsHi : slide.chipsEn).map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[11.5px] font-bold text-white/95"
                >
                  ✓ {chip}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSelectService?.(slide.service)}
                className="cursor-pointer rounded-xl bg-amber-300 px-6 py-3 text-[14px] font-black text-slate-950 shadow-lg transition hover:brightness-105 active:scale-95"
              >
                {hi ? slide.ctaHi : slide.ctaEn} →
              </button>
              <button
                type="button"
                onClick={() => onSelectService?.(slide.cta2Service)}
                className="cursor-pointer rounded-xl border border-white/35 bg-white/12 px-5 py-3 text-[14px] font-bold text-white backdrop-blur transition hover:bg-white/22 active:scale-95"
              >
                {hi ? slide.cta2Hi : slide.cta2En}
              </button>
            </div>
          </div>

          <div className="relative z-10 flex h-[260px] w-[36%] shrink-0 items-center justify-center lg:h-[310px] xl:h-[340px]">
            <img
              src={slide.image}
              alt={hi ? slide.titleHi : slide.titleEn}
              className="max-h-full max-w-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.42)] transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {HOME_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                slideIdx === idx ? 'w-8 bg-amber-300' : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Single Unified Section: Our Core Services Heading + Intro + Pills + 4 Connected Glowing Circles */}
      <ConnectedServicesFlow
        lang={lang}
        location={location}
        onSelectService={onSelectService}
      />

      {/* Connected Modern 3-Step Timeline (1 → 2 → 3) */}
      <HowItWorksSection lang={lang} />

      {/* Compact Trust Stats Strip */}
      <section className="w-full px-4 py-4 lg:px-8 xl:px-12">
        <div className="grid grid-cols-4 gap-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-6 py-4">
          {TRUST_POINTS.map((tp) => (
            <div key={tp.labelEn} className="text-center">
              <p className="text-xl font-black tracking-tight text-slate-800 lg:text-2xl">{tp.value}</p>
              <p className="text-[12px] font-semibold text-slate-500">
                {hi ? tp.labelHi : tp.labelEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Brands Strip */}
      <section className="w-full px-4 pt-4 pb-8 lg:px-8 lg:pt-7 lg:pb-10 xl:px-12">
        <div className="mb-3 flex items-center justify-between lg:mb-5">
          <h2 className="text-xl font-black tracking-tight text-slate-900 lg:text-2xl xl:text-3xl">
            {hi ? 'लोकप्रिय ब्रांड्स' : 'Top Smartphone Brands'}
          </h2>
          <button
            type="button"
            onClick={onViewAllCategories}
            className="cursor-pointer text-[13px] font-bold text-[#6D28D9] hover:text-[#5B21B6] lg:text-sm"
          >
            {hi ? 'सभी देखें' : 'View All'} ›
          </button>
        </div>

        <div className="grid grid-cols-5 gap-3 lg:grid-cols-5 lg:gap-5 xl:gap-6">
          {BRANDS.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => onSelectBrand?.(brand)}
              className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white p-2.5 transition active:scale-95 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-2 lg:hover:-translate-y-1 lg:hover:shadow-none xl:p-3"
            >
              <div className="flex h-14 w-14 items-center justify-center lg:h-48 lg:w-full xl:h-56">
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="h-full w-full object-contain mix-blend-multiply transition duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <span className="mt-1 truncate text-[12px] font-semibold text-slate-800 lg:mt-2 lg:text-lg lg:font-bold xl:text-xl">
                {brand.name}
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
