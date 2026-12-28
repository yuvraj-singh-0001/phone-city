import { useEffect, useRef, useState } from 'react'
import logoMascotImg from './assets/logo-mascot.png'
import logoFullImg from './assets/logo-phone-city.png'
import { BRANDS, HERO_SLIDES, LOCATIONS, UI_TEXT } from './data/homeData'
import {
  BuyRefurbIcon,
  CoinIcon,
  LocationPinIcon,
  QuoteClockIcon,
  RepairIcon,
  SellPhoneIcon,
  WhatsAppIcon,
} from './components/Icons'
import { CashDealsRibbon, TopValueBadge } from './components/PromoGraphics'
import { ViewAllView } from './components/ViewAllView'
import { ALL_CATALOG_ITEMS } from './data/catalogData'

const QUICK_ACTION_STYLES = [
  {
    id: 'sell',
    icon: SellPhoneIcon,
    accentBar: 'border-b-[#F59E0B]',
    checkBg: 'bg-[#F59E0B]',
    activeText: 'text-[#4C1D95]',
  },
  {
    id: 'buy',
    icon: BuyRefurbIcon,
    accentBar: 'border-b-[#EC4899]',
    checkBg: 'bg-[#EC4899]',
    activeText: 'text-[#4C1D95]',
  },
  {
    id: 'repair',
    icon: RepairIcon,
    accentBar: 'border-b-[#06B6D4]',
    checkBg: 'bg-[#06B6D4]',
    activeText: 'text-[#4C1D95]',
  },
  {
    id: 'quote',
    icon: QuoteClockIcon,
    accentBar: 'border-b-[#7C3AED]',
    checkBg: 'bg-[#7C3AED]',
    activeText: 'text-[#4C1D95]',
  },
]

const SLIDE_COUNT = HERO_SLIDES.length
const LOOP_SLIDES = [
  { ...HERO_SLIDES[SLIDE_COUNT - 1], loopKey: 'clone-last' },
  ...HERO_SLIDES.map((s) => ({ ...s, loopKey: `real-${s.id}` })),
  { ...HERO_SLIDES[0], loopKey: 'clone-first' },
]

