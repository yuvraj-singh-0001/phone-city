import { useEffect, useState } from 'react'

export function QuoteModal({ item, lang, t, onClose, onGetQuote }) {
  const [modalMode, setModalMode] = useState('sell')

  useEffect(() => {
    if (!item) return
    setModalMode(item.mode === 'buy' ? 'buy' : item.mode === 'repair' ? 'repair' : 'sell')
  }, [item])

  if (!item) return null

  const canSwitchModes = Boolean(item.buyPrice && item.repairPrice && item.marketPrice)

  const sellDisplay = item.topPrice
  const buyDisplay = item.buyPrice || item.topPrice
  const repairDisplay = item.repairPrice || item.topPrice

  const priceText =
    modalMode === 'buy'
      ? `${lang === 'en' ? 'Starts at' : 'शुरुआती कीमत'} ${buyDisplay}`
      : modalMode === 'repair'
        ? `${lang === 'en' ? 'Starts at' : 'शुरुआती चार्ज'} ${repairDisplay}`
        : `${t.estUpto} ${sellDisplay}`

  const noteText =
    modalMode === 'buy'
      ? lang === 'en'
        ? `${item.warranty || '6-Mo Warranty'} • 32-Point Certified`
        : 'वारंटी और 32-पॉइंट जांच शामिल'
      : modalMode === 'repair'
        ? lang === 'en'
          ? `Doorstep in ${item.time || '45 mins'} • 90-Day Parts Warranty`
          : `${item.time || '45 मिनट'} में डोरस्टेप • 90 दिन वारंटी`
        : lang === 'en'
          ? 'Final price depends on device condition'
          : 'अंतिम कीमत डिवाइस की कंडीशन पर निर्भर करेगी'

  const ctaLabel =
    modalMode === 'buy'
      ? lang === 'en'
        ? 'Add to Cart'
        : 'कार्ट में जोड़ें'
      : modalMode === 'repair'
        ? lang === 'en'
          ? 'Book Repair Now'
          : 'अभी रिपेयर बुक करें'
        : t.getExactPrice

  const styleMap = {
    sell: { price: 'text-[#6D28D9]', btn: 'from-[#6D28D9] to-[#7C3AED]', activeTab: 'bg-white text-[#6D28D9] shadow-xs' },
    buy: { price: 'text-[#BE185D]', btn: 'from-[#BE185D] to-[#EC4899]', activeTab: 'bg-white text-[#BE185D] shadow-xs' },
    repair: { price: 'text-[#0E7490]', btn: 'from-[#0E7490] to-[#06B6D4]', activeTab: 'bg-white text-[#0E7490] shadow-xs' },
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

        {/* Compare Sell / Buy / Repair prices in 1 tap for any device! */}
        {canSwitchModes && (
          <div className="mb-3.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'sell', labelEn: 'Sell', labelHi: 'बेचें' },
              { id: 'buy', labelEn: 'Buy', labelHi: 'खरीदें' },
              { id: 'repair', labelEn: 'Repair', labelHi: 'रिपेयर' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModalMode(tab.id)}
                className={`cursor-pointer rounded-lg py-1.5 text-xs font-extrabold transition ${
                  modalMode === tab.id ? styleMap[tab.id].activeTab : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang === 'en' ? tab.labelEn : tab.labelHi}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          <img
            src={item.image}
            alt={item.name}
            className={`h-20 w-20 object-contain mix-blend-multiply ${item.imgClass || ''}`}
          />
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">{item.name}</h3>
            <p className="text-xs text-slate-500">{item.popular}</p>
            <p className={`mt-1 text-base font-extrabold ${styleMap[modalMode].price}`}>
              {priceText}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400">{noteText}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={() => onGetQuote(modalMode)}
            className={`flex-1 cursor-pointer rounded-xl bg-gradient-to-r py-2.5 text-sm font-bold text-white shadow-md active:scale-95 ${styleMap[modalMode].btn}`}
          >
            {modalMode === 'sell' ? '⚡ ' : ''}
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
