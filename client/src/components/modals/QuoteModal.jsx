import { useEffect, useState } from 'react'
import {
  SERVICE_CHARGE,
  getModelAllRepairBreakdown,
} from '../../data/repairCatalogData'

export function QuoteModal({ item, lang, t, onClose, onGetQuote }) {
  const [modalMode, setModalMode] = useState('sell')
  const [selectedPartId, setSelectedPartId] = useState('screen')

  useEffect(() => {
    if (!item) return
    setModalMode(item.mode === 'buy' ? 'buy' : item.mode === 'repair' ? 'repair' : 'sell')
    setSelectedPartId(item.repairPartType || 'screen')
  }, [item])

  if (!item) return null

  const canSwitchModes = Boolean(item.buyPrice && item.repairPrice && item.marketPrice)
  const isPhoneModel = Boolean(item.brandId && item.marketPrice)
  const partBreakdown = isPhoneModel ? getModelAllRepairBreakdown(item) : []
  const activePart =
    partBreakdown.find((p) => p.id === selectedPartId) || partBreakdown[0] || null

  const sellDisplay = item.topPrice
  const buyDisplay = item.buyPrice || item.topPrice

  const activeRepairPartPrice =
    isPhoneModel && activePart
      ? activePart.partPriceText
      : item.partPriceText || null
  const activeRepairCharge = item.serviceCharge || SERVICE_CHARGE
  const activeRepairTotal =
    isPhoneModel && activePart
      ? activePart.totalText
      : item.repairPrice || item.topPrice

  const priceText =
    modalMode === 'buy'
      ? `${lang === 'en' ? 'Starts at' : 'शुरुआती कीमत'} ${buyDisplay}`
      : modalMode === 'repair'
        ? `${lang === 'en' ? 'Total' : 'कुल चार्ज'} ${activeRepairTotal}`
        : `${t.estUpto} ${sellDisplay}`

  const noteText =
    modalMode === 'buy'
      ? lang === 'en'
        ? `${item.warranty || '6-Mo Warranty'} • 32-Point Certified`
        : 'वारंटी और 32-पॉइंट जांच शामिल'
      : modalMode === 'repair'
        ? lang === 'en'
          ? `Doorstep in ${item.time || '45 mins'} • Pay After Repair`
          : `${item.time || '45 मिनट'} में डोरस्टेप • रिपेयर के बाद भुगतान`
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

  const displayImage =
    modalMode === 'repair' && isPhoneModel && activePart ? activePart.icon : item.image

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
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
            src={displayImage}
            alt={item.name}
            className={`h-20 w-20 shrink-0 object-contain mix-blend-multiply ${item.imgClass || ''}`}
          />
          <div className="min-w-0">
            <h3 className="text-lg leading-tight font-extrabold text-slate-900">{item.name}</h3>
            <p className="text-xs text-slate-500">
              {modalMode === 'repair' && isPhoneModel && activePart
                ? `${lang === 'en' ? activePart.labelEn : activePart.labelHi} Replacement`
                : item.popular}
            </p>
            <p className={`mt-1 text-base font-extrabold ${styleMap[modalMode].price}`}>
              {priceText}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400">{noteText}</p>
          </div>
        </div>

        {/* Repair Part + ₹150 Service Charge Itemized Breakdown */}
        {modalMode === 'repair' && activeRepairPartPrice && (
          <div className="mt-3.5 rounded-2xl border border-cyan-100 bg-cyan-50/55 p-3 text-xs">
            <div className="flex items-center justify-between font-medium text-slate-600">
              <span>{lang === 'en' ? 'Market Part Cost' : 'मार्केट पार्ट कीमत'}</span>
              <span className="font-bold text-slate-800">{activeRepairPartPrice}</span>
            </div>
            <div className="mt-1 flex items-center justify-between font-medium text-slate-600">
              <span>{lang === 'en' ? 'Fitting & Visit Charge' : 'फिटिंग और विज़िट चार्ज'}</span>
              <span className="font-bold text-[#0E7490]">+ ₹{activeRepairCharge}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-cyan-200/80 pt-2 text-sm font-extrabold text-slate-900">
              <span>{lang === 'en' ? 'Total Payable' : 'कुल देय राशि'}</span>
              <span className="text-[#0E7490]">{activeRepairTotal}</span>
            </div>
          </div>
        )}

        {/* Interactive 3x3 Part Picker for any specific phone model in Repair mode */}
        {modalMode === 'repair' && isPhoneModel && partBreakdown.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-bold text-slate-500">
              {lang === 'en' ? 'Choose Repair Part:' : 'रिपेयर पार्ट चुनें:'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {partBreakdown.map((part) => {
                const active = activePart?.id === part.id
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSelectedPartId(part.id)}
                    className={`flex cursor-pointer flex-col items-center rounded-xl border px-1.5 py-2 text-center transition active:scale-95 ${
                      active
                        ? 'border-[#06B6D4] bg-cyan-50 ring-1 ring-cyan-200'
                        : 'border-slate-200 bg-white hover:border-cyan-200 hover:bg-slate-50'
                    }`}
                  >
                    <img src={part.icon} alt="" className="h-7 w-7 object-contain" />
                    <span className="mt-1 text-[10px] leading-tight font-bold text-slate-800">
                      {lang === 'en' ? part.labelEn : part.labelHi}
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-extrabold text-[#0E7490]">
                      {part.totalText}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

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