function App() {
  const [lang, setLang] = useState('en')
  const [location, setLocation] = useState('Delhi NCR')
  const [search, setSearch] = useState('')
  const [trackIndex, setTrackIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [activeService, setActiveService] = useState('sell')
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [showLocationSheet, setShowLocationSheet] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [viewAllOpen, setViewAllOpen] = useState(false)
  const touchStartX = useRef(0)

  const t = UI_TEXT[lang]
  const activeDot = (trackIndex - 1 + SLIDE_COUNT) % SLIDE_COUNT

  // Keep mobile hardware/gesture Back button synced with in-app screens & modals
  const pushNavState = (patch) => {
    const current = window.history.state?.pc || {
      tab: 'home',
      viewAll: false,
      quoteId: null,
      location: false,
      menu: false,
    }
    window.history.pushState({ pc: { ...current, ...patch } }, '')
  }

  const openViewAll = () => {
    setViewAllOpen(true)
    pushNavState({ viewAll: true, quoteId: null, location: false, menu: false })
  }

  const openQuote = (item) => {
    setSelectedBrand(item)
    pushNavState({ quoteId: item.id, location: false, menu: false })
  }

  const openLocationSheet = () => {
    setShowLocationSheet(true)
    pushNavState({ location: true, menu: false })
  }

  const openMenuDrawer = () => {
    setShowMenu(true)
    pushNavState({ menu: true, location: false })
  }

  const selectTab = (tabId) => {
    if (tabId === activeTab) return
    setActiveTab(tabId)
    pushNavState({ tab: tabId, viewAll: false, quoteId: null, location: false, menu: false })
  }

  const closeTopOverlay = (fallback) => {
    if (window.history.state?.pc) {
      window.history.back()
    } else {
      fallback()
    }
  }

  useEffect(() => {
    const handlePopState = (e) => {
      const s = e.state?.pc
      if (!s) {
        setActiveTab('home')
        setViewAllOpen(false)
        setSelectedBrand(null)
        setShowLocationSheet(false)
        setShowMenu(false)
        return
      }
      setActiveTab(s.tab || 'home')
      setViewAllOpen(Boolean(s.viewAll))
      setShowLocationSheet(Boolean(s.location))
      setShowMenu(Boolean(s.menu))
      if (s.quoteId) {
        const found = ALL_CATALOG_ITEMS.find((item) => item.id === s.quoteId) || null
        setSelectedBrand(found)
      } else {
        setSelectedBrand(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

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

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const filteredBrands = BRANDS.filter((brand) =>
    brand.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  const visibleBrands = filteredBrands.slice(0, 10)

  const triggerToast = (msg) => setToast(msg)

  const navItems = [
    { id: 'home', label: t.nav.home },
    { id: 'categories', label: t.nav.categories },
    { id: 'account', label: t.nav.account },
    { id: 'cart', label: t.nav.cart, badge: '2' },
    { id: 'support', label: t.nav.support },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-white">
      {/* Top Purple Gradient Header — full width on every screen */}
      <header className="relative w-full bg-gradient-to-b from-[#5E22B8] via-[#6D28D9] to-[#7D36D6] text-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(circle_at_top_right,rgba(196,181,253,0.28),transparent_65%)]" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-3 pt-3.5 pb-3 sm:px-6 md:pt-4 md:pb-5 lg:px-8">
          {/* Brand, Desktop Nav & Controls Row */}
          <div className="flex items-center justify-between gap-3">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault()
                selectTab('home')
              }}
              aria-label="Phone City Home"
              className="flex shrink-0 items-center gap-2 transition active:scale-95 md:gap-2.5"
            >
              <img
                src={logoMascotImg}
                alt="Phone City"
                className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_3px_6px_rgba(20,5,50,0.35)] md:h-12 md:w-12"
              />
              <div className="leading-tight">
                <h1 className="text-[21px] font-extrabold tracking-tight text-white md:text-2xl">
                  Phone City
                </h1>
                <p className="text-[9px] font-semibold tracking-[0.14em] text-amber-300 uppercase md:text-[10px]">
                  {t.tagline}
                </p>
              </div>
            </a>

            {/* Desktop Navigation Links (hidden on mobile, shown md+) */}
            <nav aria-label="Desktop navigation" className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    selectTab(item.id)
                    if (item.id !== 'home') triggerToast(`${item.label} selected`)
                  }}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    activeTab === item.id
                      ? 'bg-white/20 text-white shadow-inner'
                      : 'text-purple-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.id === 'support' && <WhatsAppIcon className="h-4 w-4" />}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-extrabold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              {/* Language Toggle Pill */}
              <div
                className="flex items-center rounded-full bg-white/25 p-0.5 backdrop-blur-sm"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition md:px-3 md:py-1 md:text-xs ${
                    lang === 'hi' ? 'bg-white text-[#5B21B6] shadow-sm' : 'text-white/95'
                  }`}
                >
                  हि
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition md:px-3 md:py-1 md:text-xs ${
                    lang === 'en' ? 'bg-white text-[#5B21B6] shadow-sm' : 'text-white/95'
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Hamburger Menu (Mobile & Tablet) */}
              <button
                type="button"
                onClick={openMenuDrawer}
                aria-label="Open menu"
                className="flex h-8 w-8 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-lg transition hover:bg-white/15 active:scale-95 md:hidden"
              >
                <span className="h-[2px] w-5 rounded-full bg-white" />
                <span className="h-[2px] w-5 rounded-full bg-white" />
                <span className="h-[2px] w-5 rounded-full bg-white" />
              </button>
            </div>
          </div>

          {/* 4 Service Switcher Cards — Solid White Active vs Frosted Inactive */}
          <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5 md:mt-4 md:gap-3.5">
            {QUICK_ACTION_STYLES.map((item, idx) => {
              const Icon = item.icon
              const isSelected = activeService === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setActiveService(item.id)
                    if (item.id !== 'sell') {
                      triggerToast(`${t.actions[idx]} screen coming soon`)
                    }
                  }}
                  className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-1.5 transition-all duration-200 active:scale-95 sm:flex-row sm:gap-2 sm:px-3 sm:py-2 md:px-4 md:py-2.5 ${
                    isSelected
                      ? `border-white border-b-[3px] bg-white shadow-[0_8px_20px_rgba(25,8,60,0.28)] -translate-y-0.5 z-10 ${item.accentBar}`
                      : 'border-white/20 bg-white/15 backdrop-blur-sm hover:border-white/35 hover:bg-white/25'
                  }`}
                >
                  {isSelected && (
                    <span
                      className={`absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black text-white shadow-sm ring-2 ring-white ${item.checkBg}`}
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                  )}

                  <span
                    className={`relative z-10 shrink-0 transition duration-200 ${
                      isSelected ? 'scale-105' : 'opacity-90 group-hover:scale-105 group-hover:opacity-100'
                    }`}
                  >
                    <Icon />
                  </span>
                  <span
                    className={`relative z-10 mt-0.5 text-center text-[10px] leading-tight tracking-tight sm:mt-0 sm:text-left sm:text-xs md:text-sm ${
                      isSelected ? `font-extrabold ${item.activeText}` : 'font-semibold text-white'
                    }`}
                  >
                    {t.actions[idx]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Location & Rewards Row */}
          <div className="mt-3 flex items-center justify-between gap-2 pt-0.5 md:mt-4">
            <button
              type="button"
              onClick={openLocationSheet}
              className="flex min-w-0 cursor-pointer items-center gap-1 text-left text-[11.5px] font-medium text-white/95 transition hover:text-white sm:text-xs md:text-sm"
            >
              <LocationPinIcon className="h-3.5 w-3.5 shrink-0 text-white md:h-4 md:w-4" />
              <span className="truncate">
                {t.pickupPrefix} • <span className="font-bold">{location}</span>
              </span>
              <span className="text-sm leading-none text-white/80">›</span>
            </button>

            <button
              type="button"
              onClick={() => triggerToast('You have 2 Phone City Reward Coins!')}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white shadow-inner backdrop-blur-sm transition hover:bg-white/30 md:px-3.5 md:py-1 md:text-sm"
            >
              <CoinIcon className="h-4 w-4 md:h-4.5 md:w-4.5" />
              <span>2</span>
            </button>
          </div>
        </div>
      </header>

      {/* Search Strip */}
      <section className="w-full border-b border-purple-100 bg-[#F2ECFD]">
        <div className="mx-auto w-full max-w-6xl px-3 py-2.5 sm:px-6 md:py-3.5 lg:px-8">
          <div className="flex items-center gap-2.5 rounded-xl border border-purple-200/80 bg-white px-3.5 py-3 shadow-[0_2px_8px_rgba(109,40,217,0.08)] md:px-4 md:py-3.5">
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-[13px] font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="cursor-pointer rounded-full px-1.5 text-xs font-bold text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerToast('Voice search ready')}
              aria-label="Voice search"
              className="cursor-pointer p-0.5 text-[#6D28D9] transition hover:scale-110"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-[22px] md:w-[22px]" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => triggerToast('Phone scan camera ready')}
              aria-label="Scan phone"
              className="cursor-pointer p-0.5 text-[#6D28D9] transition hover:scale-110"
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
        </div>
      </section>

      {/* Main Fluid Content */}
      <main className="flex-1 bg-white pb-20 md:pb-0">
        {/* Hero Promo Banner Carousel — Seamless Infinite Loop Slider */}
        <section className="mx-auto w-full max-w-6xl pt-3 md:pt-6">
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX
            }}
            onTouchEnd={(e) => {
              const delta = e.changedTouches[0].clientX - touchStartX.current
              if (Math.abs(delta) > 40) {
                moveTrack(delta < 0 ? trackIndex + 1 : trackIndex - 1)
              }
            }}
            className="w-full overflow-hidden py-1"
          >
            <div
              onTransitionEnd={handleTrackTransitionEnd}
              className={`flex will-change-transform ${
                isAnimating ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
              }`}
              style={{ transform: `translateX(-${trackIndex * 100}%)` }}
            >
              {LOOP_SLIDES.map((item) => (
                <div key={item.loopKey} className="w-full shrink-0 px-3 sm:px-6 lg:px-8">
                  <div
                    className={`relative flex h-[176px] w-full items-stretch justify-between gap-2 overflow-hidden rounded-2xl border-2 border-amber-300/80 bg-gradient-to-br shadow-[0_8px_20px_rgba(76,29,149,0.2)] sm:h-[220px] md:h-[270px] md:rounded-3xl lg:h-[310px] ${item.bgClass}`}
                  >
                    {/* Soft decorative glow behind the right product image */}
                    <div
                      className={`pointer-events-none absolute -right-6 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full blur-3xl sm:h-60 sm:w-60 md:h-72 md:w-72 ${item.glowClass}`}
                    />

                    {/* Left Text & CTA Column */}
                    <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-3.5 pr-1 sm:p-6 md:p-8 lg:p-10">
                      <div>
                        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-slate-900 shadow sm:px-3 sm:py-1 sm:text-xs">
                          {lang === 'en' ? item.tagEn : item.tagHi}
                        </span>

                        <h2 className="mt-2 truncate text-[18px] leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:mt-3 md:text-4xl lg:text-[42px]">
                          {lang === 'en' ? item.titleEn : item.titleHi}
                        </h2>

                        <p className="mt-0.5 text-[14px] leading-tight font-extrabold text-amber-300 sm:text-xl md:mt-1.5 md:text-2xl">
                          {lang === 'en' ? item.priceEn : item.priceHi}
                        </p>

                        <p className="mt-1 line-clamp-2 text-[10px] font-medium text-white/85 sm:text-xs md:mt-2 md:text-sm">
                          {lang === 'en' ? item.subEn : item.subHi}
                        </p>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            triggerToast(
                              `${lang === 'en' ? item.titleEn : item.titleHi} — opened`,
                            )
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r px-3 py-1.5 text-[11px] font-bold text-white shadow-lg ring-1 ring-white/25 transition hover:brightness-110 active:scale-95 sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm md:px-5 md:py-2.5 md:text-base ${item.btnClass}`}
                        >
                          <span className="text-amber-300">⚡</span>
                          <span>{lang === 'en' ? item.ctaEn : item.ctaHi}</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>

                    {/* Right Dedicated Image Stage — Always Fully Visible, Never Clipped */}
                    <div className="relative z-10 flex w-[40%] shrink-0 items-center justify-center p-2.5 pr-3 sm:w-[38%] sm:p-4 sm:pr-14 md:w-[36%] md:p-5 md:pr-20 lg:pr-24">
                      <img
                        src={item.image}
                        alt={lang === 'en' ? item.titleEn : item.titleHi}
                        className="max-h-full max-w-full object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.4)] transition-transform duration-500 hover:scale-105"
                      />
                    </div>

                    {/* Corner Ornate Badge (Desktop/Tablet) */}
                    <div className="pointer-events-none absolute right-3 bottom-3 z-20 hidden sm:block md:right-5 md:bottom-4">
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

        {/* Select Your Brand to Sell */}
        <section className="mx-auto w-full max-w-6xl px-3 pt-3.5 pb-2 sm:px-6 md:pt-8 md:pb-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-[17.5px] font-extrabold tracking-tight text-slate-900 sm:text-xl md:text-[26px]">
              {t.selectBrand}
            </h2>
            <button
              type="button"
              onClick={openViewAll}
              className="cursor-pointer text-[12px] font-semibold text-[#6D28D9] transition hover:text-[#5B21B6] sm:text-sm"
            >
              {t.viewAll} <span className="text-sm">›</span>
            </button>
          </div>

          {visibleBrands.length === 0 ? (
            <div className="my-6 rounded-xl border border-dashed border-purple-200 bg-purple-50/60 py-8 text-center text-sm font-medium text-slate-500">
              {t.noBrands}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-5 gap-x-0.5 gap-y-3 sm:mt-4 sm:gap-4 md:mt-5 md:gap-5">
              {visibleBrands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => openQuote(brand)}
                  className="group flex cursor-pointer flex-col items-center rounded-xl py-1 transition hover:bg-purple-50/80 active:scale-95 sm:rounded-2xl sm:border sm:border-transparent sm:p-3 sm:hover:border-purple-200 sm:hover:shadow-sm"
                >
                  <div className="flex h-[64px] w-[64px] items-center justify-center sm:h-22 sm:w-22 md:h-26 md:w-26">
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-1 text-center text-[11.5px] leading-tight font-semibold text-slate-800 sm:mt-1.5 sm:text-[13px] md:text-[15px]">
                    {brand.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Instant Cash Deals Ribbon Banner */}
        <section className="mt-2 w-full bg-gradient-to-b from-white via-[#F5F0FF] to-[#EDE5FF] pt-1 pb-5 md:mt-4">
          <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8">
            <CashDealsRibbon title={t.cashDealsTitle} subtitle={t.cashDealsSub} />
          </div>
        </section>
      </main>

      {/* Desktop Footer (hidden on mobile where bottom nav bar sits) */}
      <footer className="hidden w-full border-t border-purple-100 bg-[#FAF7FF] md:block">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-xs text-slate-600 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <img src={logoFullImg} alt="Phone City" className="h-8 w-auto object-contain" />
          </div>
          <p className="font-medium text-slate-500">
            {t.pickupPrefix} • {location}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (only on mobile / < md) */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex w-full items-center justify-around border-t border-slate-200/90 bg-white/95 px-1 pt-1.5 pb-2 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur md:hidden"
      >
        {/* Home */}
        <button
          type="button"
          onClick={() => selectTab('home')}
          className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
        >
          {activeTab === 'home' && (
            <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-[#6D28D9]" />
          )}
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${activeTab === 'home' ? 'text-[#6D28D9]' : 'text-slate-500'}`}
            fill={activeTab === 'home' ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              d="M3.5 10.8L12 3.5l8.5 7.3V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9.2Z"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className={`text-[10px] font-semibold ${
              activeTab === 'home' ? 'text-[#6D28D9]' : 'text-slate-600'
            }`}
          >
            {t.nav.home}
          </span>
        </button>

        {/* Categories */}
        <button
          type="button"
          onClick={() => {
            selectTab('categories')
            triggerToast('Categories view')
          }}
          className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
        >
          {activeTab === 'categories' && (
            <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-[#6D28D9]" />
          )}
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${
              activeTab === 'categories' ? 'text-[#6D28D9]' : 'text-slate-500'
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
          </svg>
          <span
            className={`text-[10px] font-semibold ${
              activeTab === 'categories' ? 'text-[#6D28D9]' : 'text-slate-600'
            }`}
          >
            {t.nav.categories}
          </span>
        </button>

        {/* Account */}
        <button
          type="button"
          onClick={() => {
            selectTab('account')
            triggerToast('Account profile')
          }}
          className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
        >
          {activeTab === 'account' && (
            <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-[#6D28D9]" />
          )}
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${activeTab === 'account' ? 'text-[#6D28D9]' : 'text-slate-500'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="9.5" r="2.8" />
            <path d="M7.2 18.2a5.8 5.8 0 0 1 9.6 0" strokeLinecap="round" />
          </svg>
          <span
            className={`text-[10px] font-semibold ${
              activeTab === 'account' ? 'text-[#6D28D9]' : 'text-slate-600'
            }`}
          >
            {t.nav.account}
          </span>
        </button>

        {/* Cart */}
        <button
          type="button"
          onClick={() => {
            selectTab('cart')
            triggerToast('2 items in your Cart')
          }}
          className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
        >
          {activeTab === 'cart' && (
            <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-[#6D28D9]" />
          )}
          <span className="relative">
            <svg
              viewBox="0 0 24 24"
              className={`h-5 w-5 ${activeTab === 'cart' ? 'text-[#6D28D9]' : 'text-slate-500'}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="19" r="1.4" fill="currentColor" />
              <circle cx="17" cy="19" r="1.4" fill="currentColor" />
            </svg>
            <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[9px] font-extrabold text-white ring-2 ring-white">
              2
            </span>
          </span>
          <span
            className={`text-[10px] font-semibold ${
              activeTab === 'cart' ? 'text-[#6D28D9]' : 'text-slate-600'
            }`}
          >
            {t.nav.cart}
          </span>
        </button>

        {/* Support (WhatsApp) */}
        <button
          type="button"
          onClick={() => {
            selectTab('support')
            triggerToast('WhatsApp Support connecting...')
          }}
          className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
        >
          {activeTab === 'support' && (
            <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-emerald-500" />
          )}
          <WhatsAppIcon className="h-[21px] w-[21px]" />
          <span className="text-[10px] font-semibold text-slate-600">{t.nav.support}</span>
        </button>
      </nav>

      {/* Floating Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur md:bottom-6 md:text-sm">
          {toast}
        </div>
      )}

      {/* Full View All Brands & Devices Screen */}
      {viewAllOpen && (
        <ViewAllView
          lang={lang}
          onClose={() => closeTopOverlay(() => setViewAllOpen(false))}
          onSelectItem={(item) => openQuote(item)}
        />
      )}

      {/* Brand / Device Quote Modal / Mobile Bottom Sheet */}
      {selectedBrand && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
          onClick={() => closeTopOverlay(() => setSelectedBrand(null))}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />
            <div className="flex items-center gap-4">
              <img
                src={selectedBrand.image}
                alt={selectedBrand.name}
                className={`h-20 w-20 object-contain mix-blend-multiply ${selectedBrand.imgClass || ''}`}
              />
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedBrand.name}</h3>
                <p className="text-xs text-slate-500">
                  {t.popularModel}:{' '}
                  <span className="font-semibold text-slate-700">{selectedBrand.popular}</span>
                </p>
                <p className="mt-1 text-sm font-bold text-[#6D28D9]">
                  {t.estUpto} {selectedBrand.topPrice}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                  {lang === 'en'
                    ? 'Final price depends on device condition'
                    : 'अंतिम कीमत डिवाइस की कंडीशन पर निर्भर करेगी'}
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerToast(`Opening 60s quote for ${selectedBrand.name}`)
                  closeTopOverlay(() => setSelectedBrand(null))
                }}
                className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] py-2.5 text-sm font-bold text-white shadow-md active:scale-95"
              >
                ⚡ {t.getExactPrice}
              </button>
              <button
                type="button"
                onClick={() => closeTopOverlay(() => setSelectedBrand(null))}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Picker Modal / Mobile Bottom Sheet */}
      {showLocationSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
          onClick={() => closeTopOverlay(() => setShowLocationSheet(false))}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />
            <h3 className="text-base font-extrabold text-slate-900">{t.chooseCity}</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {LOCATIONS.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setLocation(city)
                    closeTopOverlay(() => setShowLocationSheet(false))
                    triggerToast(`Pickup city set to ${city}`)
                  }}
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
      )}

      {/* Slide-Over Mobile Menu Drawer */}
      {showMenu && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => closeTopOverlay(() => setShowMenu(false))}
        >
          <div
            className="flex h-full w-64 flex-col bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-base font-extrabold text-[#5B21B6]">{t.menuTitle}</span>
              <button
                type="button"
                onClick={() => closeTopOverlay(() => setShowMenu(false))}
                className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="mt-3 flex flex-col gap-1">
              {[...t.actions, 'Track Order', 'Store Locator', 'Help Center'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    closeTopOverlay(() => setShowMenu(false))
                    triggerToast(item)
                  }}
                  className="cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-purple-50 hover:text-[#6D28D9]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
