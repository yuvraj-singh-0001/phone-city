import { useEffect, useMemo, useRef, useState } from 'react'
import { ALL_CATALOG_ITEMS, BUY_CATALOG_ITEMS } from '../../data/catalogData'
import {
  REPAIR_PARTS_CATALOG,
  REPAIR_PART_ICONS,
  getModelPartPrice,
} from '../../data/repairCatalogData'

const REPAIR_KEYWORDS = [
  { key: 'screen', match: ['scr', 'disp', 'dis', 'touch', 'glass', 'oled', 'lcd', 'amoled', 'broken'], labelEn: 'Display', labelHi: 'डिस्प्ले' },
  { key: 'battery', match: ['bat', 'cell', 'power', 'drain'], labelEn: 'Battery', labelHi: 'बैटरी' },
  { key: 'charging', match: ['charg', 'port', 'pin', 'jack', 'usb', 'type-c', 'ic'], labelEn: 'Charging Port', labelHi: 'चार्जिंग पोर्ट' },
  { key: 'cable', match: ['cab', 'wire', 'lead', 'adapter', 'brick', 'fast'], labelEn: 'Data Cable', labelHi: 'डेटा केबल' },
  { key: 'speaker', match: ['spk', 'speak', 'sound', 'audio', 'loud', 'ring'], labelEn: 'Speaker', labelHi: 'स्पीकर' },
  { key: 'mic', match: ['mic', 'ear', 'voice', 'call'], labelEn: 'Mic / Earpiece', labelHi: 'माइक' },
  { key: 'camera', match: ['cam', 'lens', 'focus', 'photo'], labelEn: 'Camera', labelHi: 'कैमरा' },
  { key: 'back-glass', match: ['back', 'panel', 'body', 'housing'], labelEn: 'Back Glass', labelHi: 'बैक ग्लास' },
  { key: 'buttons', match: ['btn', 'button', 'vol', 'tray', 'sim'], labelEn: 'Buttons', labelHi: 'बटन' },
  { key: 'water-os', match: ['water', 'liquid', 'soft', 'os', 'hang'], labelEn: 'Water & OS', labelHi: 'वाटर/OS' },
]

function detectRepairPartFromQuery(tokens) {
  for (const tok of tokens) {
    for (const def of REPAIR_KEYWORDS) {
      if (def.match.some((m) => m.startsWith(tok) || tok.startsWith(m))) {
        return def
      }
    }
  }
  return null
}

function scoreMatch(text, query) {
  const t = (text || '').toLowerCase()
  if (!t) return 99
  if (t.startsWith(query)) return 0
  const words = t.split(/[\s\-/()]+/)
  if (words.some((w) => w.startsWith(query))) return 1
  if (t.includes(query)) return 2
  return 99
}

function HighlightText({ text, query, accentClass }) {
  const q = query.trim()
  if (!q || !text) return text
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return text
  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + q.length)
  const after = text.slice(idx + q.length)
  return (
    <>
      {before}
      <mark className={`rounded px-0.5 font-extrabold ${accentClass}`}>{match}</mark>
      {after}
    </>
  )
}

const THEME_STYLES = {
  sell: {
    border: 'border-purple-200',
    headerBg: 'bg-purple-50/75 text-[#4C1D95]',
    hover: 'hover:bg-purple-50/70',
    priceText: 'text-[#6D28D9]',
    badge: 'bg-purple-100 text-[#5B21B6]',
    mark: 'bg-purple-100 text-[#4C1D95]',
    footer: 'text-[#6D28D9] hover:bg-purple-50',
  },
  buy: {
    border: 'border-pink-200',
    headerBg: 'bg-pink-50/75 text-[#831843]',
    hover: 'hover:bg-pink-50/70',
    priceText: 'text-[#BE185D]',
    badge: 'bg-pink-100 text-[#9D174D]',
    mark: 'bg-pink-100 text-[#831843]',
    footer: 'text-[#9D174D] hover:bg-pink-50',
  },
  repair: {
    border: 'border-cyan-200',
    headerBg: 'bg-cyan-50/80 text-[#0E7490]',
    hover: 'hover:bg-cyan-50/70',
    priceText: 'text-[#0E7490]',
    badge: 'bg-cyan-100 text-[#155E75]',
    mark: 'bg-cyan-100 text-[#0C4A6E]',
    footer: 'text-[#0E7490] hover:bg-cyan-50',
  },
}

