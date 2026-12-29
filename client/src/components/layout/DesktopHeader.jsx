import logoMascotImg from '../../assets/logo-mascot.png'
import sellPhoneImg from '../../assets/icon-sell-phone.png'
import buyPhoneImg from '../../assets/icon-buy-phone.png'
import repairImg from '../../assets/icon-repair.png'
import {
  CoinIcon,
  LocationPinIcon,
  WarrantyShieldIcon,
} from '../common/Icons'
import { LiveSearchDropdown } from '../common/LiveSearchDropdown'

const DESKTOP_SERVICES = [
  {
    id: 'sell',
    img: sellPhoneImg,
    idleCls:
      'bg-[#F7F4FF] text-[#6D28D9]/85 border-[#E9E0FF] hover:bg-[#EFEAFF] hover:text-[#5B21B6]',
    activeCls:
      'bg-[#EAE1FF] text-[#4C1D95] border-[#A78BFA] ring-2 ring-[#DDD6FE] shadow-[0_3px_10px_rgba(124,58,237,0.14)]',
    badgeBg: 'bg-[#7C3AED]',
    headerAccent: 'border-b-[#A78BFA]/45',
    searchPlaceholderEn: 'Search iPhone, Samsung, OnePlus to Sell...',
    searchPlaceholderHi: 'बेचने के लिए iPhone, Samsung खोजें...',
    ringFocus: 'focus-within:border-[#A78BFA] focus-within:ring-[#EDE9FE]',
    iconColor: 'text-[#6D28D9]',
  },
  {
    id: 'buy',
    img: buyPhoneImg,
    idleCls:
      'bg-[#FFF3F8] text-[#BE185D]/85 border-[#FCE1EC] hover:bg-[#FFE8F2] hover:text-[#9D174D]',
    activeCls:
      'bg-[#FDDCEB] text-[#831843] border-[#F472B6] ring-2 ring-[#FBCFE8] shadow-[0_3px_10px_rgba(219,39,119,0.14)]',
    badgeBg: 'bg-[#DB2777]',
    headerAccent: 'border-b-[#F472B6]/45',
    searchPlaceholderEn: 'Search certified iPhone, Galaxy, OnePlus to Buy...',
    searchPlaceholderHi: 'खरीदने के लिए सर्टिफाइड फ़ोन खोजें...',
    ringFocus: 'focus-within:border-[#F472B6] focus-within:ring-[#FCE7F3]',
    iconColor: 'text-[#9D174D]',
  },
  {
    id: 'repair',
    img: repairImg,
    idleCls:
      'bg-[#F0F9FF] text-[#0369A1]/85 border-[#D8EEFE] hover:bg-[#E2F3FF] hover:text-[#075985]',
    activeCls:
      'bg-[#D1ECFF] text-[#0C4A6E] border-[#38BDF8] ring-2 ring-[#BAE6FD] shadow-[0_3px_10px_rgba(2,132,199,0.14)]',
    badgeBg: 'bg-[#0284C7]',
    headerAccent: 'border-b-[#38BDF8]/45',
    searchPlaceholderEn: 'Search phone model for screen, battery repair...',
    searchPlaceholderHi: 'स्क्रीन, बैटरी रिपेयर के लिए फ़ोन खोजें...',
    ringFocus: 'focus-within:border-[#38BDF8] focus-within:ring-[#E0F2FE]',
    iconColor: 'text-[#0369A1]',
  },
  {
    id: 'warranty',
    isShield: true,
    idleCls:
      'bg-[#F0FDF8] text-[#047857]/85 border-[#D1F5E6] hover:bg-[#E0FAEF] hover:text-[#065F46]',
    activeCls:
      'bg-[#C8F5E2] text-[#064E3B] border-[#34D399] ring-2 ring-[#A7F3D0] shadow-[0_3px_10px_rgba(5,150,105,0.14)]',
    badgeBg: 'bg-[#059669]',
    headerAccent: 'border-b-[#34D399]/45',
    searchPlaceholderEn: 'Search Warranty Code (PC-WAR-...), IMEI or model...',
    searchPlaceholderHi: 'वारंटी कोड (PC-WAR-...), IMEI या मॉडल खोजें...',
    ringFocus: 'focus-within:border-[#34D399] focus-within:ring-[#D1FAE5]',
    iconColor: 'text-[#047857]',
  },
]

