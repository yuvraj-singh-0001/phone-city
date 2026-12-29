import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ALL_CATALOG_ITEMS,
  BUY_CATALOG_ITEMS,
  BUY_CONDITION_FILTERS,
  formatINR,
} from '../../data/catalogData'
import {
  REPAIR_FILTER_PILLS,
  REPAIR_PARTS_CATALOG,
  REPAIR_PART_ICONS,
  SERVICE_CHARGE,
  getModelPartPrice,
} from '../../data/repairCatalogData'
import { PHONE_BRAND_META, PHONE_MODELS } from '../../data/phoneModels'
import { getBuyProductDetails } from '../../data/buyProductSpecs'
import brandApple from '../../assets/brand-apple.jpg'
import brandSamsung from '../../assets/brand-samsung.jpg'
import brandOnePlus from '../../assets/brand-oneplus.jpg'
import brandNothing from '../../assets/brand-nothing.jpg'
import laptopMacbook from '../../assets/laptop-macbook.webp'
import laptopDell from '../../assets/laptop-dell.webp'
import audioAirpods from '../../assets/audio-airpods.webp'
import iconSellPhone from '../../assets/icon-sell-phone.png'
import iconBuyPhone from '../../assets/icon-buy-phone.png'
import iconRepair from '../../assets/icon-repair.png'
import logoMascotImg from '../../assets/logo-mascot.png'

import brandCyanApple from '../../assets/repair/brand-cyan-apple.jpg'
import brandCyanSamsung from '../../assets/repair/brand-cyan-samsung.jpg'
import brandCyanOnePlus from '../../assets/repair/brand-cyan-oneplus.jpg'
import brandCyanVivo from '../../assets/repair/brand-cyan-vivo.jpg'
import brandCyanOppo from '../../assets/repair/brand-cyan-oppo.jpg'
import brandCyanXiaomi from '../../assets/repair/brand-cyan-xiaomi.jpg'
import brandCyanRealme from '../../assets/repair/brand-cyan-realme.jpg'
import brandCyanPoco from '../../assets/repair/brand-cyan-poco.jpg'
import brandCyanMotorola from '../../assets/repair/brand-cyan-motorola.jpg'
import brandCyanNothing from '../../assets/repair/brand-cyan-nothing.jpg'

const REPAIR_CYAN_ICONS = {
  apple: brandCyanApple,
  samsung: brandCyanSamsung,
  oneplus: brandCyanOnePlus,
  vivo: brandCyanVivo,
  oppo: brandCyanOppo,
  xiaomi: brandCyanXiaomi,
  realme: brandCyanRealme,
  poco: brandCyanPoco,
  motorola: brandCyanMotorola,
  nothing: brandCyanNothing,
}

const SELL_BUY_RAIL = [
  { id: 'for-you', labelEn: 'For You', labelHi: 'आपके लिए', icon: 'home' },
  ...PHONE_BRAND_META.map((b) => ({
    id: `brand-${b.id}`,
    brandId: b.id,
    labelEn: b.name,
    labelHi: b.name,
    image: b.image,
  })),
  { id: 'laptops', labelEn: 'Laptops', labelHi: 'लैपटॉप', image: laptopMacbook },
  { id: 'audio', labelEn: 'Earbuds', labelHi: 'ईयरबड्स', image: audioAirpods },
  { id: 'top-payout', labelEn: 'Top Value', labelHi: 'टॉप वैल्यू', image: brandApple },
  { id: 'budget', labelEn: 'Under ₹15K', labelHi: '₹15K तक', image: audioAirpods },
]

// Repair left vertical rail lists ALL Brands (matching Sell/Buy style with cyan pedestals!)
const REPAIR_RAIL_ITEMS = [
  { id: 'all-repairs', labelEn: 'All Services', labelHi: 'सभी सर्विस', image: iconRepair },
  ...PHONE_BRAND_META.map((b) => ({
    id: `brand-${b.id}`,
    brandId: b.id,
    labelEn: b.name,
    labelHi: b.name,
    image: REPAIR_CYAN_ICONS[b.id] || b.image,
  })),
  { id: 'laptops', labelEn: 'Laptops', labelHi: 'लैपटॉप', image: laptopMacbook },
]

// Order of major companies shown inside "All Services" (2 distinct price tiers each)
const REPAIR_SHOWCASE_BRANDS = ['apple', 'samsung', 'oneplus', 'vivo', 'oppo', 'xiaomi']

// Pick 2 distinct price-tier models (e.g. flagship + mid/budget) from a brand
function pickTwoDistinctModels(brandId) {
  const list = PHONE_MODELS.filter((m) => m.brandId === brandId)
  if (list.length <= 2) return list
  // First (newest/flagship) + one lower-priced mid/budget model
  return [list[0], list[Math.min(list.length - 1, 4)]]
}

