import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BRANDS } from '../../data/homeData'
import { BUY_CONDITION_FILTERS } from '../../data/catalogData'
import { CashDealsRibbon, TopValueBadge } from '../../components/common/PromoGraphics'
import { LiveSearchDropdown } from '../../components/common/LiveSearchDropdown'
import heroApple from '../../assets/hero-apple.png'
import heroSamsung from '../../assets/hero-samsung.png'
import heroOnePlus from '../../assets/hero-oneplus.png'
import heroNothing from '../../assets/hero-nothing.png'
import laptopMacbook from '../../assets/laptop-macbook.webp'
import brandVivo from '../../assets/brand-vivo.jpg'
import brandGoogle from '../../assets/brand-google.jpg'

// Each filter pill dynamically reorders the brand grid with smooth slow FLIP motion
const BRAND_ORDERS_BY_CONDITION = {
  all: ['apple', 'samsung', 'oneplus', 'vivo', 'oppo', 'poco', 'motorola', 'realme', 'nothing', 'xiaomi'],
  new: ['samsung', 'vivo', 'apple', 'oneplus', 'xiaomi', 'oppo', 'realme', 'motorola', 'nothing', 'poco'],
  '3m': ['apple', 'oneplus', 'vivo', 'samsung', 'nothing', 'oppo', 'xiaomi', 'realme', 'motorola', 'poco'],
  '6m': ['oneplus', 'apple', 'samsung', 'nothing', 'realme', 'vivo', 'poco', 'oppo', 'xiaomi', 'motorola'],
  '8m': ['vivo', 'oppo', 'samsung', 'apple', 'xiaomi', 'oneplus', 'motorola', 'realme', 'poco', 'nothing'],
  '10m': ['oppo', 'realme', 'motorola', 'vivo', 'xiaomi', 'poco', 'oneplus', 'samsung', 'apple', 'nothing'],
  '1y': ['xiaomi', 'poco', 'realme', 'motorola', 'oppo', 'vivo', 'samsung', 'oneplus', 'apple', 'nothing'],
  '18m': ['poco', 'xiaomi', 'motorola', 'realme', 'oppo', 'oneplus', 'vivo', 'samsung', 'nothing', 'apple'],
  '2y': ['motorola', 'realme', 'poco', 'xiaomi', 'oppo', 'vivo', 'nothing', 'oneplus', 'samsung', 'apple'],
  superb: ['nothing', 'apple', 'oneplus', 'vivo', 'samsung', 'motorola', 'oppo', 'xiaomi', 'realme', 'poco'],
}

