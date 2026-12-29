import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TopValueBadge } from '../../components/common/PromoGraphics'
import { LiveSearchDropdown } from '../../components/common/LiveSearchDropdown'
import heroDisplayFix from '../../assets/repair/hero-display-fix.png'
import iconScreen from '../../assets/repair/icon-repair-screen.png'
import iconBattery from '../../assets/repair/icon-repair-battery.png'
import iconBackglass from '../../assets/repair/icon-repair-backglass.png'
import iconCharging from '../../assets/repair/icon-repair-charging.png'
import iconCamera from '../../assets/repair/icon-repair-camera.png'
import iconSpeaker from '../../assets/repair/icon-repair-speaker.png'
import brandCyanApple from '../../assets/repair/brand-cyan-apple.jpg'
import brandCyanSamsung from '../../assets/repair/brand-cyan-samsung.jpg'
import brandCyanOnePlus from '../../assets/repair/brand-cyan-oneplus.jpg'
import brandCyanVivo from '../../assets/repair/brand-cyan-vivo.jpg'
import brandCyanXiaomi from '../../assets/repair/brand-cyan-xiaomi.jpg'
import brandCyanOppo from '../../assets/repair/brand-cyan-oppo.jpg'
import brandCyanRealme from '../../assets/repair/brand-cyan-realme.jpg'
import brandCyanMotorola from '../../assets/repair/brand-cyan-motorola.jpg'
import brandCyanPoco from '../../assets/repair/brand-cyan-poco.jpg'
import brandCyanNothing from '../../assets/repair/brand-cyan-nothing.jpg'
import laptopMacbook from '../../assets/laptop-macbook.webp'

const REPAIR_FILTERS = [
  { id: 'all-repairs', labelEn: 'All Repairs', labelHi: 'सभी रिपेयर' },
  { id: 'screen', labelEn: 'Broken Screen', labelHi: 'टूटी स्क्रीन' },
  { id: 'battery', labelEn: 'Battery', labelHi: 'बैटरी' },
  { id: 'charging', labelEn: 'Charging & Port', labelHi: 'चार्जिंग पोर्ट' },
  { id: 'back-glass', labelEn: 'Back Glass', labelHi: 'बैक ग्लास' },
  { id: 'audio-mic', labelEn: 'Speaker & Mic', labelHi: 'स्पीकर/माइक' },
  { id: 'camera', labelEn: 'Camera Fix', labelHi: 'कैमरा रिपेयर' },
  { id: 'laptop-fix', labelEn: 'Laptop Fix', labelHi: 'लैपटॉप रिपेयर' },
]

const POPULAR_REPAIRS = [
  {
    id: 'rep-screen-lcd',
    category: 'screen',
    nameEn: 'Screen Fix',
    nameHi: 'स्क्रीन रिपेयर',
    price: '₹699',
    priceValue: 699,
    time: '30 mins',
    image: iconScreen,
  },
  {
    id: 'rep-battery-std',
    category: 'battery',
    nameEn: 'Battery',
    nameHi: 'बैटरी बदलें',
    price: '₹499',
    priceValue: 499,
    time: '30 mins',
    image: iconBattery,
  },
  {
    id: 'rep-back-glass',
    category: 'back-glass',
    nameEn: 'Back Glass',
    nameHi: 'बैक ग्लास',
    price: '₹599',
    priceValue: 599,
    time: '60 mins',
    image: iconBackglass,
  },
  {
    id: 'rep-charge-port',
    category: 'charging',
    nameEn: 'Charging',
    nameHi: 'चार्जिंग पोर्ट',
    price: '₹399',
    priceValue: 399,
    time: '30 mins',
    image: iconCharging,
  },
  {
    id: 'rep-rear-cam',
    category: 'camera',
    nameEn: 'Camera Fix',
    nameHi: 'कैमरा लेंस',
    price: '₹699',
    priceValue: 699,
    time: '45 mins',
    image: iconCamera,
  },
  {
    id: 'rep-speaker',
    category: 'audio-mic',
    nameEn: 'Speaker/Mic',
    nameHi: 'स्पीकर/माइक',
    price: '₹349',
    priceValue: 349,
    time: '30 mins',
    image: iconSpeaker,
  },
]

