export function QuoteModal({ item, lang, t, onClose, onGetQuote }) {
  if (!item) return null

  const mode = item.mode === 'buy' ? 'buy' : item.mode === 'repair' ? 'repair' : 'sell'

  const priceText =
    mode === 'buy'
      ? `${lang === 'en' ? 'Starts at' : 'शुरुआती कीमत'} ${item.buyPrice}`
      : mode === 'repair'
        ? `${lang === 'en' ? 'Starts at' : 'शुरुआती चार्ज'} ${item.topPrice}`
        : `${t.estUpto} ${item.topPrice}`

  const noteText =
    mode === 'buy'
      ? lang === 'en'
        ? `${item.warranty || '6-Mo Warranty'} • 32-Point Certified`
        : 'वारंटी और 32-पॉइंट जांच शामिल'
      : mode === 'repair'
        ? lang === 'en'
          ? `Doorstep in ${item.time || '45 mins'} • 90-Day Parts Warranty`
          : `${item.time || '45 मिनट'} में डोरस्टेप • 90 दिन वारंटी`
        : lang === 'en'
          ? 'Final price depends on device condition'
          : 'अंतिम कीमत डिवाइस की कंडीशन पर निर्भर करेगी'

  const ctaLabel =
    mode === 'buy'
      ? lang === 'en'
        ? 'Add to Cart'
        : 'कार्ट में जोड़ें'
      : mode === 'repair'
        ? lang === 'en'
          ? 'Book Repair Now'
          : 'अभी रिपेयर बुक करें'
        : t.getExactPrice

  const styleMap = {
    sell: { price: 'text-[#6D28D9]', btn: 'from-[#6D28D9] to-[#7C3AED]' },
    buy: { price: 'text-[#BE185D]', btn: 'from-[#BE185D] to-[#EC4899]' },
    repair: { price: 'text-[#0E7490]', btn: 'from-[#0E7490] to-[#06B6D4]' },
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />
        <div className="flex items-center gap-4">
          <img
            src={item.image}
            alt={item.name}
            className={`h-20 w-20 object-contain mix-blend-multiply ${item.imgClass || ''}`}
          />
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">{item.name}</h3>
            <p className="text-xs text-slate-500">
              {mode === 'repair' ? (
                item.popular
              ) : (
                <>
                  {t.popularModel}:{' '}
                  <span className="font-semibold text-slate-700">{item.popular}</span>
                </>
              )}
            </p>
            <p className={`mt-1 text-sm font-bold ${styleMap[mode].price}`}>{priceText}</p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400">{noteText}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={onGetQuote}
            className={`flex-1 cursor-pointer rounded-xl bg-gradient-to-r py-2.5 text-sm font-bold text-white shadow-md active:scale-95 ${styleMap[mode].btn}`}
          >
            {mode === 'sell' ? '⚡ ' : ''}
            {ctaLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
          >
            {lang === 'en' ? 'Close' : 'बंद करें'}
          </button>
        </div>
      </div>
    </div>
  )
}