export function LiveSearchDropdown({
  mode = 'sell',
  query,
  lang = 'en',
  onSelectItem,
  onClear,
  onViewAll,
}) {
  const [open, setOpen] = useState(true)
  const containerRef = useRef(null)
  const trimmed = (query || '').trim()
  const qLower = trimmed.toLowerCase()
  const theme = THEME_STYLES[mode] || THEME_STYLES.sell

  // Re-open automatically whenever the user changes the search text
  useEffect(() => {
    setOpen(true)
  }, [trimmed])

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('touchstart', onDocClick)
    window.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('touchstart', onDocClick)
      window.removeEventListener('keydown', onEsc)
    }
  }, [])

  const results = useMemo(() => {
    if (!qLower) return { items: [], total: 0, partLabel: null }
    const tokens = qLower.split(/\s+/).filter(Boolean)

    if (mode === 'repair') {
      const detectedPart = detectRepairPartFromQuery(tokens)
      const partKey = detectedPart?.key || 'screen'
      const partLabel = detectedPart
        ? lang === 'hi'
          ? detectedPart.labelHi
          : detectedPart.labelEn
        : lang === 'hi'
          ? 'डिस्प्ले'
          : 'Display'

      // 1. Direct repair parts catalog matches (e.g., "Data Cable", "iPhone 15 Pro Display", "Battery")
      const partMatches = REPAIR_PARTS_CATALOG.map((p) => {
        const hay = `${p.name} ${p.popular || ''} ${p.brandNote || ''} ${p.category}`.toLowerCase()
        const allMatch = tokens.every((tk) => hay.includes(tk))
        if (!allMatch) return null
        return {
          uid: `part-${p.id}`,
          kind: 'part',
          score: Math.min(scoreMatch(p.name, qLower), scoreMatch(p.brandNote, qLower), scoreMatch(p.category, qLower)),
          title: p.name,
          subtitle: `${p.popular || 'Doorstep Repair'} • ${p.time || '45 mins'}`,
          price: p.repairPrice || p.topPrice,
          tag: lang === 'hi' ? 'रिपेयर पार्ट' : 'Repair Part',
          image: p.image,
          payload: { ...p, mode: 'repair' },
        }
      }).filter(Boolean)

      // 2. Phone model matches — filter out pure repair keywords when matching phone model name
      const modelTokens = tokens.filter((tk) => {
        if (!detectedPart) return true
        return !detectedPart.match.some((m) => m.startsWith(tk) || tk.startsWith(m))
      })

      const modelMatches = ALL_CATALOG_ITEMS.filter((item) => item.category === 'phones')
        .map((m) => {
          const hay = `${m.name} ${m.brandName || ''} ${m.brandId || ''} ${m.popular || ''}`.toLowerCase()
          const matched =
            modelTokens.length === 0
              ? detectedPart !== null
              : modelTokens.every((tk) => hay.includes(tk))
          if (!matched) return null
          const info = getModelPartPrice(m, partKey)
          return {
            uid: `model-${m.id}-${partKey}`,
            kind: 'model',
            score:
              modelTokens.length > 0
                ? Math.min(
                    scoreMatch(m.brandName || m.brandId, modelTokens[0]),
                    scoreMatch(m.name, modelTokens[0]),
                  )
                : 2,
            title: `${m.name} — ${partLabel}`,
            subtitle: `Part ${info.partPriceText} + ₹150 visit • All parts`,
            price: info.totalText,
            tag: m.brandName || m.brandId?.toUpperCase() || 'Repair',
            image: m.image,
            partIcon: REPAIR_PART_ICONS[partKey],
            payload: { ...m, mode: 'repair', repairPartType: partKey },
          }
        })
        .filter(Boolean)

      const combined = [...partMatches, ...modelMatches].sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score
        // Prefer exact model entries for brand searches like "vivo"
        if (a.kind !== b.kind) {
          if (detectedPart && modelTokens.length === 0) return a.kind === 'part' ? -1 : 1
          return a.kind === 'model' ? -1 : 1
        }
        return a.title.localeCompare(b.title)
      })

      return { items: combined.slice(0, 30), total: combined.length, partLabel }
    }

    const pool = mode === 'buy' ? BUY_CATALOG_ITEMS : ALL_CATALOG_ITEMS
    const matches = pool
      .map((item) => {
        const hay = `${item.name} ${item.brandName || ''} ${item.brandId || ''} ${item.category || ''} ${item.popular || ''}`.toLowerCase()
        const allMatch = tokens.every((tk) => hay.includes(tk))
        if (!allMatch) return null
        const catLabel =
          item.category === 'laptops'
            ? lang === 'hi' ? 'लैपटॉप' : 'Laptop'
            : item.category === 'audio'
              ? lang === 'hi' ? 'ईयरबड्स' : 'Earbuds'
              : lang === 'hi' ? 'फ़ोन' : 'Phone'
        return {
          uid: `${mode}-${item.id}`,
          score: Math.min(
            scoreMatch(item.name, qLower),
            scoreMatch(item.brandName || item.brandId, qLower),
            scoreMatch(item.category, qLower),
          ),
          title: item.name,
          subtitle: item.popular || catLabel,
          price: mode === 'buy' ? item.buyPrice || item.topPrice : `Up to ${item.topPrice}`,
          tag: catLabel,
          image: item.image,
          imgClass: item.imgClass || '',
          payload: { ...item, mode },
        }
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score
        return a.title.localeCompare(b.title)
      })

    return { items: matches.slice(0, 30), total: matches.length, partLabel: null }
  }, [lang, mode, qLower])

  if (!trimmed || !open) return null

  return (
    <div
      ref={containerRef}
      className={`absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-2xl border bg-white shadow-[0_16px_42px_rgba(15,23,42,0.18)] ${theme.border}`}
    >
      {/* Count Header */}
      <div className={`flex items-center justify-between border-b border-slate-100 px-3.5 py-2 text-[11.5px] font-bold ${theme.headerBg}`}>
        <span>
          {results.total > 0
            ? `${results.total} ${lang === 'hi' ? 'रिज़ल्ट मिले' : results.total === 1 ? 'result' : 'results'} for "${trimmed}"`
            : `${lang === 'hi' ? 'कोई रिज़ल्ट नहीं मिला' : 'No results'} for "${trimmed}"`}
        </span>
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            onClear?.()
          }}
          className="cursor-pointer rounded-full px-1.5 text-[11px] font-extrabold opacity-80 hover:opacity-100"
        >
          {lang === 'hi' ? 'बंद करें' : 'Clear'}
        </button>
      </div>

      {/* Results List */}
      {results.items.length === 0 ? (
        <div className="px-4 py-7 text-center">
          <p className="text-sm font-bold text-slate-700">
            {lang === 'hi'
              ? `"${trimmed}" के लिए कुछ नहीं मिला`
              : `No matching models found for "${trimmed}"`}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {mode === 'repair'
              ? 'Try: vivo, iPhone, display, battery, charging, cable'
              : 'Try: vivo, iPhone, Samsung, OnePlus, MacBook, AirPods'}
          </p>
        </div>
      ) : (
        <div className="max-h-[58vh] divide-y divide-slate-100 overflow-y-auto sm:max-h-[390px]">
          {results.items.map((row) => (
            <button
              key={row.uid}
              type="button"
              onClick={() => {
                setOpen(false)
                onSelectItem?.(row.payload)
              }}
              className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition active:scale-[0.99] ${theme.hover}`}
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-1">
                <img
                  src={row.image}
                  alt={row.title}
                  className={`h-full w-full object-contain mix-blend-multiply ${row.imgClass || ''}`}
                />
                {row.partIcon && (
                  <img
                    src={row.partIcon}
                    alt=""
                    className="absolute -right-1 -bottom-1 h-5 w-5 rounded-full bg-white p-0.5 shadow-sm ring-1 ring-cyan-200 object-contain"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-extrabold text-slate-900">
                  <HighlightText text={row.title} query={trimmed} accentClass={theme.mark} />
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className={`shrink-0 rounded px-1.5 py-0.25 text-[9.5px] font-extrabold ${theme.badge}`}>
                    {row.tag}
                  </span>
                  <span className="truncate text-[11px] font-medium text-slate-500">
                    {row.subtitle}
                  </span>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className={`text-[12.5px] font-black whitespace-nowrap ${theme.priceText}`}>
                  {row.price}
                </p>
                <p className="text-[10px] font-semibold text-slate-400">
                  {mode === 'repair' ? 'Book ›' : mode === 'buy' ? 'View ›' : 'Quote ›'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Footer Shortcut */}
      {results.total > 0 && (
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            onViewAll?.()
          }}
          className={`flex w-full cursor-pointer items-center justify-center gap-1 border-t border-slate-100 bg-slate-50/70 py-2.5 text-xs font-extrabold transition ${theme.footer}`}
        >
          <span>
            {lang === 'hi'
              ? `सभी ${mode === 'repair' ? 'रिपेयर' : mode === 'buy' ? 'खरीदने वाले' : 'बेचने वाले'} मॉडल देखें`
              : `Browse all ${results.total > 30 ? 'matching' : ''} ${mode === 'repair' ? 'repair' : mode === 'buy' ? 'buy' : 'sell'} models`}
          </span>
          <span>→</span>
        </button>
      )}
    </div>
  )
}