const REPAIR_BRANDS = [
  { id: 'apple', name: 'Apple', image: brandCyanApple },
  { id: 'samsung', name: 'Samsung', image: brandCyanSamsung },
  { id: 'oneplus', name: 'OnePlus', image: brandCyanOnePlus },
  { id: 'vivo', name: 'vivo', image: brandCyanVivo },
  { id: 'xiaomi', name: 'Xiaomi', image: brandCyanXiaomi },
  { id: 'oppo', name: 'OPPO', image: brandCyanOppo },
  { id: 'realme', name: 'realme', image: brandCyanRealme },
  { id: 'motorola', name: 'motorola', image: brandCyanMotorola },
  { id: 'poco', name: 'POCO', image: brandCyanPoco },
  { id: 'nothing', name: 'Nothing', image: brandCyanNothing },
]

const BRAND_ORDER_BY_FILTER = {
  'all-repairs': ['apple', 'samsung', 'oneplus', 'vivo', 'xiaomi', 'oppo', 'realme', 'motorola', 'poco', 'nothing'],
  screen: ['samsung', 'apple', 'oneplus', 'vivo', 'oppo', 'xiaomi', 'realme', 'poco', 'motorola', 'nothing'],
  battery: ['apple', 'xiaomi', 'oneplus', 'realme', 'poco', 'samsung', 'vivo', 'oppo', 'motorola', 'nothing'],
  charging: ['vivo', 'oppo', 'xiaomi', 'realme', 'motorola', 'poco', 'samsung', 'oneplus', 'apple', 'nothing'],
  'back-glass': ['apple', 'nothing', 'samsung', 'oneplus', 'xiaomi', 'vivo', 'oppo', 'realme', 'motorola', 'poco'],
  'audio-mic': ['realme', 'xiaomi', 'poco', 'oppo', 'vivo', 'motorola', 'samsung', 'oneplus', 'apple', 'nothing'],
  camera: ['apple', 'samsung', 'vivo', 'oneplus', 'oppo', 'xiaomi', 'nothing', 'motorola', 'realme', 'poco'],
  'laptop-fix': ['apple', 'samsung', 'xiaomi', 'oneplus', 'vivo', 'oppo', 'realme', 'motorola', 'poco', 'nothing'],
}

