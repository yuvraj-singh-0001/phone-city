import { useEffect, useMemo, useState } from 'react'
import {
  ALL_CATALOG_ITEMS,
  BUY_CATALOG_ITEMS,
  REPAIR_CATEGORIES,
  REPAIR_SERVICES,
} from '../../data/catalogData'
import { PHONE_BRAND_META, PHONE_MODELS } from '../../data/phoneModels'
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

const REPAIR_RAIL_IMAGES = {
  'all-repairs': iconRepair,
  'by-phone': brandApple,
  screen: brandSamsung,
  battery: brandApple,
  charging: brandOnePlus,
  'audio-mic': audioAirpods,
  camera: brandNothing,
  'back-glass': brandApple,
  software: laptopMacbook,
  'laptop-fix': laptopDell,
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
    searchEn: 'Search iPhone screen, battery, camera fix...',
    searchHi: 'स्क्रीन, बैटरी, कैमरा रिपेयर खोजें...',
    noteEn: '* Starting service charges incl. doorstep visit. Final estimate confirmed before repair.',
    noteHi: '* शुरुआती रिपेयर चार्ज। रिपेयर से पहले अंतिम कीमत बताई जाएगी।',
  },
}

export function CategoriesPage({
  lang,
  activeService = 'sell',
  initialSection = 'for-you',
  onSelectService,
  onSelectItem,
  onOpenCart,
  cartCount = '2',
}) {
  const mode = activeService === 'buy' ? 'buy' : activeService === 'repair' ? 'repair' : 'sell'
  const cfg = MODE_CONFIG[mode]

  const [selectedRail, setSelectedRail] = useState(
    mode === 'repair' ? 'all-repairs' : initialSection || 'for-you',
  )
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setSelectedRail(mode === 'repair' ? 'all-repairs' : initialSection || 'for-you')
    setQuery('')
  }, [mode, initialSection])

  const railItems = useMemo(() => {
    if (mode === 'repair') {
      return REPAIR_CATEGORIES.map((c) => ({
        ...c,
        image: REPAIR_RAIL_IMAGES[c.id] || iconRepair,
      }))
    }
    return SELL_BUY_RAIL.map((r) => ({
      ...r,
      image: r.icon === 'home' ? (mode === 'buy' ? iconBuyPhone : iconSellPhone) : r.image,
    }))
  }, [mode])

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchQuery = (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.popular.toLowerCase().includes(q) ||
      (item.brandName || '').toLowerCase().includes(q)

    // REPAIR MODE
    if (mode === 'repair') {
      const matchedServices = REPAIR_SERVICES.filter(matchQuery)
      const matchedModels = PHONE_MODELS.filter(matchQuery).map((m) => ({
        ...m,
        topPrice: m.repairPrice,
        priceValue: m.repairPriceValue,
        mode: 'repair',
      }))

      if (q) {
        return [
          {
            id: 'repair-svc-search',
            titleEn: `Repair Services (${matchedServices.length})`,
            titleHi: `रिपेयर सर्विस (${matchedServices.length})`,
            items: matchedServices,
          },
          {
            id: 'repair-model-search',
            titleEn: `Phone Model Repairs (${matchedModels.length})`,
            titleHi: `फ़ोन मॉडल रिपेयर (${matchedModels.length})`,
            items: matchedModels,
          },
        ].filter((s) => s.items.length > 0)
      }

      if (selectedRail === 'by-phone') {
        return PHONE_BRAND_META.map((b) => ({
          id: `rep-brand-${b.id}`,
          titleEn: `${b.name} Repair Prices`,
          titleHi: `${b.name} रिपेयर कीमतें`,
          items: matchedModels.filter((m) => m.brandId === b.id),
        })).filter((s) => s.items.length > 0)
      }

      if (selectedRail !== 'all-repairs') {
        const cat = REPAIR_CATEGORIES.find((c) => c.id === selectedRail)
        return [
          {
            id: selectedRail,
            titleEn: cat?.labelEn || 'Repairs',
            titleHi: cat?.labelHi || 'रिपेयर',
            items: matchedServices.filter((i) => i.category === selectedRail),
          },
        ].filter((s) => s.items.length > 0)
      }

      return [
        ...REPAIR_CATEGORIES.filter((c) => c.id !== 'all-repairs' && c.id !== 'by-phone')
          .map((cat) => ({
            id: cat.id,
            titleEn: cat.labelEn,
            titleHi: cat.labelHi,
            items: matchedServices.filter((i) => i.category === cat.id),
          }))
          .filter((s) => s.items.length > 0),
        {
          id: 'rep-top-iphones',
          titleEn: 'Apple iPhone Repairs',
          titleHi: 'Apple iPhone रिपेयर',
          items: matchedModels.filter((m) => m.brandId === 'apple'),
        },
        {
          id: 'rep-top-samsung',
          titleEn: 'Samsung Galaxy Repairs',
          titleHi: 'Samsung Galaxy रिपेयर',
          items: matchedModels.filter((m) => m.brandId === 'samsung'),
        },
      ]
    }

    // SELL OR BUY MODE
    const dataset = mode === 'buy' ? BUY_CATALOG_ITEMS : ALL_CATALOG_ITEMS
    const priceKey = mode === 'buy' ? 'buyPriceValue' : 'priceValue'

    if (q) {
      const matched = dataset.filter(matchQuery)
      return [
        {
          id: 'search-results',
          titleEn: `Search Results (${matched.length})`,
          titleHi: `खोज परिणाम (${matched.length})`,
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
          titleEn: `${brandMeta?.name || brandId} Smartphones (${brandPhones.length})`,
          titleHi: `${brandMeta?.name || brandId} स्मार्टफ़ोन (${brandPhones.length})`,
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
    // 1) Top flagship showcase (1 model from every brand)
    // 2) Full remaining lineup grouped by company name
    // 3) Laptops & Earbuds
    const topFromEachBrand = PHONE_BRAND_META.map((b) =>
      dataset.find((i) => i.category === 'phones' && i.brandId === b.id),
    ).filter(Boolean)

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
        items: topFromEachBrand,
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
  }, [mode, query, selectedRail])

  return (
    <div className="flex h-[calc(100dvh-60px)] w-full flex-col bg-white md:h-[calc(100vh-80px)]">
      {/* Dynamic Header Bar + Inline Sell / Buy / Repair Switcher */}
      <div className="shrink-0 border-b border-slate-200/80 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 pt-3 pb-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-xl">
                {lang === 'en' ? cfg.titleEn : cfg.titleHi}
              </h2>
              <p className={`text-[10.5px] font-semibold sm:text-xs ${cfg.accentText}`}>
                {lang === 'en' ? cfg.subEn : cfg.subHi}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev)
                  if (searchOpen) setQuery('')
                }}
                aria-label="Search categories"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-800 transition ${cfg.hoverBg} active:scale-95`}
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
                <span className="absolute top-0.5 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[9px] font-extrabold text-white ring-2 ring-white">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Dynamic Mode Switcher: Sell | Buy | Repair */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 sm:max-w-sm">
            {[
              { id: 'sell', labelEn: 'Sell Device', labelHi: 'बेचें', activeClass: 'text-[#6D28D9] shadow-sm bg-white' },
              { id: 'buy', labelEn: 'Buy Device', labelHi: 'खरीदें', activeClass: 'text-[#BE185D] shadow-sm bg-white' },
              { id: 'repair', labelEn: 'Repair', labelHi: 'रिपेयर', activeClass: 'text-[#0E7490] shadow-sm bg-white' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectService(tab.id)}
                className={`cursor-pointer rounded-lg py-1.5 text-xs font-extrabold transition ${
                  mode === tab.id ? tab.activeClass : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang === 'en' ? tab.labelEn : tab.labelHi}
              </button>
            ))}
          </div>

          {/* Expandable Inline Search */}
          {searchOpen && (
            <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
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
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? cfg.searchEn : cfg.searchHi}
                className="w-full bg-transparent text-[13px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Split-Pane Content */}
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 overflow-hidden">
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
                  setQuery('')
                  setSelectedRail(rail.id)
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

        {/* Right Dynamic Grid */}
        <div className="flex-1 overflow-y-auto bg-white px-3 pt-3.5 pb-24 sm:px-5 md:px-6 md:pt-5 md:pb-8">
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
            <div className="space-y-6">
              {sections.map((section) => (
                <section key={section.id}>
                  <h3 className="mb-3 text-[14.5px] font-extrabold tracking-tight text-slate-900 sm:text-base md:text-lg">
                    {lang === 'en' ? section.titleEn : section.titleHi}
                  </h3>

                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-4 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5">
                    {section.items.map((item) => {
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

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectItem({ ...item, mode })}
                          className="group flex cursor-pointer flex-col items-center text-center transition active:scale-95"
                        >
                          <div className="relative w-full overflow-hidden rounded-2xl border border-slate-100 bg-[#F7F6FB] pt-2 pb-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition group-hover:border-slate-300 group-hover:shadow-md">
                            {item.time && mode === 'repair' && (
                              <span className="absolute top-1.5 right-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[8.5px] font-bold text-cyan-800 shadow-xs">
                                {item.time}
                              </span>
                            )}
                            <div className="mx-auto flex aspect-square w-[82%] max-w-[92px] items-center justify-center">
                              <img
                                src={item.image}
                                alt={item.name}
                                className={`h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:scale-105 ${item.imgClass || ''}`}
                              />
                            </div>
                            <span
                              className={`absolute inset-x-0 bottom-0 bg-gradient-to-r px-1 py-1 text-[9.5px] leading-none font-bold text-white sm:text-[10.5px] ${cfg.stripGrad}`}
                            >
                              {priceLabel}
                            </span>
                          </div>

                          <span className="mt-1.5 text-[11px] leading-tight font-bold text-slate-800 sm:text-xs md:text-[13px]">
                            {item.name}
                          </span>
                          <span className="mt-0.5 line-clamp-1 text-[9.5px] font-medium text-slate-500 sm:text-[10.5px]">
                            {item.popular}
                          </span>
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
