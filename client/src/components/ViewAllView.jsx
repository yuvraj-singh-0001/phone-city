import { useEffect, useState } from 'react'
import { ALL_CATALOG_ITEMS, CATALOG_CATEGORIES } from '../data/catalogData'

export function ViewAllView({ lang, onClose, onSelectItem }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')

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

  const filtered = ALL_CATALOG_ITEMS.filter((item) => {
    const matchesCat = activeCategory === 'all' || item.category === activeCategory
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q || item.name.toLowerCase().includes(q) || item.popular.toLowerCase().includes(q)
    return matchesCat && matchesQuery
  })

  const groupedByCategory = CATALOG_CATEGORIES.filter((c) => c.id !== 'all')
    .map((cat) => ({
      ...cat,
      items: filtered.filter((item) => item.category === cat.id),
    }))
    .filter((group) => group.items.length > 0)

  const renderCard = (item) => (
    <button
      key={item.id}
      type="button"
      onClick={() => onSelectItem(item)}
      className="group flex cursor-pointer flex-col items-center rounded-2xl border border-purple-100 bg-white p-2.5 text-center shadow-[0_2px_10px_rgba(109,40,217,0.06)] transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md active:scale-95 sm:p-3.5"
    >
      {item.image ? (
        <div className="flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:scale-105"
          />
        </div>
      ) : (
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm transition duration-200 group-hover:scale-105 sm:h-16 sm:w-16 ${item.color}`}
        >
          {item.badge ? (
            <span className="text-lg font-extrabold tracking-tight sm:text-xl">{item.badge}</span>
          ) : (
            <span className="text-2xl sm:text-3xl">{item.icon}</span>
          )}
        </div>
      )}

      <span className="mt-2 text-[12px] leading-tight font-bold text-slate-900 sm:text-sm">
        {item.name}
      </span>
      <span className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-xs">
        {item.popular}
      </span>
      <span className="mt-1.5 inline-flex rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-[#6D28D9] sm:text-[11px]">
        {lang === 'en' ? `Up to ${item.topPrice}` : `${item.topPrice} तक`}
      </span>
    </button>
  )

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#FAF8FF]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'All Brands and Devices' : 'सभी ब्रांड और डिवाइस'}
    >
      {/* Purple Top Bar */}
      <div className="shrink-0 bg-gradient-to-r from-[#5E22B8] via-[#6D28D9] to-[#7D36D6] text-white shadow-md">
        <div className="mx-auto w-full max-w-6xl px-3 pt-3.5 pb-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Home"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-lg font-bold text-white transition hover:bg-white/25 active:scale-95"
            >
              ←
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[17px] font-extrabold tracking-tight sm:text-xl">
                {lang === 'en' ? 'All Brands & Devices to Sell' : 'बेचने के लिए सभी ब्रांड और डिवाइस'}
              </h2>
              <p className="text-[11px] font-medium text-purple-100/90 sm:text-xs">
                {lang === 'en'
                  ? `${filtered.length} options • 0% Commission • Instant UPI Cash`
                  : `${filtered.length} विकल्प • 0% कमीशन • तुरंत UPI कैश`}
              </p>
            </div>
          </div>

          {/* Search inside View All */}
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-slate-800 shadow-sm">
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
                  ? 'Search iPhone, Pixel, MacBook, Watch, PS5...'
                  : 'iPhone, Pixel, MacBook, Watch, PS5 खोजें...'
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

      {/* Category Filter Tabs */}
      <div className="shrink-0 border-b border-purple-100 bg-white">
        <div className="mx-auto flex w-full max-w-6xl gap-2 overflow-x-auto px-3 py-2.5 sm:px-6 lg:px-8">
          {CATALOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                activeCategory === cat.id
                  ? 'border-[#6D28D9] bg-[#6D28D9] text-white shadow-sm'
                  : 'border-purple-200/80 bg-purple-50/50 text-slate-700 hover:border-purple-300 hover:bg-purple-50'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{lang === 'en' ? cat.labelEn : cat.labelHi}</span>
            </button>
          ))}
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
                {lang === 'en' ? 'Show All Items' : 'सभी आइटम दिखाएं'}
              </button>
            </div>
          ) : activeCategory === 'all' ? (
            <div className="space-y-6">
              {groupedByCategory.map((group) => (
                <section key={group.id}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg">
                      <span>{group.icon}</span>
                      <span>{lang === 'en' ? group.labelEn : group.labelHi}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveCategory(group.id)}
                      className="cursor-pointer text-xs font-bold text-[#6D28D9] hover:text-[#5B21B6]"
                    >
                      {group.items.length} {lang === 'en' ? 'items ›' : 'आइटम ›'}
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
        </div>
      </div>
    </div>
  )
}