const REPAIR_SLIDES = [
  {
    id: 0,
    targetId: 'rep-screen-lcd',
    tagEn: '30-MIN DOORSTEP FIX',
    tagHi: '30 मिनट डोरस्टेप सर्विस',
    titleEn: 'Change Your Display',
    titleHi: 'अपना डिस्प्ले बदलें',
    priceTextEn: 'Starting at ₹699',
    priceTextHi: 'शुरुआती ₹699 से',
    subEn: 'Original Quality • Free Home Visit • 6-Mo Warranty',
    subHi: 'ओरिजिनल क्वालिटी • फ्री होम विज़िट • 6 महीने वारंटी',
    ctaEn: 'Book Repair Now',
    ctaHi: 'रिपेयर बुक करें',
    image: heroDisplayFix,
    bgClass: 'from-[#082F49] via-[#0E5A78] to-[#0284C7]',
    glowClass: 'bg-cyan-300/35',
    badge: ['6', 'MONTHS', 'WARRANTY'],
  },
  {
    id: 1,
    targetId: 'rep-battery-std',
    tagEn: 'FAST DRAIN? FIXED IN 30 MINS',
    tagHi: 'बैटरी जल्दी खत्म? 30 मिनट में ठीक',
    titleEn: 'Original Battery Swap',
    titleHi: 'ओरिजिनल बैटरी रिप्लेस',
    priceTextEn: 'Starting at ₹499',
    priceTextHi: 'शुरुआती ₹499 से',
    subEn: '100% Health Cell • Safe Fit • Pay After Repair',
    subHi: '100% हेल्थ सेल • सेफ फिट • रिपेयर के बाद भुगतान',
    ctaEn: 'Book Battery Fix',
    ctaHi: 'बैटरी बुक करें',
    image: iconBattery,
    bgClass: 'from-[#064E3B] via-[#0F766E] to-[#0284C7]',
    glowClass: 'bg-emerald-300/35',
    badge: ['100%', 'HEALTH', 'CELL'],
  },
  {
    id: 2,
    targetId: 'rep-back-glass',
    tagEn: 'LASER PRECISION FIT',
    tagHi: 'लेज़र फिटिंग सर्विस',
    titleEn: 'Back Glass & Housing',
    titleHi: 'बैक ग्लास और बॉडी',
    priceTextEn: 'Starting at ₹599',
    priceTextHi: 'शुरुआती ₹599 से',
    subEn: 'Factory Seal Finish • Dust & Splash Safe',
    subHi: 'फैक्ट्री सील फिनिश • सुरक्षित फिटिंग',
    ctaEn: 'Fix Back Glass',
    ctaHi: 'बैक ग्लास ठीक करें',
    image: iconBackglass,
    bgClass: 'from-[#0C2D57] via-[#0369A1] to-[#0891B2]',
    glowClass: 'bg-sky-300/30',
    badge: ['LASER', 'CLEAN', 'FINISH'],
  },
  {
    id: 3,
    targetId: 'rep-charge-port',
    tagEn: 'SLOW OR NO CHARGING?',
    tagHi: 'चार्जिंग दिक्कत?',
    titleEn: 'Charging Port Repair',
    titleHi: 'चार्जिंग पोर्ट रिपेयर',
    priceTextEn: 'Starting at ₹399',
    priceTextHi: 'शुरुआती ₹399 से',
    subEn: 'Type-C & Lightning • Fast-Charge Restored',
    subHi: 'टाइप-C और लाइटनिंग • फास्ट चार्जिंग चालू',
    ctaEn: 'Fix Charging',
    ctaHi: 'चार्जिंग ठीक करें',
    image: iconCharging,
    bgClass: 'from-[#0F172A] via-[#0E7490] to-[#06B6D4]',
    glowClass: 'bg-amber-200/25',
    badge: ['30', 'MIN', 'SERVICE'],
  },
  {
    id: 4,
    targetId: 'rep-rear-cam',
    tagEn: 'BLURRY OR CRACKED LENS?',
    tagHi: 'कैमरा धुंधला या टूटा?',
    titleEn: 'Camera & Lens Fix',
    titleHi: 'कैमरा और लेंस रिपेयर',
    priceTextEn: 'Starting at ₹699',
    priceTextHi: 'शुरुआती ₹699 से',
    subEn: 'Crystal Sharp Focus • OIS Safe Calibration',
    subHi: 'शार्प फोकस • ओरिजिनल क्वालिटी लेंस',
    ctaEn: 'Fix Camera',
    ctaHi: 'कैमरा ठीक करें',
    image: iconCamera,
    bgClass: 'from-[#172554] via-[#0E5A78] to-[#0D9488]',
    glowClass: 'bg-cyan-200/30',
    badge: ['PRO', 'LENS', 'GRADE'],
  },
  {
    id: 5,
    targetId: 'rep-speaker',
    tagEn: 'LOW CALL VOICE?',
    tagHi: 'आवाज़ कम आ रही है?',
    titleEn: 'Speaker & Mic Repair',
    titleHi: 'स्पीकर और माइक रिपेयर',
    priceTextEn: 'Starting at ₹349',
    priceTextHi: 'शुरुआती ₹349 से',
    subEn: 'Loud Clear Audio • Free Diagnostics Visit',
    subHi: 'साफ़ आवाज़ • फ्री चेकअप विज़िट',
    ctaEn: 'Book Audio Fix',
    ctaHi: 'ऑडियो रिपेयर बुक',
    image: iconSpeaker,
    bgClass: 'from-[#083344] via-[#0E7490] to-[#1D4ED8]',
    glowClass: 'bg-sky-300/30',
    badge: ['FREE', 'HOME', 'CHECK'],
  },
  {
    id: 6,
    targetId: 'rep-lap-screen',
    tagEn: 'MACBOOK & WINDOWS',
    tagHi: 'MacBook और Windows',
    titleEn: 'Laptop Screen & Battery',
    titleHi: 'लैपटॉप स्क्रीन और बैटरी',
    priceTextEn: 'Starting at ₹899',
    priceTextHi: 'शुरुआती ₹899 से',
    subEn: 'Genuine Parts • On-Site Pickup & Delivery',
    subHi: 'ओरिजिनल पार्ट्स • फ्री पिकअप और डिलीवरी',
    ctaEn: 'Fix Laptop',
    ctaHi: 'लैपटॉप रिपेयर',
    image: laptopMacbook,
    bgClass: 'from-[#0C2D57] via-[#1E3A8A] to-[#0891B2]',
    glowClass: 'bg-cyan-300/25',
    badge: ['TOP', 'TECH', 'EXPERTS'],
  },
]

