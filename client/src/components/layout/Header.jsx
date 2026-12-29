import logoMascotImg from '../../assets/logo-mascot.png'
import {
  BuyRefurbIcon,
  CoinIcon,
  LocationPinIcon,
  RepairIcon,
  SellPhoneIcon,
  WarrantyShieldIcon,
  WhatsAppIcon,
} from '../common/Icons'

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
    id: 'warranty',
    icon: WarrantyShieldIcon,
    accentBar: 'border-b-[#F59E0B]',
    checkBg: 'bg-[#10B981]',
    activeText: 'text-[#064E3B]',
  },
]

export function Header({
  lang,
  onChangeLang,
  t,
  activeTab,
  onSelectTab,
  activeService,
  onSelectService,
  location,
  onOpenLocation,
  onOpenMenu,
  onOpenRewards,
  coinCount = 2,
  unreadCount = 0,
  onTriggerToast,
  navItems,
}) {
  const isBuyTheme = activeService === 'buy'
  const isRepairTheme = activeService === 'repair'
  const isWarrantyTheme = activeService === 'warranty'
  const headerGradient = isBuyTheme
    ? 'from-[#5B0F47] via-[#831843] to-[#BE185D]'
    : isRepairTheme
      ? 'from-[#0C2D57] via-[#0E5A78] to-[#0D9488]'
      : isWarrantyTheme
        ? 'from-[#064E3B] via-[#065F46] to-[#0F766E]'
        : 'from-[#5E22B8] via-[#6D28D9] to-[#7D36D6]'
  const locationLabel = isBuyTheme
    ? lang === 'en'
      ? 'Express Delivery'
      : 'एक्सप्रेस डिलीवरी'
    : isRepairTheme
      ? lang === 'en'
        ? 'Doorstep Repair in 60 Mins'
        : '60 मिनट में डोरस्टेप रिपेयर'
      : isWarrantyTheme
        ? lang === 'en'
          ? 'Warranty Support Center'
          : 'वारंटी सपोर्ट सेंटर'
        : t.pickupPrefix

  return (
    <header
      className={`relative w-full bg-gradient-to-b text-white transition-colors duration-500 ${headerGradient} ${
        activeTab === 'categories' || activeTab === 'account' || activeTab === 'cart' || activeTab === 'support' || activeTab === 'rewards' ? 'hidden md:block' : ''
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(circle_at_top_right,rgba(196,181,253,0.28),transparent_65%)]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-3 pt-3.5 pb-3 sm:px-6 md:pt-4 md:pb-5 lg:px-8">
        {/* Brand, Desktop Nav & Controls Row */}
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              onSelectTab('home')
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
                  onSelectTab(item.id)
                  if (
                    item.id !== 'home' &&
                    item.id !== 'categories' &&
                    item.id !== 'account' &&
                    item.id !== 'cart' &&
                    item.id !== 'support'
                  ) {
                    onTriggerToast(`${item.label} selected`)
                  }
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
                onClick={() => onChangeLang('hi')}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition md:px-3 md:py-1 md:text-xs ${
                  lang === 'hi' ? 'bg-white text-[#5B21B6] shadow-sm' : 'text-white/95'
                }`}
              >
                हि
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition md:px-3 md:py-1 md:text-xs ${
                  lang === 'en' ? 'bg-white text-[#5B21B6] shadow-sm' : 'text-white/95'
                }`}
              >
                EN
              </button>
            </div>

            {/* Notification Bell Icon (replaces hamburger menu!) */}
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open notifications"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
              >
                <path
                  d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M9.5 17a2.5 2.5 0 0 0 5 0" strokeLinecap="round" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9.5px] font-black text-white ring-2 ring-white/80">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 4 Service Switcher Cards — hidden on Categories, Orders, Cart, Support & Rewards views */}
        {activeTab !== 'categories' && activeTab !== 'account' && activeTab !== 'cart' && activeTab !== 'support' && activeTab !== 'rewards' && (
          <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5 md:mt-4 md:gap-3.5">
            {QUICK_ACTION_STYLES.map((item, idx) => {
              const Icon = item.icon
              const isSelected = activeService === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    onSelectService(item.id, true, {
                      x: rect.left + rect.width / 2,
                      y: rect.top + rect.height / 2,
                    })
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
        )}

        {/* Location & Rewards Row */}
        {activeTab !== 'categories' && activeTab !== 'account' && activeTab !== 'cart' && activeTab !== 'support' && activeTab !== 'rewards' && (
          <div className="mt-3 flex items-center justify-between gap-2 pt-0.5 md:mt-4">
            <button
              type="button"
              onClick={onOpenLocation}
              className="flex min-w-0 cursor-pointer items-center gap-1 text-left text-[11.5px] font-medium text-white/95 transition hover:text-white sm:text-xs md:text-sm"
            >
              <LocationPinIcon className="h-3.5 w-3.5 shrink-0 text-white md:h-4 md:w-4" />
              <span className="truncate">
                {locationLabel} • <span className="font-bold">{location}</span>
              </span>
              <span className="text-sm leading-none text-white/80">›</span>
            </button>

            <button
              type="button"
              onClick={() => (onOpenRewards ? onOpenRewards() : onTriggerToast(`You have ${coinCount} Phone City Reward Coins!`))}
              aria-label="Open Rewards & Coupons"
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white shadow-inner backdrop-blur-sm transition hover:bg-white/30 active:scale-95 md:px-3.5 md:py-1 md:text-sm"
            >
              <CoinIcon className="h-4 w-4 md:h-4.5 md:w-4.5" />
              <span>{coinCount}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
