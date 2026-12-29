import { BRANDS } from '../../data/homeData'
import { CashDealsRibbon } from '../../components/common/PromoGraphics'
import { LiveSearchDropdown } from '../../components/common/LiveSearchDropdown'
import { HeroCarousel } from './HeroCarousel'

export function SellPhoneHome({
  lang,
  t,
  search,
  onSearchChange,
  entered = true,
  headingGlow = false,
  onSelectBrand,
  onSelectItem,
  onSearchSubmit,
  onViewAllCategories,
  onSlideAction,
  onOpenVoice,
  onOpenCamera,
  onTriggerToast,
}) {
  const filteredBrands = BRANDS.filter((brand) =>
    brand.name.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const visibleBrands = filteredBrands.slice(0, 10)
  const cardSettle = entered
    ? 'translate-y-0 opacity-100'
    : 'translate-y-2 opacity-65'

  return (
    <>
      {/* Search Strip (Mobile only — Desktop uses unified top Flipkart-style bar) */}
      <section className="relative z-30 w-full border-b border-purple-100 bg-[#F2ECFD] md:hidden">
        <div className="mx-auto w-full max-w-6xl px-3 py-2.5 sm:px-6 md:py-3.5 lg:px-8">
          <div className="relative">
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
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && search.trim()) {
                  onSearchSubmit?.(search.trim())
                }
              }}
              placeholder={t.searchPlaceholder}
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
              className="cursor-pointer p-0.5 text-[#6D28D9] transition hover:scale-110"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-[22px] md:w-[22px]" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 1 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => (onOpenCamera ? onOpenCamera() : onTriggerToast?.('Phone scan camera ready'))}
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
          <LiveSearchDropdown
            mode="sell"
            query={search}
            lang={lang}
            onSelectItem={(item) => {
              onSelectItem?.(item)
            }}
            onClear={() => onSearchChange('')}
            onViewAll={() => (search.trim() ? onSearchSubmit?.(search.trim()) : onViewAllCategories?.())}
          />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 bg-white pb-20 md:pb-0">
        <div
          className={`transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardSettle}`}
          style={{ transitionDelay: entered ? '40ms' : '0ms' }}
        >
          <HeroCarousel lang={lang} onSlideAction={onSlideAction} />
        </div>

        {/* Select Your Brand to Sell */}
        <section
          data-brand-section
          className="mx-auto w-full max-w-6xl px-3 pt-3.5 pb-2 sm:px-6 md:max-w-none md:px-4 md:pt-8 md:pb-6 lg:px-8 xl:px-12"
        >
          <div className="flex items-center justify-between">
            <h2
              data-brand-heading
              className={`inline-block origin-left text-[17.5px] font-extrabold tracking-tight transition-all duration-350 ease-out sm:text-xl md:text-[26px] ${
                headingGlow
                  ? 'scale-[1.03] text-[#5B21B6] drop-shadow-[0_0_14px_rgba(124,58,237,0.52)]'
                  : 'scale-100 text-slate-900'
              }`}
            >
              {t.selectBrand}
            </h2>
            <button
              type="button"
              onClick={onViewAllCategories}
              className="cursor-pointer text-[12px] font-semibold text-[#6D28D9] transition hover:text-[#5B21B6] sm:text-sm"
            >
              {t.viewAll} <span className="text-sm">›</span>
            </button>
          </div>

          <div
            className={`transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardSettle}`}
            style={{ transitionDelay: entered ? '100ms' : '0ms' }}
          >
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
                  onClick={() => onSelectBrand(brand)}
                  className="group flex cursor-pointer flex-col items-center rounded-xl py-1 transition hover:bg-purple-50/80 active:scale-95 sm:rounded-2xl sm:border sm:border-transparent sm:p-3 sm:hover:border-purple-200 sm:hover:shadow-sm lg:py-4 lg:hover:border-transparent lg:hover:bg-transparent lg:hover:shadow-none"
                >
                  <div className="flex h-[64px] w-[64px] items-center justify-center sm:h-22 sm:w-22 md:h-26 md:w-26 lg:h-36 lg:w-36 xl:h-44 xl:w-44">
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-full w-full object-contain mix-blend-multiply transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 lg:group-hover:translate-y-0 lg:group-hover:scale-100"
                    />
                  </div>
                  <span className="mt-1 text-center text-[11.5px] leading-tight font-semibold text-slate-800 sm:mt-1.5 sm:text-[13px] md:text-[15px] lg:mt-3 lg:text-base xl:text-lg">
                    {brand.name}
                  </span>
                </button>
              ))}
            </div>
          )}
          </div>
        </section>

        {/* Instant Cash Deals Ribbon Banner */}
        <section
          className={`mt-2 w-full bg-gradient-to-b from-white via-[#F5F0FF] to-[#EDE5FF] pt-1 pb-5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] md:mt-4 ${cardSettle}`}
          style={{ transitionDelay: entered ? '150ms' : '0ms' }}
        >
          <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 md:max-w-none md:px-4 lg:px-8 xl:px-12">
            <CashDealsRibbon title={t.cashDealsTitle} subtitle={t.cashDealsSub} />
          </div>
        </section>
      </main>
    </>
  )
}