const SLIDE_COUNT = REPAIR_SLIDES.length
const LOOP_SLIDES = [
  { ...REPAIR_SLIDES[SLIDE_COUNT - 1], loopKey: 'rep-clone-last' },
  ...REPAIR_SLIDES.map((s) => ({ ...s, loopKey: `rep-real-${s.id}` })),
  { ...REPAIR_SLIDES[0], loopKey: 'rep-clone-first' },
]

export function RepairPage({
  lang,
  search,
  onSearchChange,
  entered = true,
  headingGlow = false,
  onSelectBrand,
  onSelectItem,
  onSearchSubmit,
  onSelectRepairService,
  onSlideAction,
  onViewAllCategories,
  onOpenVoice,
  onOpenCamera,
  onTriggerToast,
}) {
  const [filterId, setFilterId] = useState('all-repairs')
  const [trackIndex, setTrackIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(true)
  const touchStartX = useRef(0)
  const didSwipeRef = useRef(false)
  const brandRefs = useRef({})
  const prevBrandRectsRef = useRef({})

  const activeDot = (trackIndex - 1 + SLIDE_COUNT) % SLIDE_COUNT
  const cardSettle = entered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-65'

  const handleSelectFilter = (nextId) => {
    if (nextId === filterId) return
    const rects = {}
    Object.entries(brandRefs.current).forEach(([id, el]) => {
      if (el) rects[id] = el.getBoundingClientRect()
    })
    prevBrandRectsRef.current = rects
    setFilterId(nextId)
  }

  const moveTrack = (nextIndex) => {
    setIsAnimating(true)
    setTrackIndex(Math.max(0, Math.min(SLIDE_COUNT + 1, nextIndex)))
  }

  const goToDot = (dotIdx) => {
    setIsAnimating(true)
    setTrackIndex(dotIdx + 1)
  }

  const handleTransitionEnd = (e) => {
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
    }, 4500)
    return () => clearInterval(timer)
  }, [trackIndex])

  const orderedBrands = (BRAND_ORDER_BY_FILTER[filterId] || BRAND_ORDER_BY_FILTER['all-repairs'])
    .map((id) => REPAIR_BRANDS.find((b) => b.id === id))
    .filter(Boolean)
    .filter((b) => b.name.toLowerCase().includes(search.trim().toLowerCase()))

  const visiblePopularRepairs =
    filterId === 'all-repairs' || filterId === 'laptop-fix'
      ? POPULAR_REPAIRS
      : [
          ...POPULAR_REPAIRS.filter((r) => r.category === filterId),
          ...POPULAR_REPAIRS.filter((r) => r.category !== filterId),
        ]

  // Silky 720ms FLIP glide when switching repair filter pills
  useLayoutEffect(() => {
    const prevRects = prevBrandRectsRef.current
    if (!prevRects || Object.keys(prevRects).length === 0) return

    Object.entries(brandRefs.current).forEach(([id, el]) => {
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

    prevBrandRectsRef.current = {}
  }, [filterId])

  return (
    <>
      {/* Soft Ice-Cyan Search Strip (Mobile only — Desktop uses unified top bar) */}
      <section className="relative z-30 w-full border-b border-cyan-100 bg-[#ECFEFF] md:hidden">
        <div className="mx-auto w-full max-w-6xl px-3 pt-2 pb-1.5 sm:px-6 md:py-3.5 lg:px-8">
          <div className="relative">
          <div className="flex items-center gap-2.5 rounded-xl border border-cyan-200/80 bg-white px-3.5 py-2.5 shadow-[0_2px_8px_rgba(14,116,144,0.08)] md:px-4 md:py-3.5">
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
                  ? 'Search phone model for screen, battery repair...'
                  : 'स्क्रीन, बैटरी रिपेयर के लिए फ़ोन मॉडल खोजें...'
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
              className="cursor-pointer p-0.5 text-[#0E7490] transition hover:scale-110"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-[22px] md:w-[22px]" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => (onOpenCamera ? onOpenCamera() : onTriggerToast?.('Damage scan camera ready'))}
              aria-label="Scan damage"
              className="cursor-pointer p-0.5 text-[#0E7490] transition hover:scale-110"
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
            mode="repair"
            query={search}
            lang={lang}
            onSelectItem={(item) => {
              onSelectItem?.(item)
            }}
            onClear={() => onSearchChange('')}
            onViewAll={() => (search.trim() ? onSearchSubmit?.(search.trim()) : onViewAllCategories?.())}
          />
          </div>

          {/* Repair Category Filter Pills */}
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-2.5 md:gap-2">
            {REPAIR_FILTERS.map((item) => {
              const active = filterId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFilter(item.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                    active
                      ? 'border-[#0891B2] bg-gradient-to-r from-[#0E7490] to-[#06B6D4] text-white shadow-[0_3px_10px_rgba(8,145,178,0.28)]'
                      : 'border-cyan-200/80 bg-white text-[#155E75] hover:border-cyan-300 hover:bg-cyan-50'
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
        {/* Heading (mobile only; desktop opens directly with full-bleed hero banner) */}
        <section className="mx-auto w-full max-w-6xl px-3 pt-2 sm:px-6 md:hidden">
          <h2 className="text-[17px] leading-tight font-extrabold tracking-tight text-slate-900 sm:text-xl md:text-[26px]">
            {lang === 'en' ? 'Doorstep Mobile Repair' : 'डोरस्टेप मोबाइल रिपेयर'}
          </h2>
        </section>

        {/* Infinite Seamless Ocean-Blue Hero Carousel — True Full-Bleed on Desktop */}
        <section
          className={`mx-auto w-full max-w-6xl pt-1.5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:max-w-none md:pt-0 ${cardSettle}`}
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
              {LOOP_SLIDES.map((item) => (
                <div key={item.loopKey} className="w-full shrink-0 px-3 sm:px-6 md:px-0">
                  <div
                    onClick={() => {
                      if (!didSwipeRef.current) onSlideAction(item)
                    }}
                    className={`relative flex h-[156px] w-full cursor-pointer items-stretch justify-between gap-2 overflow-hidden rounded-2xl border-2 border-cyan-300/75 bg-gradient-to-br shadow-[0_8px_22px_rgba(12,45,87,0.24)] sm:h-[220px] md:h-[330px] md:rounded-none md:border-x-0 md:border-t-0 md:border-b-2 md:border-cyan-300/50 md:px-16 md:shadow-none lg:h-[380px] lg:px-24 xl:h-[410px] xl:px-28 ${item.bgClass}`}
                  >
                    <div
                      className={`pointer-events-none absolute -right-6 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full blur-3xl sm:h-60 sm:w-60 md:right-24 md:h-80 md:w-80 lg:h-96 lg:w-96 ${item.glowClass}`}
                    />
                    <div className="pointer-events-none absolute top-0 left-1/3 hidden h-72 w-72 -translate-y-1/3 rounded-full bg-white/8 blur-3xl md:block" />

                    <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-3.5 pr-1 sm:p-6 md:justify-center md:gap-4 md:py-8 md:pr-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-300/20 px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-amber-200 backdrop-blur-sm sm:px-3 sm:py-1 sm:text-xs">
                            <span>⚡</span>
                            <span className="truncate">{lang === 'en' ? item.tagEn : item.tagHi}</span>
                          </span>
                          <span className="hidden items-center gap-1 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm md:inline-flex">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                            {lang === 'en' ? 'Doorstep Mobile Repair' : 'डोरस्टेप मोबाइल रिपेयर'}
                          </span>
                        </div>

                        <h3 className="mt-2 truncate text-[18px] leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:mt-3 md:text-5xl lg:text-[56px]">
                          {lang === 'en' ? item.titleEn : item.titleHi}
                        </h3>

                        <p className="mt-0.5 text-[14px] leading-tight font-extrabold text-amber-300 sm:text-xl md:mt-2 md:text-2xl lg:text-[30px]">
                          {lang === 'en' ? item.priceTextEn : item.priceTextHi}
                        </p>

                        <p className="mt-1 line-clamp-2 text-[10px] font-medium text-cyan-50/90 sm:text-xs md:mt-2 md:max-w-xl md:text-[15px]">
                          {lang === 'en' ? item.subEn : item.subHi}
                        </p>

                        <div className="mt-3.5 hidden flex-wrap items-center gap-2 md:flex">
                          {[
                            lang === 'en' ? '✓ 30-Min Home Visit' : '✓ 30 मिनट होम विज़िट',
                            lang === 'en' ? '✓ Genuine Spare Parts' : '✓ जेनुइन स्पेयर पार्ट्स',
                            lang === 'en' ? '✓ Pay After Repair' : '✓ रिपेयर के बाद भुगतान',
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
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FDE047] to-[#F59E0B] px-3 py-1.5 text-[11px] font-extrabold text-slate-950 shadow-lg transition hover:brightness-105 active:scale-95 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm md:px-6 md:py-3 md:text-[15px]"
                        >
                          <span>📅</span>
                          <span>{lang === 'en' ? item.ctaEn : item.ctaHi}</span>
                          <span>→</span>
                        </button>
                        <span className="hidden text-[12px] font-semibold text-cyan-50/85 lg:inline">
                          {lang === 'en'
                            ? '6-Month Repair Warranty • Certified Technicians'
                            : '6 महीने रिपेयर वारंटी • सर्टिफाइड टेक्नीशियन'}
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 flex w-[40%] shrink-0 items-center justify-center p-2 pr-2.5 sm:w-[38%] sm:p-4 sm:pr-14 md:w-[40%] md:p-6 md:pr-24 lg:w-[42%] lg:pr-28">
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

          {/* 7 Pagination Dots */}
          <div className="mt-1.5 flex items-center justify-center gap-1.5 px-3 md:mt-3.5 md:gap-2">
            {REPAIR_SLIDES.map((dot, idx) => (
              <button
                key={dot.id}
                type="button"
                onClick={() => goToDot(idx)}
                aria-label={`Repair slide ${idx + 1}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 md:h-2 ${
                  activeDot === idx
                    ? 'w-6 bg-[#0891B2] md:w-8'
                    : 'w-1.5 bg-slate-300 hover:bg-cyan-300 md:w-2'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Popular Repairs Row (matches mockup!) */}
        <section className="mx-auto w-full max-w-6xl px-3 pt-2 sm:px-6 md:max-w-none md:px-4 md:pt-7 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] leading-tight font-extrabold tracking-tight text-slate-900 sm:text-xl md:text-[24px]">
              {lang === 'en' ? 'Popular Repairs' : 'लोकप्रिय रिपेयर'}
            </h2>
            <button
              type="button"
              onClick={onViewAllCategories}
              className="cursor-pointer text-[11.5px] font-semibold text-[#0891B2] transition hover:text-[#0E7490] sm:text-sm"
            >
              {lang === 'en' ? 'View All' : 'सभी देखें'} <span className="text-sm">›</span>
            </button>
          </div>

          <div
            className={`mt-1.5 flex items-stretch gap-2 overflow-x-auto pb-0.5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-5 md:grid md:grid-cols-6 md:gap-x-5 md:gap-y-6 md:overflow-visible ${cardSettle}`}
            style={{ transitionDelay: entered ? '80ms' : '0ms' }}
          >
            {visiblePopularRepairs.map((rep) => {
              const isHighlighted = filterId === rep.category
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => onSelectRepairService(rep)}
                  className={`group flex min-w-[110px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border bg-white px-2 py-1.5 text-left shadow-[0_2px_8px_rgba(14,116,144,0.06)] transition active:scale-95 md:min-w-0 md:flex-col md:items-center md:rounded-none md:border-0 md:bg-transparent md:p-1 md:text-center md:shadow-none md:hover:border-transparent md:hover:bg-transparent ${
                    isHighlighted
                      ? 'border-[#06B6D4] ring-1 ring-cyan-200 bg-cyan-50/40 md:ring-0'
                      : 'border-slate-200/85 hover:border-cyan-300 hover:bg-cyan-50/30'
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center md:h-24 md:w-24 lg:h-28 lg:w-28 xl:h-32 xl:w-32">
                    <img
                      src={rep.image}
                      alt={lang === 'en' ? rep.nameEn : rep.nameHi}
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-250 md:group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="min-w-0 md:mt-2">
                    <p className={`truncate text-[11.5px] leading-tight font-extrabold transition-colors md:text-[14px] ${
                      isHighlighted ? 'text-slate-900 md:text-[#0E7490]' : 'text-slate-900 md:group-hover:text-[#0E7490]'
                    }`}>
                      {lang === 'en' ? rep.nameEn : rep.nameHi}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-500 md:text-[12px]">
                      {lang === 'en' ? `From ${rep.price}` : `${rep.price} से`}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Brands We Repair (3D Cyan-Teal Pedestal Logos!) */}
        <section
          data-brand-section
          className="mx-auto w-full max-w-6xl px-3 pt-2.5 pb-2 sm:px-6 md:max-w-none md:px-4 md:pt-8 md:pb-6 lg:px-8 xl:px-12"
        >
          <div className="flex items-center justify-between">
            <h2
              data-brand-heading
              className={`inline-block origin-left text-[16.5px] leading-tight font-extrabold tracking-tight transition-all duration-350 ease-out sm:text-xl md:text-[26px] ${
                headingGlow
                  ? 'scale-[1.03] text-[#0E7490] drop-shadow-[0_0_14px_rgba(6,182,212,0.58)]'
                  : 'scale-100 text-slate-900'
              }`}
            >
              {lang === 'en' ? 'Brands We Repair' : 'हम ये ब्रांड रिपेयर करते हैं'}
            </h2>
            <button
              type="button"
              onClick={onViewAllCategories}
              className="cursor-pointer text-[12px] font-semibold text-[#0891B2] transition hover:text-[#0E7490] sm:text-sm"
            >
              {lang === 'en' ? 'All Models' : 'सभी मॉडल'} <span className="text-sm">›</span>
            </button>
          </div>

          <div
            className={`transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardSettle}`}
            style={{ transitionDelay: entered ? '120ms' : '0ms' }}
          >
            {orderedBrands.length === 0 ? (
              <div className="my-6 rounded-xl border border-dashed border-cyan-200 bg-cyan-50/50 py-8 text-center text-sm font-medium text-slate-500">
                {lang === 'en' ? 'No matching brand found' : 'कोई ब्रांड नहीं मिला'}
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-5 gap-x-0.5 gap-y-2.5 sm:mt-4 sm:gap-4 md:mt-6 md:gap-x-6 md:gap-y-8">
                {orderedBrands.map((brand) => (
                  <button
                    key={brand.id}
                    ref={(el) => {
                      if (el) brandRefs.current[brand.id] = el
                    }}
                    type="button"
                    onClick={() => onSelectBrand(brand)}
                    className="group relative flex cursor-pointer flex-col items-center rounded-xl py-1 will-change-transform hover:bg-cyan-50/75 active:scale-95 sm:rounded-2xl sm:border sm:border-transparent sm:p-3 sm:hover:border-cyan-200 sm:hover:shadow-sm md:rounded-none md:border-0 md:bg-transparent md:p-1 md:hover:border-transparent md:hover:bg-transparent md:hover:shadow-none"
                  >
                    <div className="flex h-[64px] w-[64px] items-center justify-center sm:h-22 sm:w-22 md:h-36 md:w-36 lg:h-40 lg:w-40 xl:h-44 xl:w-44">
                      <img
                        src={brand.image}
                        alt={brand.name}
                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-250 group-hover:-translate-y-0.5 group-hover:scale-105 md:group-hover:translate-y-0 md:group-hover:scale-[1.04]"
                      />
                    </div>
                    <span className="mt-1 text-center text-[11.5px] leading-tight font-semibold text-slate-800 transition-colors sm:mt-1.5 sm:text-[13px] md:mt-2 md:text-[15.5px] md:font-bold md:group-hover:text-[#0E7490]">
                      {brand.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Free Doorstep Visit Ribbon Banner */}
        <section
          className={`mt-2 w-full border-t border-cyan-100 bg-gradient-to-b from-white via-[#ECFEFF] to-[#E0F2FE] py-3.5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:mt-4 md:py-5 ${cardSettle}`}
          style={{ transitionDelay: entered ? '160ms' : '0ms' }}
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-3 text-center sm:px-6 md:max-w-none md:px-4 lg:px-8 xl:px-12">
            <div className="flex items-center justify-center gap-1.5 text-[12.5px] font-black tracking-tight text-[#0C2D57] sm:text-sm md:text-lg">
              <span className="text-amber-500">⚡</span>
              <span>
                {lang === 'en'
                  ? 'FREE DOORSTEP VISIT • Pay After Repair'
                  : 'फ्री डोरस्टेप विज़िट • रिपेयर के बाद भुगतान'}
              </span>
              <span className="text-amber-500">⚡</span>
            </div>
            <p className="mt-0.5 text-[10.5px] font-semibold text-slate-600 sm:text-xs md:text-sm">
              {lang === 'en'
                ? 'No visit charge • 100% transparent pricing • Cash on delivery'
                : 'कोई विज़िट चार्ज नहीं • 100% पारदर्शी कीमत • कैश ऑन डिलीवरी'}
            </p>
          </div>
        </section>
      </main>
    </>
  )
}
