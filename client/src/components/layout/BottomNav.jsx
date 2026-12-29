import { WhatsAppIcon } from '../common/Icons'

export function BottomNav({ activeTab, activeService = 'sell', onSelectTab, cartCount = 0, t }) {
  const accentText =
    activeService === 'buy'
      ? 'text-[#9D174D]'
      : activeService === 'repair'
        ? 'text-[#0891B2]'
        : activeService === 'warranty'
          ? 'text-[#047857]'
          : 'text-[#6D28D9]'
  const accentBar =
    activeService === 'buy'
      ? 'bg-[#9D174D]'
      : activeService === 'repair'
        ? 'bg-[#0891B2]'
        : activeService === 'warranty'
          ? 'bg-[#047857]'
          : 'bg-[#6D28D9]'
  const accentPill =
    activeService === 'buy'
      ? 'bg-pink-100/80'
      : activeService === 'repair'
        ? 'bg-cyan-100/80'
        : activeService === 'warranty'
          ? 'bg-emerald-100/80'
          : 'bg-purple-100/80'

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex w-full items-center justify-around border-t border-slate-200/90 bg-white/95 px-1 pt-1.5 pb-2 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur md:hidden"
    >
      {/* Home */}
      <button
        type="button"
        onClick={() => onSelectTab('home')}
        className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
      >
        {activeTab === 'home' && (
          <span className={`absolute -top-1.5 h-[3px] w-9 rounded-full ${accentBar}`} />
        )}
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${activeTab === 'home' ? accentText : 'text-slate-500'}`}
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
            activeTab === 'home' ? accentText : 'text-slate-600'
          }`}
        >
          {t.nav.home}
        </span>
      </button>

      {/* Categories */}
      <button
        type="button"
        onClick={() => onSelectTab('categories')}
        className={`relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-2xl py-1 transition ${
          activeTab === 'categories' ? accentPill : ''
        }`}
      >
        {activeTab === 'categories' && (
          <span className={`absolute -top-1.5 h-[3px] w-9 rounded-full ${accentBar}`} />
        )}
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${
            activeTab === 'categories' ? accentText : 'text-slate-500'
          }`}
          fill={activeTab === 'categories' ? 'currentColor' : 'none'}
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
            activeTab === 'categories' ? accentText : 'text-slate-600'
          }`}
        >
          {t.nav.categories}
        </span>
      </button>

      {/* Orders */}
      <button
        type="button"
        onClick={() => onSelectTab('account')}
        className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
      >
        {activeTab === 'account' && (
          <span className={`absolute -top-1.5 h-[3px] w-9 rounded-full ${accentBar}`} />
        )}
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${activeTab === 'account' ? accentText : 'text-slate-500'}`}
          fill={activeTab === 'account' ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="M4.5 7.5 12 3.5l7.5 4v9L12 20.5l-7.5-4v-9Z"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9"
            strokeLinejoin="round"
            className={activeTab === 'account' ? 'stroke-white' : ''}
          />
        </svg>
        <span
          className={`text-[10px] font-semibold ${
            activeTab === 'account' ? accentText : 'text-slate-600'
          }`}
        >
          {t.nav.account}
        </span>
      </button>

      {/* Cart */}
      <button
        type="button"
        onClick={() => onSelectTab('cart')}
        className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
      >
        {activeTab === 'cart' && (
          <span className={`absolute -top-1.5 h-[3px] w-9 rounded-full ${accentBar}`} />
        )}
        <span className="relative">
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${activeTab === 'cart' ? accentText : 'text-slate-500'}`}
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
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[9px] font-extrabold text-white ring-2 ring-white">
              {cartCount}
            </span>
          )}
        </span>
        <span
          className={`text-[10px] font-semibold ${
            activeTab === 'cart' ? accentText : 'text-slate-600'
          }`}
        >
          {t.nav.cart}
        </span>
      </button>

      {/* Support */}
      <button
        type="button"
        onClick={() => onSelectTab('support')}
        className="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 pt-1"
      >
        {activeTab === 'support' && (
          <span className="absolute -top-1.5 h-[3px] w-9 rounded-full bg-emerald-500" />
        )}
        <WhatsAppIcon className="h-[21px] w-[21px]" />
        <span
          className={`text-[10px] font-semibold ${
            activeTab === 'support' ? 'text-emerald-600' : 'text-slate-600'
          }`}
        >
          {t.nav.support}
        </span>
      </button>
    </nav>
  )
}
