function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

const MODE_STYLE = {
  sell: { labelEn: 'Sell', labelHi: 'बेचें', badge: 'bg-purple-100 text-[#5B21B6]', price: 'text-[#5B21B6]' },
  buy: { labelEn: 'Buy', labelHi: 'खरीदें', badge: 'bg-pink-100 text-[#9D174D]', price: 'text-[#9D174D]' },
  repair: { labelEn: 'Repair', labelHi: 'रिपेयर', badge: 'bg-cyan-100 text-[#0E7490]', price: 'text-[#0E7490]' },
  warranty: { labelEn: 'Warranty', labelHi: 'वारंटी', badge: 'bg-emerald-100 text-[#065F46]', price: 'text-[#065F46]' },
}

export function RecentlyViewedStrip({
  items = [],
  lang = 'en',
  onOpenItem,
  onClear,
  className = '',
}) {
  const latestThree = (items || []).slice(0, 3)
  if (latestThree.length === 0) return null

  return (
    <section
      aria-label="Recently viewed items"
      className={`mx-auto w-full max-w-6xl px-3 pt-4 pb-2 sm:px-6 md:max-w-none md:px-4 md:pt-6 lg:px-8 xl:px-12 ${className}`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[15.5px] font-extrabold tracking-tight text-slate-900 sm:text-lg">
            {lang === 'hi' ? 'हाल ही में देखे गए (Top 3)' : 'Continue Viewing'}
          </h3>
          <p className="text-[11px] font-medium text-slate-500">
            {lang === 'hi'
              ? 'आख़िरी 3 देखे गए आइटम — टैप करें और आगे बढ़ें'
              : 'Your latest 3 checked items — older ones auto-clear'}
          </p>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100 active:scale-95"
          >
            {lang === 'hi' ? 'हटाएं' : 'Clear'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {latestThree.map((entry) => {
          const st = MODE_STYLE[entry.mode] || MODE_STYLE.sell
          return (
            <button
              key={`${entry.mode}-${entry.id}`}
              type="button"
              onClick={() => onOpenItem?.(entry)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md active:scale-[0.97] sm:p-2.5"
            >
              <div className="relative flex h-20 w-full items-center justify-center rounded-xl bg-slate-50 p-1.5 sm:h-24">
                <span
                  className={`absolute top-1 left-1 rounded-full px-1.5 py-0.5 text-[8px] font-extrabold sm:text-[9px] ${st.badge}`}
                >
                  {lang === 'hi' ? st.labelHi : st.labelEn}
                </span>
                {entry.image && (
                  <img
                    src={entry.image}
                    alt={entry.name}
                    className="h-full w-full object-contain mix-blend-multiply transition group-hover:scale-105"
                  />
                )}
              </div>
              <p className="mt-1.5 truncate text-[11px] font-extrabold text-slate-900 sm:text-[12.5px]">
                {entry.name}
              </p>
              <div className="mt-0.5 flex items-center justify-between gap-1">
                <span className={`truncate text-[11px] font-black tabular-nums sm:text-[12.5px] ${st.price}`}>
                  {entry.priceValue ? formatINR(entry.priceValue) : entry.priceText || 'View'}
                </span>
                <span className="text-[11px] font-extrabold text-slate-300 transition group-hover:text-slate-600">
                  ›
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