const MODE_CONFIG = {
  sell: {
    titleEn: 'Sell Your Device',
    titleHi: 'अपना डिवाइस बेचें',
    subEn: '0% Commission • Instant UPI Cash',
    subHi: '0% कमीशन • तुरंत UPI कैश',
    accentText: 'text-[#6D28D9]',
    accentBar: 'bg-[#6D28D9]',
    accentBg: 'bg-purple-50',
    hoverBg: 'hover:bg-purple-50',
    stripGrad: 'from-[#5E22B8] to-[#7C3AED]',
    pricePrefixEn: 'Up to ',
    priceSuffixHi: ' तक',
    desktopPriceLabelEn: 'Payout',
    desktopPriceLabelHi: 'कीमत',
    desktopCtaEn: 'Quote',
    desktopCtaHi: 'कोट',
    desktopPriceCls: 'text-[#5B21B6]',
    desktopCtaCls: 'bg-purple-50 text-[#5B21B6] ring-purple-200/80 group-hover:bg-[#6D28D9] group-hover:text-white group-hover:ring-[#6D28D9]',
    desktopCardHover: 'lg:hover:border-purple-300 lg:hover:shadow-[0_16px_34px_-10px_rgba(109,40,217,0.22)]',
    desktopListHover: 'lg:hover:border-purple-300 lg:hover:shadow-[0_10px_24px_-8px_rgba(109,40,217,0.18)]',
    desktopToggleActive: 'text-[#5B21B6]',
    desktopImgStage: 'lg:bg-[#F8F7FC]',
    searchEn: 'Search iPhone 15, S23 Ultra, OnePlus 12...',
    searchHi: 'iPhone 15, S23 Ultra, OnePlus 12 खोजें...',
    noteEn: '* Estimated Up To prices (~20% below market resale). Final price depends on device condition.',
    noteHi: '* अनुमानित Up To कीमतें (बाज़ार रीसेल से ~20% कम)। अंतिम कीमत कंडीशन पर निर्भर करेगी।',
  },
  buy: {
    titleEn: 'Buy Certified Devices',
    titleHi: 'सर्टिफाइड डिवाइस खरीदें',
    subEn: '6-Month Warranty • 32-Point Tested',
    subHi: '6 महीने वारंटी • 32-पॉइंट जांच',
    accentText: 'text-[#BE185D]',
    accentBar: 'bg-[#EC4899]',
    accentBg: 'bg-pink-50',
    hoverBg: 'hover:bg-pink-50',
    stripGrad: 'from-[#BE185D] to-[#EC4899]',
    pricePrefixEn: 'Starts ',
    priceSuffixHi: ' से',
    desktopPriceLabelEn: 'Price',
    desktopPriceLabelHi: 'कीमत',
    desktopCtaEn: 'Buy',
    desktopCtaHi: 'खरीदें',
    desktopPriceCls: 'text-[#9D174D]',
    desktopCtaCls: 'bg-pink-50 text-[#9D174D] ring-pink-200/80 group-hover:bg-[#BE185D] group-hover:text-white group-hover:ring-[#BE185D]',
    desktopCardHover: 'lg:hover:border-pink-300 lg:hover:shadow-[0_16px_34px_-10px_rgba(190,24,93,0.22)]',
    desktopListHover: 'lg:hover:border-pink-300 lg:hover:shadow-[0_10px_24px_-8px_rgba(190,24,93,0.18)]',
    desktopToggleActive: 'text-[#9D174D]',
    desktopImgStage: 'lg:bg-[#FDF6FA]',
    searchEn: 'Search certified iPhone, Galaxy, MacBook...',
    searchHi: 'सर्टिफाइड iPhone, Galaxy, MacBook खोजें...',
    noteEn: '* Certified refurbished starting prices. Includes warranty & doorstep delivery.',
    noteHi: '* सर्टिफाइड रिफ़र्ब शुरुआती कीमतें। वारंटी और डोरस्टेप डिलीवरी शामिल।',
  },
  repair: {
    titleEn: 'Doorstep Repair',
    titleHi: 'डोरस्टेप रिपेयर',
    subEn: '45-Min Service • 90-Day Parts Warranty',
    subHi: '45 मिनट सर्विस • 90 दिन वारंटी',
    accentText: 'text-[#0E7490]',
    accentBar: 'bg-[#06B6D4]',
    accentBg: 'bg-cyan-50',
    hoverBg: 'hover:bg-cyan-50',
    stripGrad: 'from-[#0E7490] to-[#06B6D4]',
    pricePrefixEn: 'From ',
    priceSuffixHi: ' से',
    desktopPriceLabelEn: 'Starts From',
    desktopPriceLabelHi: 'शुरुआती',
    desktopCtaEn: 'Book',
    desktopCtaHi: 'बुक',
    desktopPriceCls: 'text-[#0369A1]',
    desktopCtaCls: 'bg-cyan-50 text-[#0369A1] ring-cyan-200/80 group-hover:bg-[#0284C7] group-hover:text-white group-hover:ring-[#0284C7]',
    desktopCardHover: 'lg:hover:border-cyan-300 lg:hover:shadow-[0_16px_34px_-10px_rgba(2,132,199,0.22)]',
    desktopListHover: 'lg:hover:border-cyan-300 lg:hover:shadow-[0_10px_24px_-8px_rgba(2,132,199,0.18)]',
    desktopToggleActive: 'text-[#0369A1]',
    desktopImgStage: 'lg:bg-[#F2FAFD]',
    searchEn: 'Search iPhone screen, battery, camera fix...',
    searchHi: 'स्क्रीन, बैटरी, कैमरा रिपेयर खोजें...',
    noteEn: `* Market part cost + fixed ₹${SERVICE_CHARGE} Phone City doorstep fitting charge. Small parts start at ₹50.`,
    noteHi: `* मार्केट पार्ट कीमत + ₹${SERVICE_CHARGE} फिक्स फिटिंग चार्ज। छोटे पार्ट्स ₹50 से शुरू।`,
  },
}

// Deterministic hash so every condition pill creates a unique shuffled order
// and smoothly FLIP-glides cards to fresh slots every time!
function stableShuffleScore(seedStr, idStr) {
  const s = `${seedStr}:${idStr}`
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 10000
}

const BADGE_STYLE_MAP = {
  new: { en: 'New', hi: 'नया', cls: 'bg-emerald-500 text-white' },
  '3m': { en: '3m Old', hi: '3म.', cls: 'bg-teal-500 text-white' },
  '6m': { en: '6m Old', hi: '6म.', cls: 'bg-sky-500 text-white' },
  '8m': { en: '8m Old', hi: '8म.', cls: 'bg-indigo-500 text-white' },
  '10m': { en: '10m Old', hi: '10म.', cls: 'bg-violet-500 text-white' },
  '1y': { en: '1y Old', hi: '1सा.', cls: 'bg-amber-500 text-slate-950' },
  '18m': { en: '18m Old', hi: '1.5सा.', cls: 'bg-orange-500 text-white' },
  '2y': { en: '2y Old', hi: '2सा.', cls: 'bg-slate-600 text-white' },
  superb: { en: 'Superb', hi: 'सुपर्ब', cls: 'bg-[#BE185D] text-white' },
}

