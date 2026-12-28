import { useEffect, useMemo, useState } from 'react'
import { ALL_CATALOG_ITEMS, CATALOG_CATEGORIES } from '../data/catalogData'

function CategoryIcon({ id, className = 'h-4 w-4' }) {
  switch (id) {
    case 'phones':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
          <path d="M10.5 18h3" strokeLinecap="round" />
        </svg>
      )
    case 'laptops':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="4" y="5" width="16" height="11" rx="1.8" />
          <path d="M2.5 19h19" strokeLinecap="round" />
        </svg>
      )
    case 'audio':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" strokeLinecap="round" />
          <rect x="3.5" y="13" width="3.5" height="6.5" rx="1.5" />
          <rect x="17" y="13" width="3.5" height="6.5" rx="1.5" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </svg>
      )
  }
}

export function ViewAllView({ lang, onClose, onSelectItem }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('popular')

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const counts = useMemo(() => {
    const map = { all: ALL_CATALOG_ITEMS.length }
    for (const item of ALL_CATALOG_ITEMS) {
      map[item.category] = (map[item.category] || 0) + 1
    }
    return map
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = ALL_CATALOG_ITEMS.filter((item) => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory
      const matchesQuery =
        !q || item.name.toLowerCase().includes(q) || item.popular.toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })

    if (sortBy === 'high') {
      return [...base].sort((a, b) => (b.priceValue || 0) - (a.priceValue || 0))
    }
    if (sortBy === 'low') {
      return [...base].sort((a, b) => (a.priceValue || 0) - (b.priceValue || 0))
    }
    return base
  }, [activeCategory, query, sortBy])

  const groupedByCategory = useMemo(
    () =>
      CATALOG_CATEGORIES.filter((c) => c.id !== 'all')
        .map((cat) => ({
          ...cat,
          items: filtered.filter((item) => item.category === cat.id),
        }))
        .filter((group) => group.items.length > 0),
    [filtered],
  )

  const renderCard = (item) => (
    <button
      key={item.id}
      type="button"
      onClick={() => onSelectItem(item)}
      className="group flex cursor-pointer flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-2.5 text-center shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-[0_8px_20px_rgba(109,40,217,0.1)] active:scale-95 sm:p-3.5"
    >
      <div className="flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
        <img
          src={item.image}
          alt={item.name}
          className={`h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:scale-105 ${item.imgClass || ''}`}
        />
      </div>

      <span className="mt-2 text-[12px] leading-tight font-bold text-slate-900 sm:text-sm">
        {item.name}
      </span>
      <span className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-xs">
        {item.popular}
      </span>
      <span className="mt-1.5 inline-flex rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-[#6D28D9] ring-1 ring-purple-100 sm:text-[11px]">
        {lang === 'en' ? `Up to ${item.topPrice}` : `${item.topPrice} तक`}
      </span>
    </button>
  )

  const sortOptions = [
    { id: 'popular', labelEn: 'Popular', labelHi: 'लोकप्रिय' },
    { id: 'high', labelEn: 'High → Low', labelHi: 'ज़्यादा → कम' },
    { id: 'low', labelEn: 'Low → High', labelHi: 'कम → ज़्यादा' },
  ]

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#F8F7FC]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'All Brands and Devices' : 'सभी ब्रांड और डिवाइस'}
    >
      {/* Clean Purple Header */}
      <div className="shrink-0 bg-gradient-to-r from-[#5E22B8] via-[#6D28D9] to-[#7D36D6] text-white shadow-md">
        <div className="mx-auto w-full max-w-6xl px-3 pt-3.5 pb-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Home"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-lg font-bold text-white transition hover:bg-white/25 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[17px] font-extrabold tracking-tight sm:text-xl">
                {lang === 'en' ? 'Sell Your Device' : 'अपना डिवाइस बेचें'}
              </h2>
              <p className="text-[11px] font-medium text-purple-100/90 sm:text-xs">
                {lang === 'en'
                  ? 'Select brand • Instant doorstep valuation • 0% Commission'
                  : 'ब्रांड चुनें • तुरंत डोरस्टेप कीमत • 0% कमीशन'}
              </p>
            </div>
            <span className="hidden rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm sm:inline-flex">
              {filtered.length} {lang === 'en' ? 'models' : 'विकल्प'}
            </span>
          </div>

          {/* Sleek Search Input */}
          <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-slate-800 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5 shrink-0 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Search brand or model (iPhone, MacBook, AirPods...)'
                  : 'ब्रांड या मॉडल खोजें (iPhone, MacBook, AirPods...)'
              }
              className="w-full bg-transparent text-[13px] font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="cursor-pointer rounded-full px-1.5 text-xs font-bold text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Professional Sticky Filter Bar: Category Tabs + Sort Controls */}
      <div className="shrink-0 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8">
          {/* Category Segmented Tabs with Monoline Icons & Live Counts */}
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATALOG_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-3 text-xs font-bold transition sm:px-3.5 sm:text-[13px] ${
                    isActive ? 'text-[#6D28D9]' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <CategoryIcon id={cat.id} className="h-4 w-4 shrink-0" />
                  <span>{lang === 'en' ? cat.labelEn : cat.labelHi}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                      isActive ? 'bg-purple-100 text-[#6D28D9]' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {counts[cat.id] || 0}
                  </span>
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full bg-[#6D28D9]" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Compact Result Count & Sort Row */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 py-2">
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">
              {lang === 'en' ? (
                <>
                  Showing <span className="font-bold text-slate-800">{filtered.length}</span> devices
                  <span className="hidden sm:inline"> • Estimated Up To value</span>
                </>
              ) : (
                <>
                  <span className="font-bold text-slate-800">{filtered.length}</span> डिवाइस दिख रहे हैं
                </>
              )}
            </p>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100/90 p-0.5">
              {sortOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[10.5px] font-semibold transition sm:px-2.5 sm:text-xs ${
                    sortBy === opt.id
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang === 'en' ? opt.labelEn : opt.labelHi}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Results Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-3 pt-4 pb-10 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="my-12 rounded-2xl border border-dashed border-purple-200 bg-white py-12 text-center">
              <p className="text-sm font-bold text-slate-700">
                {lang === 'en' ? 'No matching brand or device found' : 'कोई ब्रांड या डिवाइस नहीं मिला'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setActiveCategory('all')
                }}
                className="mt-3 cursor-pointer rounded-full bg-purple-100 px-4 py-1.5 text-xs font-bold text-[#6D28D9] hover:bg-purple-200"
              >
                {lang === 'en' ? 'Reset Filters' : 'फ़िल्टर रीसेट करें'}
              </button>
            </div>
          ) : activeCategory === 'all' && sortBy === 'popular' ? (
            <div className="space-y-6">
              {groupedByCategory.map((group) => (
                <section key={group.id}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-[#6D28D9]">
                        <CategoryIcon id={group.id} className="h-4 w-4" />
                      </span>
                      <span>{lang === 'en' ? group.labelEn : group.labelHi}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveCategory(group.id)}
                      className="cursor-pointer text-xs font-bold text-[#6D28D9] hover:text-[#5B21B6]"
                    >
                      {lang === 'en' ? 'View all' : 'सभी देखें'} ({group.items.length}) ›
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5 md:grid-cols-5 lg:grid-cols-6">
                    {group.items.map(renderCard)}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5 md:grid-cols-5 lg:grid-cols-6">
              {filtered.map(renderCard)}
            </div>
          )}

          {/* Clean Disclaimer */}
          <p className="mt-8 text-center text-[11px] font-medium text-slate-400">
            {lang === 'en'
              ? '* Estimated "Up To" prices are set ~20% below market resale value. Final payout depends on device condition.'
              : '* अनुमानित "Up To" कीमतें बाज़ार के रीसेल रेट से लगभग 20% कम हैं। अंतिम कीमत डिवाइस की कंडीशन पर निर्भर करेगी।'}
          </p>
        </div>
      </div>
    </div>
  )
}