const BUY_SLIDES = [
  {
    id: 0,
    targetId: 'iphone-14-pro',
    tagEn: '6 Months Warranty • 32-Point Check',
    tagHi: '6 महीने वारंटी • 32-पॉइंट जांच',
    titleEn: 'iPhone 14 Pro',
    titleHi: 'iPhone 14 Pro',
    basePrice: 58300,
    subEn: 'Save up to 45% • No-Cost EMI Available',
    subHi: '45% तक बचत • नो-कॉस्ट EMI उपलब्ध',
    ctaEn: 'Explore Deals',
    ctaHi: 'डील्स देखें',
    image: heroApple,
    bgClass: 'from-[#3B0764] via-[#831843] to-[#DB2777]',
    glowClass: 'bg-amber-300/30',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['6-MO', 'LIKE', 'NEW'],
  },
  {
    id: 1,
    targetId: 'iphone-16-pro',
    tagEn: 'Mint Condition • Original Box',
    tagHi: 'मिंट कंडीशन • ओरिजिनल बॉक्स',
    titleEn: 'iPhone 16 Pro',
    titleHi: 'iPhone 16 Pro',
    basePrice: 99700,
    subEn: 'Free Express Delivery • 7-Day Replace',
    subHi: 'फ्री एक्सप्रेस डिलीवरी • 7 दिन रिप्लेस',
    ctaEn: 'Shop iPhone',
    ctaHi: 'iPhone खरीदें',
    image: heroApple,
    bgClass: 'from-[#4A044E] via-[#9D174D] to-[#E11D48]',
    glowClass: 'bg-pink-300/30',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['TOP', 'PICK', '2025'],
  },
  {
    id: 2,
    targetId: 's25-ultra',
    tagEn: 'Flagship Deal • Tested & Verified',
    tagHi: 'फ्लैगशिप डील • टेस्टेड और वेरिफाइड',
    titleEn: 'Galaxy S25 Ultra',
    titleHi: 'Galaxy S25 Ultra',
    basePrice: 98600,
    subEn: 'Extra ₹1,500 Off on UPI • No-Cost EMI',
    subHi: 'UPI पर ₹1,500 अतिरिक्त छूट • EMI',
    ctaEn: 'Buy Galaxy',
    ctaHi: 'Galaxy खरीदें',
    image: heroSamsung,
    bgClass: 'from-[#1E1B4B] via-[#6B21A8] to-[#BE185D]',
    glowClass: 'bg-fuchsia-300/30',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['BEST', 'DEAL', 'OFFER'],
  },
  {
    id: 3,
    targetId: 'op-13',
    tagEn: 'Fast Delivery • 6-Mo Warranty',
    tagHi: 'फास्ट डिलीवरी • 6 महीने वारंटी',
    titleEn: 'OnePlus 13 5G',
    titleHi: 'OnePlus 13 5G',
    basePrice: 56600,
    subEn: 'Battery Health 95%+ • Free Charger',
    subHi: 'बैटरी हेल्थ 95%+ • फ्री चार्जर',
    ctaEn: 'Explore Deals',
    ctaHi: 'डील्स देखें',
    image: heroOnePlus,
    bgClass: 'from-[#4C0519] via-[#9F1239] to-[#7E22CE]',
    glowClass: 'bg-rose-300/30',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['HOT', 'DEAL', 'NOW'],
  },
  {
    id: 4,
    targetId: 'nothing-2',
    tagEn: '32-Point Certified • Best Price',
    tagHi: '32-पॉइंट सर्टिफाइड • बेस्ट कीमत',
    titleEn: 'Nothing Phone (2)',
    titleHi: 'Nothing Phone (2)',
    basePrice: 25300,
    subEn: 'Transparent Glyph • 6-Mo Warranty',
    subHi: 'ट्रांसपेरेंट ग्लिफ़ • 6 महीने वारंटी',
    ctaEn: 'View Offer',
    ctaHi: 'ऑफ़र देखें',
    image: heroNothing,
    bgClass: 'from-[#2E1065] via-[#701A75] to-[#BE185D]',
    glowClass: 'bg-violet-300/30',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['LIKE', 'NEW', 'DEAL'],
  },
  {
    id: 5,
    targetId: 'pixel-9-pro',
    tagEn: 'Pro Camera • Verified Stock',
    tagHi: 'प्रो कैमरा • वेरिफाइड स्टॉक',
    titleEn: 'Pixel 9 Pro',
    titleHi: 'Pixel 9 Pro',
    basePrice: 73300,
    subEn: 'Clean OS • Instant Express Shipping',
    subHi: 'क्लीन OS • तुरंत एक्सप्रेस शिपिंग',
    ctaEn: 'Shop Pixel',
    ctaHi: 'Pixel खरीदें',
    image: brandGoogle,
    bgClass: 'from-[#172554] via-[#6D28D9] to-[#DB2777]',
    glowClass: 'bg-sky-300/25',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['TOP', 'CAM', 'PICK'],
  },
  {
    id: 6,
    targetId: 'macbook',
    tagEn: '12-Month Warranty • Laptop Deal',
    tagHi: '12 महीने वारंटी • लैपटॉप डील',
    titleEn: 'MacBook Air M2',
    titleHi: 'MacBook Air M2',
    basePrice: 68800,
    subEn: 'Low Cycle Battery • Original Adapter',
    subHi: 'कम साइकिल बैटरी • ओरिजिनल चार्जर',
    ctaEn: 'Buy MacBook',
    ctaHi: 'MacBook खरीदें',
    image: laptopMacbook,
    bgClass: 'from-[#3B0764] via-[#581C87] to-[#9D174D]',
    glowClass: 'bg-amber-200/25',
    btnClass: 'from-[#FDE047] to-[#F59E0B] text-slate-950',
    badge: ['MEGA', 'SAVES', 'DEAL'],
  },
]

const BUY_SLIDE_COUNT = BUY_SLIDES.length
const LOOP_BUY_SLIDES = [
  { ...BUY_SLIDES[BUY_SLIDE_COUNT - 1], loopKey: 'buy-clone-last' },
  ...BUY_SLIDES.map((s) => ({ ...s, loopKey: `buy-real-${s.id}` })),
  { ...BUY_SLIDES[0], loopKey: 'buy-clone-first' },
]