export function DesktopHeader({
  lang,
  onChangeLang,
  t,
  activeTab,
  onSelectTab,
  activeService,
  onSelectService,
  location,
  onOpenLocation,
  onOpenNotifications,
  onOpenRewards,
  onOpenAbout,
  onOpenVoice,
  onOpenCamera,
  search,
  onSearchChange,
  onSearchSubmit,
  onSelectSearchItem,
  onViewAllCategories,
  coinCount = 2,
  cartCount = 0,
  unreadCount = 0,
}) {
  const svcMeta = DESKTOP_SERVICES.find((s) => s.id === activeService) || DESKTOP_SERVICES[0]
  const searchMode = activeService === 'warranty' ? 'sell' : activeService

  return (
    <header
      className={`sticky top-0 z-40 hidden w-full border-b-2 ${svcMeta.headerAccent} bg-[#FCFCFE]/95 backdrop-blur-md shadow-[0_3px_16px_rgba(15,23,42,0.05)] transition-colors duration-300 md:block`}
    >
      <div className="w-full px-4 lg:px-8 xl:px-12">
        {/* ROW 1: Full-Width — Logo (left) | Modern Card-in-Card Service Switcher (center) | Location, Coins, Lang & Bell (right) */}
        <div className="flex w-full items-center justify-between gap-3 border-b border-slate-200/60 py-2.5 lg:gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              onSelectTab('home')
            }}
            className="flex shrink-0 items-center gap-2.5 transition active:scale-95"
          >
            <img src={logoMascotImg} alt="Phone City" className="h-10 w-10 object-contain" />
            <div className="leading-none">
              <span className="block text-[18px] font-black tracking-tight text-slate-800">
                Phone City
              </span>
              <span className="text-[9px] font-extrabold tracking-[0.14em] text-slate-500 uppercase">
                {t.tagline}
              </span>
            </div>
          </a>

          {/* 5 Standalone Soft-Pastel Colorful Buttons — Clean & Airy (No nested tray) */}
          <div className="flex items-center gap-2 lg:gap-2.5">
            {/* Home Button */}
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-extrabold transition-all duration-200 active:scale-[0.97] lg:px-4 ${
                activeTab === 'home'
                  ? 'border-slate-300 bg-slate-100 text-slate-900 shadow-[0_2px_8px_rgba(15,23,42,0.06)]'
                  : 'border-slate-200/80 bg-slate-50/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path
                  d="M3.5 10.8L12 3.5l8.5 7.3V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9.2Z"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="whitespace-nowrap">{t.nav.home}</span>
            </button>

            {/* 4 Soft-Pastel Service Buttons with Unmistakable Active Highlight & Checkmark Dot */}
            {DESKTOP_SERVICES.map((svc, idx) => {
              const isSelected = activeService === svc.id
              return (
                <button
                  key={svc.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    onSelectService(svc.id, true, {
                      x: rect.left + rect.width / 2,
                      y: rect.top + rect.height / 2,
                    })
                  }}
                  className={`relative flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-extrabold transition-all duration-200 active:scale-[0.97] lg:px-4.5 lg:py-2 ${
                    isSelected ? svc.activeCls : svc.idleCls
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className={`absolute -top-1.5 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full text-white shadow-xs ring-2 ring-white ${svc.badgeBg}`}
                    >
                      <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.8">
                        <path d="m3.5 8.2 3 3 6-6.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}

                  {svc.isShield ? (
                    <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full">
                      <WarrantyShieldIcon />
                    </span>
                  ) : (
                    <img
                      src={svc.img}
                      alt=""
                      aria-hidden="true"
                      className="h-5.5 w-5.5 shrink-0 object-contain"
                    />
                  )}

                  <span className="whitespace-nowrap">{t.actions[idx]}</span>
                </button>
              )
            })}
          </div>

          {/* Right Circular Controls: Location + Coins + Lang + Notification Bell */}
          <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={onOpenLocation}
              className="flex max-w-[120px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-100 lg:max-w-[185px] lg:px-3 xl:max-w-[230px]"
            >
              <LocationPinIcon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span className="truncate">{location}</span>
              <span className="text-slate-400">›</span>
            </button>

            <button
              type="button"
              onClick={onOpenRewards}
              aria-label="Open Rewards & Coins"
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FDF6E3] px-3 py-1.5 text-[12px] font-extrabold text-[#92400E] ring-1 ring-[#F3DFB1] transition hover:bg-[#FAEBCA] active:scale-95"
            >
              <CoinIcon className="h-4 w-4" />
              <span>{coinCount}</span>
            </button>

            <div className="flex items-center rounded-full bg-slate-100/90 p-0.5 ring-1 ring-slate-200/70">
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  lang === 'hi' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
                }`}
              >
                हि
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  lang === 'en' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100/90 text-slate-600 ring-1 ring-slate-200/70 transition hover:bg-slate-200/70 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M9.5 17a2.5 2.5 0 0 0 5 0" strokeLinecap="round" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-black text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ROW 2: Full-Width — Spacious Search Bar + Capsule Nav Actions */}
        <div className="flex w-full items-center gap-5 py-3 lg:gap-8">
          <div className="relative flex-1">
            <div
              className={`flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-[#F8FAFC] px-4 py-2 transition focus-within:bg-white focus-within:ring-2 ${svcMeta.ringFocus}`}
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.1">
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
                placeholder={lang === 'hi' ? svcMeta.searchPlaceholderHi : svcMeta.searchPlaceholderEn}
                className="w-full bg-transparent text-[13.5px] font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="cursor-pointer rounded-full px-1.5 text-xs font-bold text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                onClick={onOpenVoice}
                aria-label="Voice search"
                className={`cursor-pointer rounded-lg p-1 transition hover:bg-slate-200/60 ${svcMeta.iconColor}`}
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
                  <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={onOpenCamera}
                aria-label="Scan phone"
                className={`cursor-pointer rounded-lg p-1 transition hover:bg-slate-200/60 ${svcMeta.iconColor}`}
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 8a2 2 0 0 1 2-2h2l1.2-2h5.6L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                  <circle cx="12" cy="12.5" r="3" />
                </svg>
              </button>
            </div>

            {activeService !== 'warranty' && (
              <LiveSearchDropdown
                mode={searchMode}
                query={search}
                lang={lang}
                onSelectItem={(item) => onSelectSearchItem?.(item)}
                onClear={() => onSearchChange('')}
                onViewAll={() => (search.trim() ? onSearchSubmit?.(search.trim()) : onViewAllCategories?.())}
              />
            )}
          </div>

          {/* Right Professional Action Buttons: Categories, Orders, Support, About Us, Cart */}
          <nav aria-label="Desktop actions" className="ml-auto flex shrink-0 items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('categories')}
              className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-bold transition-all active:scale-95 ${
                activeTab === 'categories'
                  ? 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200/90 shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
              }`}
            >
              <span
                className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  activeTab === 'categories'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 group-hover:bg-indigo-100/90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
                  <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="3.6" fill="currentColor" />
                  <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
                  <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.75" />
                </svg>
              </span>
              <span className="whitespace-nowrap">{t.nav.categories}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('account')}
              className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-bold transition-all active:scale-95 ${
                activeTab === 'account'
                  ? 'bg-sky-50 text-sky-900 ring-1 ring-sky-200/90 shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
              }`}
            >
              <span
                className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  activeTab === 'account'
                    ? 'bg-sky-600 text-white shadow-2xs'
                    : 'bg-sky-50 text-sky-600 ring-1 ring-sky-100 group-hover:bg-sky-100/90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <path
                    d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Z"
                    fill="currentColor"
                    fillOpacity="0.16"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m4.5 7.5 7.5 4.2 7.5-4.2M12 11.7v9.1M8.2 5.2l7.5 4.2"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="whitespace-nowrap">{t.nav.account}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('support')}
              className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-bold transition-all active:scale-95 ${
                activeTab === 'support'
                  ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/90 shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
              }`}
            >
              <span
                className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  activeTab === 'support'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 group-hover:bg-emerald-100/90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <path
                    d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                  />
                  <rect x="3.2" y="12.2" width="3.8" height="6" rx="1.6" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.65" />
                  <rect x="17" y="12.2" width="3.8" height="6" rx="1.6" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.65" />
                  <path d="M18.9 18.2a3.3 3.3 0 0 1-3.3 2.8h-2.1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  <circle cx="12" cy="20.9" r="1.2" fill="currentColor" />
                </svg>
              </span>
              <span className="whitespace-nowrap">{t.nav.support}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAbout}
              className="group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-slate-100/90 hover:text-slate-900 active:scale-95"
            >
              <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 ring-1 ring-violet-100 transition-colors group-hover:bg-violet-100/90">
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
                  <path d="M12 11.2v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="12" cy="7.8" r="1.2" fill="currentColor" />
                </svg>
              </span>
              <span className="whitespace-nowrap">{t.nav.about}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('cart')}
              className={`group relative flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px] font-bold transition-all active:scale-95 ${
                activeTab === 'cart'
                  ? 'bg-rose-50 text-rose-900 ring-1 ring-rose-200/90 shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
              }`}
            >
              <span
                className={`relative flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  activeTab === 'cart'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'bg-rose-50 text-rose-600 ring-1 ring-rose-100 group-hover:bg-rose-100/90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
                  <path
                    d="M5.6 8.2h12.8l1.2 10.6a2 2 0 0 1-2 2.2H6.4a2 2 0 0 1-2-2.2L5.6 8.2Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.8 8.2V6.6a3.2 3.2 0 0 1 6.4 0v1.6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-black text-white shadow-xs ring-2 ring-white">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap">{t.nav.cart}</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