export function CategoriesPage({
  lang,
  activeService = 'sell',
  initialSection = 'for-you',
  initialQuery = '',
  initialRepairFilter = 'all',
  buyCondition = 'all',
  onChangeBuyCondition,
  onSelectService,
  onBackHome,
  onSelectItem,
  onOpenCart,
  cartCount = 0,
}) {
  const mode = activeService === 'buy' ? 'buy' : activeService === 'repair' ? 'repair' : 'sell'
  const cfg = MODE_CONFIG[mode]
  // Apply the clean full-width modern split-pane card layout across ALL desktop services (Sell, Buy & Repair)
  const isDesktopBrandSellView = true

  const [selectedRail, setSelectedRail] = useState(
    mode === 'repair' ? 'all-repairs' : initialSection || 'for-you',
  )
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery))
  const [query, setQuery] = useState(initialQuery || '')
  const [repairFilter, setRepairFilter] = useState(initialRepairFilter || 'all')
  const [paneReady, setPaneReady] = useState(true)
  const [revealTick, setRevealTick] = useState(0)
  const [desktopView, setDesktopView] = useState('grid')

  const cardRefs = useRef({})
  const prevRectsRef = useRef({})
  const rightScrollRef = useRef(null)

  const snapshotCards = () => {
    const rects = {}
    Object.entries(cardRefs.current).forEach(([id, el]) => {
      if (el) rects[id] = el.getBoundingClientRect()
    })
    prevRectsRef.current = rects
  }

  const triggerReveal = () => {
    setPaneReady(false)
    setRevealTick((prev) => prev + 1)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setPaneReady(true))
    })
  }

  const triggerPaneTransition = () => {
    snapshotCards()
    triggerReveal()
  }

  useEffect(() => {
    snapshotCards()
    const hasInitQ = Boolean(initialQuery && initialQuery.trim())
    if (mode === 'repair' && initialSection && initialSection.startsWith('brand-')) {
      setSelectedRail(initialSection)
      setRepairFilter(initialRepairFilter || 'all')
      setQuery(hasInitQ ? initialQuery : '')
      if (hasInitQ) setSearchOpen(true)
    } else if (mode === 'repair' && initialSection === 'laptops') {
      setSelectedRail('laptops')
      setRepairFilter('laptop-fix')
      setQuery(hasInitQ ? initialQuery : '')
      if (hasInitQ) setSearchOpen(true)
    } else {
      setSelectedRail(mode === 'repair' ? 'all-repairs' : initialSection || 'for-you')
      setRepairFilter(mode === 'repair' ? initialRepairFilter || 'all' : 'all')
      setQuery(hasInitQ ? initialQuery : '')
      if (hasInitQ || (mode === 'sell' && initialSection && initialSection.startsWith('brand-'))) {
        setSearchOpen(true)
      }
    }
    if (rightScrollRef.current) {
      rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
    setPaneReady(false)
    setRevealTick((prev) => prev + 1)
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPaneReady(true))
    })
    return () => cancelAnimationFrame(id)
  }, [mode, initialSection, initialQuery, initialRepairFilter])

  const railItems = useMemo(() => {
    if (mode === 'repair') {
      return REPAIR_RAIL_ITEMS
    }
    return SELL_BUY_RAIL.map((r) => ({
      ...r,
      image: r.icon === 'home' ? (mode === 'buy' ? iconBuyPhone : iconSellPhone) : r.image,
    }))
  }, [mode])

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase()
    const tokens = q ? q.split(/\s+/).filter(Boolean) : []
    const matchQuery = (item) => {
      if (!tokens.length) return true
      const hay = `${item.name} ${item.popular || ''} ${item.brandName || ''} ${item.brandId || ''} ${item.conditionBadgeEn || ''}`.toLowerCase()
      return tokens.every((tk) => hay.includes(tk))
    }

    const sortByQueryRelevance = (list) => {
      if (!q) return list
      return [...list].sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1
        const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1
        if (aStarts !== bStarts) return aStarts - bStarts
        return (b.priceValue || 0) - (a.priceValue || 0)
      })
    }

    // REPAIR MODE:
    // - Left rail = Brand filter (All Services, Apple, Samsung, OnePlus, vivo, OPPO, ...)
    // - Top pill bar = Repair Part filter (All Repairs, Screen, Battery, Charging, Speaker, Mic, Camera, Back Glass, Buttons, Water/OS, Laptop)
    // - Each company shows 2 distinct price tiers with the EXACT matching part icon + Part ₹XX + ₹150 charge!
    if (mode === 'repair') {
      const makeModelRepairCard = (m, partId, cardTag = '', usePhoneImage = false) => {
        const partMeta = REPAIR_FILTER_PILLS.find((p) => p.id === partId)
        const calc = getModelPartPrice(m, partId)
        const partIcon = usePhoneImage ? m.image : REPAIR_PART_ICONS[partId] || m.image
        return {
          ...m,
          id: `${m.id}-${partId}${cardTag}`,
          baseModelId: m.id,
          image: partIcon,
          partPrice: calc.partPrice,
          partPriceText: calc.partPriceText,
          serviceCharge: calc.serviceCharge,
          topPrice: calc.totalText,
          repairPrice: calc.totalText,
          priceValue: calc.total,
          repairPartType: partId,
          popular: `${lang === 'en' ? partMeta?.labelEn || 'Repair' : partMeta?.labelHi || 'रिपेयर'} • Part ${calc.partPriceText}`,
          time: partId === 'screen' ? '50 mins' : partId === 'water-os' ? '90 mins' : '30 mins',
          mode: 'repair',
        }
      }

      const phonePartTypes = REPAIR_FILTER_PILLS.filter(
        (p) => p.id !== 'all' && p.id !== 'laptop-fix',
      )

      // Handle search inside Repair mode
      if (q) {
        const activePartId =
          repairFilter !== 'all' && repairFilter !== 'laptop-fix' ? repairFilter : 'screen'
        const matchedParts = sortByQueryRelevance(
          REPAIR_PARTS_CATALOG.filter(matchQuery).filter(
            (s) => repairFilter === 'all' || s.category === repairFilter,
          ),
        )
        const matchedModels = sortByQueryRelevance(
          PHONE_MODELS.filter(matchQuery).map((m) => makeModelRepairCard(m, activePartId)),
        )
        return [
          {
            id: 'repair-svc-search',
            titleEn: `Parts & Services (${matchedParts.length})`,
            titleHi: `पार्ट्स और सर्विस (${matchedParts.length})`,
            items: matchedParts,
          },
          {
            id: 'repair-model-search',
            titleEn: `Phone Models (${matchedModels.length})`,
            titleHi: `फ़ोन मॉडल (${matchedModels.length})`,
            items: matchedModels,
          },
        ].filter((s) => s.items.length > 0)
      }

      // Laptop rail OR Laptop filter pill
      if (selectedRail === 'laptops' || repairFilter === 'laptop-fix') {
        return [
          {
            id: 'rep-laptop-parts',
            titleEn: 'Laptop Repair Prices (Part + ₹150)',
            titleHi: 'लैपटॉप रिपेयर कीमतें (पार्ट + ₹150)',
            items: REPAIR_PARTS_CATALOG.filter((p) => p.category === 'laptop-fix'),
          },
        ]
      }

      // Specific Brand selected on Left Rail (e.g., Apple, vivo, Samsung, OnePlus...)
      if (selectedRail.startsWith('brand-')) {
        const bId = selectedRail.replace('brand-', '')
        const bMeta = PHONE_BRAND_META.find((b) => b.id === bId)
        const brandModels = PHONE_MODELS.filter((m) => m.brandId === bId)

        if (repairFilter !== 'all') {
          const partMeta = REPAIR_FILTER_PILLS.find((p) => p.id === repairFilter)
          return [
            {
              id: `rep-brand-${bId}-${repairFilter}`,
              titleEn: `${bMeta?.name || bId} — ${partMeta?.labelEn || ''} (Part + ₹${SERVICE_CHARGE})`,
              titleHi: `${bMeta?.name || bId} — ${partMeta?.labelHi || ''} (पार्ट + ₹${SERVICE_CHARGE})`,
              items: brandModels.map((m) => makeModelRepairCard(m, repairFilter)),
            },
          ]
        }

        // Brand + "All Repairs" pill -> show every repair service (2 distinct price tiers each!)
        const pair = pickTwoDistinctModels(bId)
        return phonePartTypes.map((part) => ({
          id: `rep-${bId}-${part.id}`,
          titleEn: `${bMeta?.name || bId} ${part.labelEn}`,
          titleHi: `${bMeta?.name || bId} ${part.labelHi}`,
          items: pair.map((m) => makeModelRepairCard(m, part.id)),
        }))
      }

      // "All Services" on Left Rail + specific Top Filter Pill (e.g. Battery, Charging, Speaker)
      // Clean single service heading (no repeated brand headings!) + 2 models per brand interleaved round-robin
      if (repairFilter !== 'all') {
        const partMeta = REPAIR_FILTER_PILLS.find((p) => p.id === repairFilter)
        const firstRound = PHONE_BRAND_META.map((b) => pickTwoDistinctModels(b.id)[0]).filter(Boolean)
        const secondRound = PHONE_BRAND_META.map((b) => pickTwoDistinctModels(b.id)[1]).filter(Boolean)
        const mixedBrandModels = [...firstRound, ...secondRound].map((m) =>
          makeModelRepairCard(m, repairFilter),
        )

        return [
          {
            id: `rep-parts-${repairFilter}`,
            titleEn: `${partMeta?.labelEn || 'Repair'} (Part + ₹${SERVICE_CHARGE})`,
            titleHi: `${partMeta?.labelHi || 'रिपेयर'} (पार्ट + ₹${SERVICE_CHARGE})`,
            items: REPAIR_PARTS_CATALOG.filter((p) => p.category === repairFilter),
          },
          {
            id: `rep-mixed-${repairFilter}`,
            titleEn: `${partMeta?.labelEn || 'Repair'} — All Brands`,
            titleHi: `${partMeta?.labelHi || 'रिपेयर'} — सभी ब्रांड`,
            items: mixedBrandModels,
          },
        ]
      }

      // Default: "All Services" on Left Rail + "All Repairs" Top Pill
      // 1) Clean 1-each Repair Service Cards (tapping opens that specific filter!)
      // 2) Below that, concise brand-wise cards one-by-one (2 models per brand!)
      const oneEachServiceCards = REPAIR_FILTER_PILLS.filter((p) => p.id !== 'all').map((part) => {
        const catParts = REPAIR_PARTS_CATALOG.filter((i) => i.category === part.id)
        const cheapest = catParts.reduce(
          (min, cur) => (cur.partPrice < min.partPrice ? cur : min),
          catParts[0],
        )
        return {
          id: `svc-jump-${part.id}`,
          isFilterJump: true,
          jumpFilterId: part.id,
          name: lang === 'en' ? part.labelEn : part.labelHi,
          popular: cheapest
            ? `${lang === 'en' ? 'From' : 'शुरू'} ${cheapest.partPriceText}`
            : '',
          partPriceText: cheapest?.partPriceText,
          serviceCharge: SERVICE_CHARGE,
          topPrice: cheapest?.topPrice || `₹${SERVICE_CHARGE}`,
          repairPrice: cheapest?.topPrice || `₹${SERVICE_CHARGE}`,
          priceValue: cheapest?.priceValue || SERVICE_CHARGE,
          image: part.icon,
          mode: 'repair',
        }
      })

      const firstRoundAll = PHONE_BRAND_META.map((b) => pickTwoDistinctModels(b.id)[0]).filter(Boolean)
      const secondRoundAll = PHONE_BRAND_META.map((b) => pickTwoDistinctModels(b.id)[1]).filter(Boolean)
      const interleavedBase = [...firstRoundAll, ...secondRoundAll]

      // Show ALL repair categories one-by-one below (Battery, Charging Port, Data Cable, Speaker, etc.)
      // each with its matching icon + interleaved 2 models per company (never same company side-by-side!)
      const allCategorySections = phonePartTypes.map((part) => {
        if (part.id === 'cable') {
          return {
            id: 'rep-all-sec-cable',
            titleEn: `${part.labelEn} (From ₹50 + ₹${SERVICE_CHARGE})`,
            titleHi: `${part.labelHi} (₹50 + ₹${SERVICE_CHARGE} से)`,
            items: REPAIR_PARTS_CATALOG.filter((p) => p.category === 'cable'),
          }
        }
        return {
          id: `rep-all-sec-${part.id}`,
          titleEn: `${part.labelEn} (Part + ₹${SERVICE_CHARGE})`,
          titleHi: `${part.labelHi} (पार्ट + ₹${SERVICE_CHARGE})`,
          items: interleavedBase.map((m) =>
            makeModelRepairCard(m, part.id, '', part.id === 'screen'),
          ),
        }
      })

      return [
        {
          id: 'rep-all-services-grid',
          titleEn: 'All Repair Services',
          titleHi: 'सभी रिपेयर सर्विस',
          items: oneEachServiceCards,
        },
        ...allCategorySections,
        {
          id: 'rep-all-sec-laptops',
          titleEn: `Laptop Fix (Part + ₹${SERVICE_CHARGE})`,
          titleHi: `लैपटॉप रिपेयर (पार्ट + ₹${SERVICE_CHARGE})`,
          items: REPAIR_PARTS_CATALOG.filter((p) => p.category === 'laptop-fix'),
        },
      ]
    }

    // SELL OR BUY MODE
    const transformAndSortBuy = (list) => {
      if (mode !== 'buy' || buyCondition === 'all') return list

      const activeFilter =
        BUY_CONDITION_FILTERS.find((f) => f.id === buyCondition) || BUY_CONDITION_FILTERS[0]
      const mult = activeFilter.multiplier || 1

      const mapped = list.map((item) => {
        const score = stableShuffleScore(buyCondition, item.id)
        // New Phone = 100% marked "New"; other month filters = ~80% matching selected badge
        const useSelected = buyCondition === 'new' ? true : score % 10 < 8
        const appliedTag = useSelected ? buyCondition : item.conditionTag
        const badgeMeta = BADGE_STYLE_MAP[appliedTag] || BADGE_STYLE_MAP.superb
        const newBuyVal = Math.round(((item.buyPriceValue || 0) * mult) / 100) * 100
        return {
          ...item,
          _shuffleScore: score,
          _isPrimaryMatch: useSelected,
          conditionTag: appliedTag,
          conditionBadgeEn: badgeMeta.en,
          conditionBadgeHi: badgeMeta.hi,
          conditionBadgeClass: badgeMeta.cls,
          buyPriceValue: newBuyVal,
          buyPrice: formatINR(newBuyVal),
        }
      })

      // Sort uniquely per condition so every card smoothly glides to a fresh slot
      return mapped.sort((a, b) => {
        if (a._isPrimaryMatch !== b._isPrimaryMatch) return a._isPrimaryMatch ? -1 : 1
        return a._shuffleScore - b._shuffleScore
      })
    }

    const dataset = mode === 'buy' ? transformAndSortBuy(BUY_CATALOG_ITEMS) : ALL_CATALOG_ITEMS
    const priceKey = mode === 'buy' ? 'buyPriceValue' : 'priceValue'

    if (q) {
      const matched = sortByQueryRelevance(dataset.filter(matchQuery))
      return [
        {
          id: 'search-results',
          titleEn: `Matches for "${query.trim()}" (${matched.length})`,
          titleHi: `"${query.trim()}" के परिणाम (${matched.length})`,
          items: matched,
        },
      ].filter((s) => s.items.length > 0)
    }

    // Specific Brand Selected (shows all 6–7 models + any matching laptops/earbuds!)
    if (selectedRail.startsWith('brand-')) {
      const brandId = selectedRail.replace('brand-', '')
      const brandMeta = PHONE_BRAND_META.find((b) => b.id === brandId)
      const brandPhones = dataset.filter((i) => i.category === 'phones' && i.brandId === brandId)
      const brandExtras = dataset.filter((i) => i.category !== 'phones' && i.brandId === brandId)
      return [
        {
          id: `${brandId}-phones`,
          titleEn:
            mode === 'sell'
              ? `Choose Your ${brandMeta?.name || brandId} Model (${brandPhones.length})`
              : `${brandMeta?.name || brandId} Smartphones (${brandPhones.length})`,
          titleHi:
            mode === 'sell'
              ? `अपना ${brandMeta?.name || brandId} मॉडल चुनें (${brandPhones.length})`
              : `${brandMeta?.name || brandId} स्मार्टफ़ोन (${brandPhones.length})`,
          items: brandPhones,
        },
        {
          id: `${brandId}-extras`,
          titleEn: `${brandMeta?.name || brandId} Laptops & Audio`,
          titleHi: `${brandMeta?.name || brandId} लैपटॉप और ऑडियो`,
          items: brandExtras,
        },
      ].filter((s) => s.items.length > 0)
    }

    if (selectedRail === 'laptops') {
      return [
        {
          id: 'laptops-all',
          titleEn: mode === 'buy' ? 'Certified Laptops' : 'Sell Your Laptop',
          titleHi: mode === 'buy' ? 'सर्टिफाइड लैपटॉप' : 'अपना लैपटॉप बेचें',
          items: dataset.filter((i) => i.category === 'laptops'),
        },
      ]
    }

    if (selectedRail === 'audio') {
      return [
        {
          id: 'audio-all',
          titleEn: mode === 'buy' ? 'Audio & Earbuds Deals' : 'Sell Earbuds & Audio',
          titleHi: mode === 'buy' ? 'ईयरबड्स डील्स' : 'ईयरबड्स और ऑडियो बेचें',
          items: dataset.filter((i) => i.category === 'audio'),
        },
      ]
    }

    if (selectedRail === 'top-payout') {
      return [
        {
          id: 'top-value',
          titleEn: mode === 'buy' ? 'Flagship Deals (₹30,000+)' : 'Highest Payouts (₹25,000+)',
          titleHi: mode === 'buy' ? 'फ्लैगशिप डील्स (₹30,000+)' : 'सबसे ज़्यादा कीमत (₹25,000+)',
          items: dataset
            .filter((i) => i[priceKey] >= (mode === 'buy' ? 30000 : 25000))
            .sort((a, b) => b[priceKey] - a[priceKey]),
        },
      ]
    }

    if (selectedRail === 'budget') {
      return [
        {
          id: 'budget-list',
          titleEn: mode === 'buy' ? 'Budget Picks Under ₹15,000' : 'Models Under ₹15,000',
          titleHi: mode === 'buy' ? '₹15,000 तक के ऑफ़र' : '₹15,000 तक के मॉडल',
          items: dataset
            .filter((i) => i[priceKey] <= 15000)
            .sort((a, b) => b[priceKey] - a[priceKey]),
        },
      ]
    }

    // Default "For You" view:
    // 1) Top flagship showcase (1 model from every brand — shuffles smoothly on Buy filter!)
    // 2) Full remaining lineup grouped by company name
    // 3) Laptops & Earbuds
    const topFromEachBrand = PHONE_BRAND_META.map((b) =>
      dataset.find((i) => i.category === 'phones' && i.brandId === b.id),
    ).filter(Boolean)

    const orderedTopShowcase =
      mode === 'buy' && buyCondition !== 'all'
        ? [...topFromEachBrand].sort(
            (a, b) => (a._shuffleScore ?? 0) - (b._shuffleScore ?? 0),
          )
        : topFromEachBrand

    const brandSections = PHONE_BRAND_META.map((b) => ({
      id: `fy-brand-${b.id}`,
      titleEn: b.name,
      titleHi: b.name,
      items: dataset.filter((i) => i.category === 'phones' && i.brandId === b.id),
    })).filter((s) => s.items.length > 0)

    return [
      {
        id: 'fy-top-models',
        titleEn: mode === 'buy' ? 'Top Flagships to Buy' : 'Top Models From Every Brand',
        titleHi: mode === 'buy' ? 'टॉप फ्लैगशिप डील्स' : 'हर ब्रांड के टॉप मॉडल',
        items: orderedTopShowcase,
      },
      ...brandSections,
      {
        id: 'fy-laptops',
        titleEn: mode === 'buy' ? 'Certified Laptops' : 'Laptops to Sell',
        titleHi: mode === 'buy' ? 'सर्टिफाइड लैपटॉप' : 'लैपटॉप बेचें',
        items: dataset.filter((i) => i.category === 'laptops'),
      },
      {
        id: 'fy-audio',
        titleEn: 'Earbuds & Audio',
        titleHi: 'ईयरबड्स और ऑडियो',
        items: dataset.filter((i) => i.category === 'audio'),
      },
    ]
  }, [mode, query, selectedRail, buyCondition, repairFilter, lang])

  // Pure silky-slow FLIP glide animation (identical feel to Buy Phone home!)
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
  }, [mode, selectedRail, buyCondition, repairFilter, query])

  const modeIndex = mode === 'sell' ? 0 : mode === 'buy' ? 1 : 2

  return (
    <div className="flex h-[calc(100dvh-60px)] w-full flex-col bg-white md:h-screen">
      {/* Standalone Categories Header Bar (On desktop, main DesktopHeader is hidden so only this clean navbar stays!) */}
      <div className="shrink-0 border-b border-slate-200/80 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 pt-3 pb-2.5 sm:px-6 lg:max-w-none lg:px-8 lg:py-2.5">
          {/* Desktop Standalone Single-Row Categories Navbar (Logo + 4 Services + Search + Cart) */}
          <div className="hidden items-center justify-between gap-4 lg:flex">
            <button
              type="button"
              onClick={onBackHome}
              className="flex shrink-0 cursor-pointer items-center gap-2.5 transition active:scale-95"
              title={lang === 'hi' ? 'होम पर जाएं' : 'Go to Home'}
            >
              <img src={logoMascotImg} alt="Phone City" className="h-9 w-9 object-contain" />
              <div className="text-left leading-none">
                <span className="block text-[17px] font-black tracking-tight text-slate-900">
                  Phone City
                </span>
                <span className="text-[8.5px] font-extrabold tracking-[0.14em] text-slate-500 uppercase">
                  SELL • BUY • REPAIR
                </span>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              {[
                { id: 'sell', labelEn: 'Sell', labelHi: 'बेचें', activeCls: 'border-[#7C3AED] bg-[#7C3AED] text-white shadow-xs', idleCls: 'border-purple-200/80 bg-purple-50/60 text-[#5B21B6] hover:bg-purple-50' },
                { id: 'buy', labelEn: 'Buy', labelHi: 'खरीदें', activeCls: 'border-[#DB2777] bg-[#DB2777] text-white shadow-xs', idleCls: 'border-pink-200/80 bg-pink-50/60 text-[#9D174D] hover:bg-pink-50' },
                { id: 'repair', labelEn: 'Repair', labelHi: 'रिपेयर', activeCls: 'border-[#0284C7] bg-[#0284C7] text-white shadow-xs', idleCls: 'border-cyan-200/80 bg-cyan-50/60 text-[#0369A1] hover:bg-cyan-50' },
                { id: 'warranty', labelEn: 'Warranty', labelHi: 'वारंटी', activeCls: 'border-[#059669] bg-[#059669] text-white shadow-xs', idleCls: 'border-emerald-200/80 bg-emerald-50/60 text-[#047857] hover:bg-emerald-50' },
              ].map((tab) => {
                const isActive = mode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (mode !== tab.id) {
                        snapshotCards()
                        onSelectService?.(tab.id)
                      }
                    }}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-extrabold transition active:scale-95 ${
                      isActive ? tab.activeCls : tab.idleCls
                    }`}
                  >
                    {lang === 'hi' ? tab.labelHi : tab.labelEn}
                  </button>
                )
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-9 w-[min(24vw,300px)] items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-purple-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-purple-100">
                <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${cfg.accentText}`} fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    snapshotCards()
                    setQuery(e.target.value)
                  }}
                  placeholder={lang === 'en' ? cfg.searchEn : cfg.searchHi}
                  className="w-full bg-transparent text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-700" aria-label="Clear search">×</button>
                )}
              </div>

              <button
                type="button"
                data-nav-target="cart"
                onClick={onOpenCart}
                aria-label="Open cart"
                className="relative flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[12.5px] font-extrabold text-slate-800 shadow-2xs transition hover:bg-slate-50 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="10" cy="19" r="1.4" fill="currentColor" />
                  <circle cx="17" cy="19" r="1.4" fill="currentColor" />
                </svg>
                <span>{lang === 'hi' ? 'कार्ट' : 'Cart'}</span>
                {Number(cartCount) > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-black text-white">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div>
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <div className="min-w-0">
              <h2
                data-brand-heading
                className="inline-block truncate text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-xl"
              >
                {lang === 'en' ? cfg.titleEn : cfg.titleHi}
              </h2>
              <p className={`text-[10.5px] font-semibold sm:text-xs ${cfg.accentText}`}>
                {lang === 'en' ? cfg.subEn : cfg.subHi}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isDesktopBrandSellView && (
                <div className="hidden h-10 w-[min(28vw,420px)] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 lg:flex">
                  <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${cfg.accentText}`} fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                  </svg>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      snapshotCards()
                      setQuery(e.target.value)
                    }}
                    placeholder={lang === 'en' ? cfg.searchEn : cfg.searchHi}
                    className="w-full bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-600" aria-label="Clear search">×</button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev)
                  if (searchOpen) setQuery('')
                }}
                aria-label="Search categories"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-800 transition ${cfg.hoverBg} active:scale-95 ${isDesktopBrandSellView ? 'lg:hidden' : ''}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open cart"
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-800 transition hover:bg-purple-50 active:scale-95 md:hidden"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="10" cy="19" r="1.4" fill="currentColor" />
                  <circle cx="17" cy="19" r="1.4" fill="currentColor" />
                </svg>
                {Number(cartCount) > 0 && (
                  <span className="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9px] font-extrabold text-white ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Dynamic Mode Switcher with Sliding Active Pill: Sell | Buy | Repair */}
          <div className={`relative mt-2.5 grid grid-cols-3 rounded-xl bg-slate-100 p-1 sm:max-w-sm ${isDesktopBrandSellView ? 'lg:hidden' : ''}`}>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${modeIndex * 100}%)` }}
            />
            {[
              { id: 'sell', labelEn: 'Sell Device', labelHi: 'बेचें', activeClass: 'text-[#6D28D9]' },
              { id: 'buy', labelEn: 'Buy Device', labelHi: 'खरीदें', activeClass: 'text-[#BE185D]' },
              { id: 'repair', labelEn: 'Repair', labelHi: 'रिपेयर', activeClass: 'text-[#0E7490]' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (mode !== tab.id) {
                    snapshotCards()
                    onSelectService(tab.id)
                  }
                }}
                className={`relative z-10 cursor-pointer rounded-lg py-1.5 text-xs font-extrabold transition-colors duration-200 ${
                  mode === tab.id ? tab.activeClass : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang === 'en' ? tab.labelEn : tab.labelHi}
              </button>
            ))}
          </div>

          {/* Buy Condition Filter Pills (synced directly with Buy Phone home!) */}
          {mode === 'buy' && (
            <div
              className={`mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 transition-all duration-300 ease-out [scrollbar-width:none] lg:mt-2.5 lg:border-t lg:border-slate-100 lg:pt-2 lg:pb-0.5 [&::-webkit-scrollbar]:hidden ${
                paneReady ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-1 scale-95 opacity-0'
              }`}
            >
              {BUY_CONDITION_FILTERS.map((f) => {
                const isActive = buyCondition === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (buyCondition !== f.id) {
                        snapshotCards()
                        onChangeBuyCondition?.(f.id)
                      }
                    }}
                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95 ${
                      isActive
                        ? 'border-[#BE185D] bg-gradient-to-r from-[#9D174D] to-[#DB2777] text-white shadow-[0_2px_8px_rgba(190,24,93,0.28)]'
                        : 'border-pink-200 bg-pink-50/50 text-[#701A43] hover:border-pink-300 hover:bg-pink-50'
                    }`}
                  >
                    {lang === 'en' ? f.labelEn : f.labelHi}
                  </button>
                )
              })}
            </div>
          )}

          {/* Repair Part Filter Pills — synced with left rail & shows Part + ₹150 breakdown */}
          {mode === 'repair' && (
            <div
              className={`mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 transition-all duration-300 ease-out [scrollbar-width:none] lg:mt-2.5 lg:border-t lg:border-slate-100 lg:pt-2 lg:pb-0.5 [&::-webkit-scrollbar]:hidden ${
                paneReady ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-1 scale-95 opacity-0'
              }`}
            >
              {REPAIR_FILTER_PILLS.map((p) => {
                const isActive = repairFilter === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      snapshotCards()
                      setRepairFilter(p.id)
                      if (p.id === 'laptop-fix') {
                        setSelectedRail('laptops')
                      } else if (selectedRail === 'laptops') {
                        setSelectedRail('all-repairs')
                      }
                      if (rightScrollRef.current) {
                        rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
                      }
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${
                      isActive
                        ? 'border-[#0891B2] bg-gradient-to-r from-[#0E7490] to-[#06B6D4] text-white shadow-[0_2px_8px_rgba(8,145,178,0.28)]'
                        : 'border-cyan-200 bg-cyan-50/50 text-[#155E75] hover:border-cyan-300 hover:bg-cyan-50'
                    }`}
                  >
                    <img src={p.icon} alt="" className="h-3.5 w-3.5 rounded-sm object-contain" />
                    <span>{lang === 'en' ? p.labelEn : p.labelHi}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Expandable Inline Search with Smooth Keystroke FLIP Sorting */}
          {searchOpen && (
            <div className={`mt-2.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 ${isDesktopBrandSellView ? 'lg:hidden' : ''}`}>
              <svg
                viewBox="0 0 24 24"
                className={`h-4 w-4 shrink-0 ${cfg.accentText}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  snapshotCards()
                  setQuery(e.target.value)
                }}
                placeholder={lang === 'en' ? cfg.searchEn : cfg.searchHi}
                className="w-full bg-transparent text-[13px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    snapshotCards()
                    setQuery('')
                  }}
                  className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Main Split-Pane Content */}
      <div className={`mx-auto flex min-h-0 w-full max-w-6xl flex-1 overflow-hidden ${isDesktopBrandSellView ? 'lg:max-w-none' : ''}`}>
        {/* Left Vertical Rail */}
        <aside
          aria-label="Category rail"
          className="w-[88px] shrink-0 overflow-y-auto border-r border-slate-200/80 bg-[#F3F4F8] pb-20 [scrollbar-width:none] sm:w-28 md:w-44 md:pb-6 lg:w-52 [&::-webkit-scrollbar]:hidden"
        >
          {railItems.map((rail) => {
            const isActive = !query && selectedRail === rail.id
            return (
              <button
                key={rail.id}
                type="button"
                onClick={() => {
                  if (selectedRail === rail.id && !query) return
                  setQuery('')
                  triggerPaneTransition()
                  setSelectedRail(rail.id)
                  if (mode === 'repair') {
                    if (rail.id === 'laptops') setRepairFilter('laptop-fix')
                    else if (repairFilter === 'laptop-fix') setRepairFilter('all')
                  }
                  if (rightScrollRef.current) {
                    rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                }}
                className={`relative flex w-full cursor-pointer flex-col items-center gap-1 border-b border-slate-200/50 px-1.5 py-2.5 text-center transition md:flex-row md:gap-3 md:px-4 md:py-3 md:text-left ${
                  isActive
                    ? `bg-white ${cfg.accentText}`
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <span className={`absolute inset-y-1.5 left-0 w-[3.5px] rounded-r-full ${cfg.accentBar}`} />
                )}
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-1 transition md:h-10 md:w-10 ${
                    isActive ? cfg.accentBg : 'bg-white/90'
                  }`}
                >
                  <img
                    src={rail.image}
                    alt={lang === 'en' ? rail.labelEn : rail.labelHi}
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </div>
                <span
                  className={`text-[10.5px] leading-tight md:text-[13px] ${
                    isActive ? `font-extrabold ${cfg.accentText}` : 'font-semibold text-slate-700'
                  }`}
                >
                  {lang === 'en' ? rail.labelEn : rail.labelHi}
                </span>
              </button>
            )
          })}
        </aside>

        {/* Right Dynamic Grid with Smooth FLIP & Section Slide Motion */}
        <div
          ref={rightScrollRef}
          className={`flex-1 overflow-y-auto bg-white px-3 pt-3.5 pb-24 sm:px-5 md:px-6 md:pt-5 md:pb-8 ${isDesktopBrandSellView ? 'lg:px-10 lg:pt-7 xl:px-14' : ''}`}
        >
          {sections.length === 0 ? (
            <div className="my-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center">
              <p className="text-sm font-bold text-slate-700">
                {lang === 'en' ? 'No matching item found' : 'कोई परिणाम नहीं मिला'}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className={`mt-3 cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${cfg.accentBg} ${cfg.accentText}`}
              >
                {lang === 'en' ? 'Clear Search' : 'खोज हटाएं'}
              </button>
            </div>
          ) : (
            <div
              key={`${mode}-${selectedRail}-${revealTick}`}
              className="space-y-6"
            >
              {sections.map((section, sectionIdx) => (
                <section key={section.id}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3
                      style={{
                        transitionDelay: `${Math.min(sectionIdx * 40, 120)}ms`,
                      }}
                      className={`text-[14.5px] font-extrabold tracking-tight text-slate-900 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-base md:text-lg ${
                        isDesktopBrandSellView ? 'lg:text-2xl lg:font-black' : ''
                      } ${
                        paneReady
                          ? 'translate-x-0 scale-100 opacity-100'
                          : '-translate-x-2 scale-95 opacity-0'
                      }`}
                    >
                      {lang === 'en' ? section.titleEn : section.titleHi}
                    </h3>

                    {isDesktopBrandSellView && sectionIdx === 0 && (
                      <div
                        role="group"
                        aria-label="Layout view"
                        className="hidden items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50 p-1 lg:inline-flex"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            snapshotCards()
                            setDesktopView('grid')
                          }}
                          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            desktopView === 'grid'
                              ? `bg-white ${cfg.desktopToggleActive} shadow-xs ring-1 ring-slate-200/80`
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1">
                            <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
                            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
                            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
                            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
                          </svg>
                          <span>{lang === 'en' ? 'Grid' : 'ग्रिड'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            snapshotCards()
                            setDesktopView('list')
                          }}
                          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            desktopView === 'list'
                              ? `bg-white ${cfg.desktopToggleActive} shadow-xs ring-1 ring-slate-200/80`
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1">
                            <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" strokeLinecap="round" />
                          </svg>
                          <span>{lang === 'en' ? 'List' : 'लिस्ट'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`grid grid-cols-3 gap-x-2.5 gap-y-4 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5 ${
                      isDesktopBrandSellView
                        ? desktopView === 'list'
                          ? 'lg:grid-cols-1 lg:gap-3 xl:grid-cols-2 xl:gap-3.5'
                          : 'lg:grid-cols-3 lg:gap-5 xl:grid-cols-4 xl:gap-6'
                        : ''
                    }`}
                  >
                    {section.items.map((item, itemIdx) => {
                      const priceLabel =
                        mode === 'buy'
                          ? lang === 'en'
                            ? `${cfg.pricePrefixEn}${item.buyPrice}`
                            : `${item.buyPrice}${cfg.priceSuffixHi}`
                          : mode === 'repair'
                            ? lang === 'en'
                              ? `${cfg.pricePrefixEn}${item.repairPrice || item.topPrice}`
                              : `${item.repairPrice || item.topPrice}${cfg.priceSuffixHi}`
                            : lang === 'en'
                              ? `${cfg.pricePrefixEn}${item.topPrice}`
                              : `${item.topPrice}${cfg.priceSuffixHi}`

                      const cardKey = `${section.id}-${item.id}`
                      const staggerMs = query ? 0 : Math.min((sectionIdx * 4 + itemIdx) * 18, 220)
                      const isDesktopList = isDesktopBrandSellView && desktopView === 'list'
                      const cardMeta = isDesktopBrandSellView && !item.isFilterJump && mode !== 'repair'
                        ? getBuyProductDetails(item)
                        : null
                      const desktopPopular =
                        mode === 'repair' && item.partPriceText
                          ? `Part ${item.partPriceText} + ₹${item.serviceCharge || SERVICE_CHARGE} service`
                          : item.category !== 'audio' && cardMeta?.specs?.baseRam && item.popular && item.popular.includes('•')
                            ? (() => {
                                const parts = item.popular.split('•').map((s) => s.trim())
                                if (item.popular.toLowerCase().includes('ram') || parts.some((p) => p.includes('/'))) {
                                  return item.popular
                                }
                                return `${parts[0]} • ${cardMeta.specs.baseRam} RAM • ${parts.slice(1).join(' • ')}`
                              })()
                            : item.popular

                      return (
                        <button
                          key={cardKey}
                          ref={(el) => {
                            if (el) cardRefs.current[cardKey] = el
                            else delete cardRefs.current[cardKey]
                          }}
                          type="button"
                          onClick={() => {
                            if (item.isFilterJump && item.jumpFilterId) {
                              snapshotCards()
                              setRepairFilter(item.jumpFilterId)
                              if (item.jumpFilterId === 'laptop-fix') {
                                setSelectedRail('laptops')
                              }
                              if (rightScrollRef.current) {
                                rightScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
                              }
                              return
                            }
                            onSelectItem({ ...item, mode })
                          }}
                          style={{
                            transitionDelay: query ? '0ms' : `${staggerMs}ms`,
                          }}
                          className={`group relative flex cursor-pointer flex-col items-center text-center will-change-transform active:scale-95 ${
                            isDesktopBrandSellView
                              ? isDesktopList
                                ? `lg:flex-row lg:items-center lg:gap-4 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200/90 lg:bg-white lg:p-3 lg:text-left lg:shadow-2xs lg:hover:-translate-y-0.5 ${cfg.desktopListHover}`
                                : `lg:items-stretch lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200/90 lg:bg-white lg:p-0 lg:text-left lg:shadow-2xs lg:hover:-translate-y-1 ${cfg.desktopCardHover}`
                              : ''
                          } ${
                            paneReady
                              ? 'translate-y-0 scale-100 opacity-100 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]'
                              : 'translate-y-4 scale-[0.82] opacity-0'
                          }`}
                        >
                          <div
                            className={`relative w-full overflow-hidden rounded-2xl border bg-[#F7F6FB] pt-2 pb-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition group-hover:shadow-md ${
                              isDesktopBrandSellView
                                ? isDesktopList
                                  ? `lg:h-20 lg:w-20 lg:shrink-0 lg:rounded-xl lg:border-0 ${cfg.desktopImgStage} lg:p-1.5 lg:shadow-none`
                                  : `lg:rounded-none lg:border-0 ${cfg.desktopImgStage} lg:pt-5 lg:pb-4 lg:shadow-none`
                                : ''
                            } ${
                              mode === 'buy' && buyCondition !== 'all' && item.conditionTag === buyCondition
                                ? 'border-pink-400 ring-2 ring-pink-200'
                                : 'border-slate-100 group-hover:border-slate-300'
                            }`}
                          >
                            {mode === 'buy' && item.conditionBadgeEn && (
                              <span
                                className={`absolute top-1.5 left-1.5 z-10 rounded-full px-1.5 py-0.5 text-[8px] leading-none font-extrabold shadow-xs ${item.conditionBadgeClass}`}
                              >
                                {lang === 'en' ? item.conditionBadgeEn : item.conditionBadgeHi}
                              </span>
                            )}
                            {item.time && mode === 'repair' && (
                              <span className="absolute top-1.5 right-1.5 z-10 rounded-full bg-white/90 px-1.5 py-0.5 text-[8.5px] font-bold text-cyan-800 shadow-xs">
                                {item.time}
                              </span>
                            )}
                            <div
                              className={`mx-auto flex aspect-square w-[82%] max-w-[92px] items-center justify-center ${
                                isDesktopBrandSellView
                                  ? isDesktopList
                                    ? 'lg:h-full lg:w-full lg:max-w-none'
                                    : 'lg:aspect-[4/3] lg:w-full lg:max-w-[200px]'
                                  : ''
                              }`}
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className={`h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:scale-105 ${item.imgClass || ''}`}
                              />
                            </div>
                            <span
                              className={`absolute inset-x-0 bottom-0 bg-gradient-to-r px-1 py-1 text-[9.5px] leading-none font-bold text-white sm:text-[10.5px] ${cfg.stripGrad} ${
                                isDesktopBrandSellView ? 'lg:hidden' : ''
                              }`}
                            >
                              {priceLabel}
                            </span>
                          </div>

                          {/* Mobile / non-brand-sell text layout (100% untouched!) */}
                          <span
                            className={`mt-1.5 text-[11px] leading-tight font-bold text-slate-800 sm:text-xs md:text-[13px] ${
                              isDesktopBrandSellView ? 'lg:hidden' : ''
                            }`}
                          >
                            {item.name}
                          </span>
                          {mode === 'repair' && item.partPriceText ? (
                            <span className="mt-0.5 rounded-full bg-cyan-50 px-1.5 py-0.5 text-[8.5px] leading-none font-bold text-[#0E7490] sm:text-[9.5px] lg:hidden">
                              Part {item.partPriceText} + ₹{item.serviceCharge || SERVICE_CHARGE}
                            </span>
                          ) : (
                            <span
                              className={`mt-0.5 line-clamp-1 text-[9.5px] font-medium text-slate-500 sm:text-[10.5px] ${
                                isDesktopBrandSellView ? 'lg:hidden' : ''
                              }`}
                            >
                              {item.popular}
                            </span>
                          )}

                          {/* Clean Modern Desktop Brand Sell Card Content (No bulky purple button!) */}
                          {isDesktopBrandSellView && (
                            <div
                              className={`hidden w-full ${
                                isDesktopList
                                  ? 'lg:flex lg:flex-1 lg:items-center lg:justify-between lg:gap-4 lg:pr-2'
                                  : 'lg:flex lg:flex-col lg:p-4'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-[15px] font-extrabold tracking-tight text-slate-900">
                                    {item.name}
                                  </p>
                                  {cardMeta && !isDesktopList && (
                                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-white">
                                      {cardMeta.rating} ★
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-[12px] font-medium text-slate-500">
                                  {desktopPopular}
                                </p>
                                {cardMeta && (
                                  <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                                    {isDesktopList && (
                                      <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-white">
                                        {cardMeta.rating} ★
                                      </span>
                                    )}
                                    <span className="tabular-nums">
                                      ({cardMeta.reviewCount.toLocaleString('en-IN')} reviews)
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div
                                className={`flex items-center justify-between gap-2 ${
                                  isDesktopList
                                    ? 'lg:shrink-0 lg:gap-4'
                                    : 'mt-3.5 border-t border-slate-100 pt-3'
                                }`}
                              >
                                <div className={isDesktopList ? 'text-right' : ''}>
                                  <span className="block text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                                    {lang === 'en' ? cfg.desktopPriceLabelEn : cfg.desktopPriceLabelHi}
                                  </span>
                                  <span className={`text-[15.5px] font-black tracking-tight tabular-nums ${cfg.desktopPriceCls}`}>
                                    {priceLabel}
                                  </span>
                                </div>

                                <span className={`inline-flex h-8.5 items-center gap-1 rounded-full px-3.5 text-[12px] font-extrabold ring-1 transition-all duration-200 ${cfg.desktopCtaCls}`}>
                                  <span>{lang === 'en' ? cfg.desktopCtaEn : cfg.desktopCtaHi}</span>
                                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                                </span>
                              </div>
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </section>
              ))}

              <p className="pt-2 text-center text-[10.5px] font-medium text-slate-400">
                {lang === 'en' ? cfg.noteEn : cfg.noteHi}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