function formatINR(num) {
  return `₹${(Math.round(num / 100) * 100).toLocaleString('en-IN')}`
}

export function BuyPhonePage({
  lang,
  search,
  onSearchChange,
  condition = 'all',
  onChangeCondition,
  entered = true,
  headingGlow = false,
  onSelectBrand,
  onSelectItem,
  onSearchSubmit,
  onViewAllCategories,
  onSlideAction,
  onOpenVoice,
  onOpenCamera,
  onTriggerToast,
}) {
  const cardSettle = entered
    ? 'translate-y-0 opacity-100'
    : 'translate-y-2 opacity-65'
  const [trackIndex, setTrackIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(true)
  const touchStartX = useRef(0)
  const didSwipeRef = useRef(false)
  const cardRefs = useRef({})
  const prevRectsRef = useRef({})

  const activeCondition =
    BUY_CONDITION_FILTERS.find((c) => c.id === condition) || BUY_CONDITION_FILTERS[0]
  const activeDot = (trackIndex - 1 + BUY_SLIDE_COUNT) % BUY_SLIDE_COUNT

  const handleSelectCondition = (nextId) => {
    if (nextId === condition) return
    const rects = {}
    Object.entries(cardRefs.current).forEach(([id, el]) => {
      if (el) rects[id] = el.getBoundingClientRect()
    })
    prevRectsRef.current = rects
    onChangeCondition(nextId)
  }

  const moveTrack = (nextIndex) => {
    setIsAnimating(true)
    setTrackIndex(Math.max(0, Math.min(BUY_SLIDE_COUNT + 1, nextIndex)))
  }

  const goToDot = (dotIdx) => {
    setIsAnimating(true)
    setTrackIndex(dotIdx + 1)
  }

  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget) return
    if (trackIndex === BUY_SLIDE_COUNT + 1) {
      setIsAnimating(false)
      setTrackIndex(1)
    } else if (trackIndex === 0) {
      setIsAnimating(false)
      setTrackIndex(BUY_SLIDE_COUNT)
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
      setTrackIndex((prev) => (prev >= BUY_SLIDE_COUNT + 1 ? 1 : prev + 1))
    }, 4400)
    return () => clearInterval(timer)
  }, [trackIndex])

  const currentOrder = BRAND_ORDERS_BY_CONDITION[condition] || BRAND_ORDERS_BY_CONDITION.all
  const orderedBrands = currentOrder
    .map((id) => BRANDS.find((b) => b.id === id))
    .filter(Boolean)
    .filter((b) => b.name.toLowerCase().includes(search.trim().toLowerCase()))

  // Play smooth FLIP sliding animation whenever brand order changes
  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current
    if (!prevRects || Object.keys(prevRects).length === 0) return

    Object.entries(cardRefs.current).forEach(([id, el]) => {
      const prev = prevRects[id]
      if (!el || !prev) return
      const next = el.getBoundingClientRect()
      const dx = prev.left - next.left
      const dy = prev.top - next.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return

      el.style.transition = 'none'
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.95)`
      el.style.zIndex = '20'

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1)'
          el.style.transform = 'translate3d(0, 0, 0) scale(1)'
        })
      })

      const cleanup = () => {
        el.style.transition = ''
        el.style.transform = ''
        el.style.zIndex = ''
      }
      el.addEventListener('transitionend', cleanup, { once: true })
      setTimeout(cleanup, 800)
    })

    prevRectsRef.current = {}
  }, [condition])

  return (
    <>
      {/* Blush-Pink Search Strip (Mobile only — Desktop uses unified top bar) */}
      <section className="relative z-30 w-full border-b border-pink-100 bg-[#FDF2F8] md:hidden">
        <div className="mx-auto w-full max-w-6xl px-3 pt-2.5 pb-2 sm:px-6 md:py-3.5 lg:px-8">
          <div className="relative">
          <div className="flex items-center gap-2.5 rounded-xl border border-pink-200/80 bg-white px-3.5 py-3 shadow-[0_2px_8px_rgba(190,24,93,0.08)] md:px-4 md:py-3.5">
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px] shrink-0 text-slate-400 md:h-5 md:w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>

            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && search.trim()) {
                  onSearchSubmit?.(search.trim())
                }
              }}
              placeholder={
                lang === 'en'
                  ? 'Search iPhone, Samsung, OnePlus to Buy...'
                  : 'खरीदने के लिए iPhone, Samsung, OnePlus खोजें...'
              }
              className="w-full bg-transparent text-[13px] font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            />

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="cursor-pointer rounded-full px-1.5 text-xs font-bold text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}

            <button
              type="button"
              onClick={() => (onOpenVoice ? onOpenVoice() : onTriggerToast?.('Voice search ready'))}
              aria-label="Voice search"
              className="cursor-pointer p-0.5 text-[#9D174D] transition hover:scale-110"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-[22px] md:w-[22px]" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => (onOpenCamera ? onOpenCamera() : onTriggerToast?.('Phone compare camera ready'))}
              aria-label="Camera search"
              className="cursor-pointer p-0.5 text-[#9D174D] transition hover:scale-110"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 md:h-[22px] md:w-[22px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 8a2 2 0 0 1 2-2h2l1.2-2h5.6L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                <circle cx="12" cy="12.5" r="3" />
              </svg>
            </button>
          </div>
          <LiveSearchDropdown
            mode="buy"
            query={search}
            lang={lang}
            onSelectItem={(item) => {
              onSelectItem?.(item)
            }}
            onClear={() => onSearchChange('')}
            onViewAll={() => (search.trim() ? onSearchSubmit?.(search.trim()) : onViewAllCategories?.())}
          />
          </div>

          {/* Condition Filter Pills */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {BUY_CONDITION_FILTERS.map((item) => {
              const active = condition === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCondition(item.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                    active
                      ? 'border-[#BE185D] bg-gradient-to-r from-[#9D174D] to-[#DB2777] text-white shadow-[0_3px_10px_rgba(190,24,93,0.28)]'
                      : 'border-pink-200/80 bg-white text-[#6B214A] hover:border-pink-300 hover:bg-pink-50'
                  }`}
                >
                  <span>{lang === 'en' ? item.labelEn : item.labelHi}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 bg-white pb-20 md:pb-0">
        {/* Heading (mobile stays crisp; on desktop sits neatly with breathing room above full-bleed banner) */}
        <section className="mx-auto w-full max-w-6xl px-3 pt-3.5 sm:px-6 md:hidden">
          <h2 className="text-[17.5px] font-extrabold tracking-tight text-slate-900 sm:text-xl md:text-[26px]">
            {lang === 'en' ? 'Buy Your Perfect Phone' : 'अपना परफेक्ट फ़ोन खरीदें'}
          </h2>
          <p className="mt-0.5 text-[11.5px] font-medium text-slate-500 sm:text-sm">
            {lang === 'en'
              ? 'Certified quality with 6-month warranty'
              : 'सर्टिफाइड क्वालिटी • 6 महीने वारंटी'}
          </p>
        </section>

        {/* Infinite Seamless Berry Hero Carousel — True Full-Bleed on Desktop */}
        <section
          className={`mx-auto w-full max-w-6xl pt-2.5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:max-w-none md:pt-0 ${cardSettle}`}
          style={{ transitionDelay: entered ? '40ms' : '0ms' }}
        >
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
            className="relative w-full overflow-hidden py-1 md:py-0"
          >
            {/* Desktop Prev / Next Arrows */}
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
              onTransitionEnd={handleTransitionEnd}
              className={`flex will-change-transform ${
                isAnimating
                  ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : ''
              }`}
              style={{ transform: `translateX(-${trackIndex * 100}%)` }}
            >
              {LOOP_BUY_SLIDES.map((item) => (
                <div key={item.loopKey} className="w-full shrink-0 px-3 sm:px-6 md:px-0">
                  <div
                    onClick={() => {
                      if (!didSwipeRef.current) onSlideAction(item, activeCondition)
                    }}
                    className={`relative flex h-[176px] w-full cursor-pointer items-stretch justify-between gap-2 overflow-hidden rounded-2xl border-2 border-amber-300/85 bg-gradient-to-br shadow-[0_8px_22px_rgba(131,24,67,0.24)] sm:h-[220px] md:h-[330px] md:rounded-none md:border-x-0 md:border-t-0 md:border-b-2 md:border-amber-300/50 md:px-16 md:shadow-none lg:h-[380px] lg:px-24 xl:h-[410px] xl:px-28 ${item.bgClass}`}
                  >
                    <div
                      className={`pointer-events-none absolute -right-6 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full blur-3xl sm:h-60 sm:w-60 md:right-24 md:h-80 md:w-80 lg:h-96 lg:w-96 ${item.glowClass}`}
                    />
                    <div className="pointer-events-none absolute top-0 left-1/3 hidden h-72 w-72 -translate-y-1/3 rounded-full bg-white/8 blur-3xl md:block" />

                    <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-3.5 pr-1 sm:p-6 md:justify-center md:gap-4 md:py-8 md:pr-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/70 bg-white/15 px-2.5 py-0.5 text-[9.5px] font-bold tracking-wide text-amber-200 backdrop-blur-sm sm:px-3 sm:py-1 sm:text-xs">
                            <span>✓</span>
                            <span className="truncate">{lang === 'en' ? item.tagEn : item.tagHi}</span>
                          </span>
                          <span className="hidden items-center gap-1 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm md:inline-flex">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                            {lang === 'en' ? 'Buy Certified Phones' : 'सर्टिफाइड फ़ोन खरीदें'}
                          </span>
                        </div>

                        <h3 className="mt-2 truncate text-[18px] leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:mt-3 md:text-5xl lg:text-[56px]">
                          {lang === 'en' ? item.titleEn : item.titleHi}
                        </h3>

                        <p className="mt-0.5 text-[14px] leading-tight font-extrabold text-amber-300 sm:text-xl md:mt-2 md:text-2xl lg:text-[30px]">
                          {lang === 'en' ? 'Starting at ' : 'शुरुआती '}
                          {formatINR(item.basePrice * activeCondition.multiplier)}
                        </p>

                        <p className="mt-1 line-clamp-2 text-[10px] font-medium text-pink-50/90 sm:text-xs md:mt-2 md:max-w-xl md:text-[15px]">
                          {lang === 'en' ? item.subEn : item.subHi}
                        </p>

                        <div className="mt-3.5 hidden flex-wrap items-center gap-2 md:flex">
                          {[
                            lang === 'en' ? '✓ 32-Point Tested' : '✓ 32-पॉइंट टेस्टेड',
                            lang === 'en' ? '✓ 6-Month Warranty' : '✓ 6 महीने वारंटी',
                            lang === 'en' ? '✓ 7-Day Replacement' : '✓ 7 दिन रिप्लेसमेंट',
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
                            onSlideAction(item, activeCondition)
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r px-3 py-1.5 text-[11px] font-extrabold shadow-lg transition hover:brightness-105 active:scale-95 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm md:px-6 md:py-3 md:text-[15px] ${item.btnClass}`}
                        >
                          <span>🛒</span>
                          <span>{lang === 'en' ? item.ctaEn : item.ctaHi}</span>
                          <span>→</span>
                        </button>
                        <span className="hidden text-[12px] font-semibold text-pink-50/85 lg:inline">
                          {lang === 'en'
                            ? 'Extra ₹1,500 Off on UPI • No-Cost EMI • Free Delivery'
                            : 'UPI पर ₹1,500 छूट • नो-कॉस्ट EMI • फ्री डिलीवरी'}
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 flex w-[40%] shrink-0 items-center justify-center p-2.5 pr-3 sm:w-[38%] sm:p-4 sm:pr-14 md:w-[40%] md:p-6 md:pr-24 lg:w-[42%] lg:pr-28">
                      <img
                        src={item.image}
                        alt={lang === 'en' ? item.titleEn : item.titleHi}
                        className={`max-h-full max-w-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.42)] transition-transform duration-500 hover:scale-105 ${
                          item.image === brandGoogle ? 'rounded-2xl bg-white p-1' : ''
                        }`}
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

          {/* 7 Pagination Dots */}
          <div className="mt-2.5 flex items-center justify-center gap-1.5 px-3 md:mt-4 md:gap-2">
            {BUY_SLIDES.map((dot, idx) => (
              <button
                key={dot.id}
                type="button"
                onClick={() => goToDot(idx)}
                aria-label={`Buy slide ${idx + 1}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 md:h-2 ${
                  activeDot === idx
                    ? 'w-6 bg-[#BE185D] md:w-8'
                    : 'w-1.5 bg-slate-300 hover:bg-pink-300 md:w-2'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Pick Your Top Brand (Animated FLIP Reorder) */}
        <section
          data-brand-section
          className="mx-auto w-full max-w-6xl px-3 pt-3.5 pb-2 sm:px-6 md:max-w-none md:px-4 md:pt-8 md:pb-6 lg:px-8 xl:px-12"
        >
          <div className="flex items-center justify-between">
            <h2
              data-brand-heading
              className={`inline-block origin-left text-[17.5px] font-extrabold tracking-tight transition-all duration-350 ease-out sm:text-xl md:text-[26px] ${
                headingGlow
                  ? 'scale-[1.03] text-[#9D174D] drop-shadow-[0_0_14px_rgba(236,72,153,0.56)]'
                  : 'scale-100 text-slate-900'
              }`}
            >
              {lang === 'en' ? 'Pick Your Top Brand' : 'अपना पसंदीदा ब्रांड चुनें'}
            </h2>
            <button
              type="button"
              onClick={onViewAllCategories}
              className="cursor-pointer text-[12px] font-semibold text-[#9D174D] transition hover:text-[#831843] sm:text-sm"
            >
              {lang === 'en' ? 'View All' : 'सभी देखें'} <span className="text-sm">›</span>
            </button>
          </div>

          <div
            className={`transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardSettle}`}
            style={{ transitionDelay: entered ? '100ms' : '0ms' }}
          >
          {orderedBrands.length === 0 ? (
            <div className="my-6 rounded-xl border border-dashed border-pink-200 bg-pink-50/50 py-8 text-center text-sm font-medium text-slate-500">
              {lang === 'en' ? 'No matching brand found' : 'कोई ब्रांड नहीं मिला'}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-5 gap-x-0.5 gap-y-3 sm:mt-4 sm:gap-4 md:mt-6 md:gap-x-6 md:gap-y-8">
              {orderedBrands.map((brand) => (
                <button
                  key={brand.id}
                  ref={(el) => {
                    if (el) cardRefs.current[brand.id] = el
                  }}
                  type="button"
                  onClick={() => onSelectBrand(brand)}
                  className="group relative flex cursor-pointer flex-col items-center rounded-xl py-1 will-change-transform hover:bg-pink-50/80 active:scale-95 sm:rounded-2xl sm:border sm:border-transparent sm:p-3 sm:hover:border-pink-200 sm:hover:shadow-sm md:rounded-none md:border-0 md:bg-transparent md:p-1 md:hover:border-transparent md:hover:bg-transparent md:hover:shadow-none"
                >
                  <div className="flex h-[64px] w-[64px] items-center justify-center sm:h-22 sm:w-22 md:h-36 md:w-36 lg:h-40 lg:w-40 xl:h-44 xl:w-44">
                    <img
                      src={brand.id === 'vivo' ? brandVivo : brand.image}
                      alt={brand.name}
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-250 group-hover:-translate-y-0.5 group-hover:scale-105 md:group-hover:translate-y-0 md:group-hover:scale-[1.04]"
                    />
                  </div>
                  <span className="mt-1 text-center text-[11.5px] leading-tight font-semibold text-slate-800 transition-colors sm:mt-1.5 sm:text-[13px] md:mt-2 md:text-[15.5px] md:font-bold md:group-hover:text-[#9D174D]">
                    {brand.name}
                  </span>
                </button>
              ))}
            </div>
          )}
          </div>
        </section>

        {/* Mega Refurb Sale Ribbon Banner */}
        <section
          className={`mt-2 w-full bg-gradient-to-b from-white via-[#FDF2F8] to-[#FCE7F3] pt-1 pb-5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:mt-4 ${cardSettle}`}
          style={{ transitionDelay: entered ? '150ms' : '0ms' }}
        >
          <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 md:max-w-none md:px-4 lg:px-8 xl:px-12">
            <CashDealsRibbon
              title={lang === 'en' ? 'MEGA REFURB SALE' : 'मेगा रिफ़र्ब सेल'}
              subtitle={
                lang === 'en'
                  ? 'Extra ₹1,500 Off on UPI • No-Cost EMI • Free Shipping'
                  : 'UPI पर ₹1,500 अतिरिक्त छूट • नो-कॉस्ट EMI • फ्री शिपिंग'
              }
            />
          </div>
        </section>
      </main>
    </>
  )
}
