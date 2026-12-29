import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { OrderHelpChat } from '../../components/modals/OrderHelpChat'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

function formatDate(iso) {
  if (!iso) return 'Just now'
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return 'Recent'
  }
}

function formatDateTime(iso) {
  if (!iso) return 'Just now'
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return 'Recent'
  }
}

function getOrderStatus(order) {
  if (order.status === 'cancelled') return 'cancelled'
  if (order.status === 'completed') return 'completed'
  return 'scheduled'
}

const STATUS_META = {
  scheduled: {
    labelEn: 'Pickup Assigned',
    labelHi: 'पिकअप असाइन हुआ',
    pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    strip: 'bg-purple-50/80 text-[#4C1D95] border-purple-100',
  },
  completed: {
    labelEn: 'Completed',
    labelHi: 'पूरा हुआ',
    pill: 'bg-blue-50 text-blue-700 ring-blue-200',
    dot: 'bg-blue-500',
    strip: 'bg-blue-50/70 text-blue-800 border-blue-100',
  },
  cancelled: {
    labelEn: 'Cancelled',
    labelHi: 'कैंसल हुआ',
    pill: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    strip: 'bg-rose-50/70 text-rose-700 border-rose-100',
  },
}

const FILTER_TABS = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'scheduled', labelEn: 'Active', labelHi: 'एक्टिव' },
  { id: 'completed', labelEn: 'Completed', labelHi: 'पूरे हुए' },
  { id: 'cancelled', labelEn: 'Cancelled', labelHi: 'कैंसल' },
]

const SERVICE_FILTER_TABS = [
  {
    id: 'all',
    icon: '📦',
    labelEn: 'All',
    labelHi: 'सभी',
    activeCls: 'border-slate-900 bg-slate-900 text-white shadow-md',
    idleCls: 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100',
    badgeIdle: 'bg-white text-slate-600 ring-1 ring-slate-200',
  },
  {
    id: 'buy',
    icon: '🛍️',
    labelEn: 'Buy',
    labelHi: 'खरीदे',
    activeCls: 'border-[#BE185D] bg-gradient-to-br from-[#9D174D] to-[#DB2777] text-white shadow-md shadow-pink-200/70',
    idleCls: 'border-pink-200/90 bg-pink-50/60 text-[#9D174D] hover:bg-pink-50',
    badgeIdle: 'bg-white text-[#9D174D] ring-1 ring-pink-200',
  },
  {
    id: 'sell',
    icon: '💰',
    labelEn: 'Sell',
    labelHi: 'बेचे',
    activeCls: 'border-[#6D28D9] bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-white shadow-md shadow-purple-200/70',
    idleCls: 'border-purple-200/90 bg-purple-50/60 text-[#5B21B6] hover:bg-purple-50',
    badgeIdle: 'bg-white text-[#5B21B6] ring-1 ring-purple-200',
  },
  {
    id: 'repair',
    icon: '🔧',
    labelEn: 'Repair',
    labelHi: 'रिपेयर',
    activeCls: 'border-[#0891B2] bg-gradient-to-br from-[#0E7490] to-[#06B6D4] text-white shadow-md shadow-cyan-200/70',
    idleCls: 'border-cyan-200/90 bg-cyan-50/60 text-[#0E7490] hover:bg-cyan-50',
    badgeIdle: 'bg-white text-[#0E7490] ring-1 ring-cyan-200',
  },
  {
    id: 'warranty',
    icon: '🛡️',
    labelEn: 'Warranty',
    labelHi: 'वारंटी',
    activeCls: 'border-[#047857] bg-gradient-to-br from-[#064E3B] to-[#0D9488] text-white shadow-md shadow-emerald-200/70',
    idleCls: 'border-emerald-200/90 bg-emerald-50/60 text-[#065F46] hover:bg-emerald-50',
    badgeIdle: 'bg-white text-[#065F46] ring-1 ring-emerald-200',
  },
]

function getOrderType(order) {
  if (order?.orderType === 'buy') return 'buy'
  if (order?.orderType === 'repair') return 'repair'
  if (order?.orderType === 'warranty') return 'warranty'
  return 'sell'
}

const RESCHEDULE_SLOTS = [
  { id: 'today-eve', label: 'Today, 4 PM – 7 PM', badge: 'Express Pickup' },
  { id: 'tom-morn', label: 'Tomorrow, 10 AM – 1 PM', badge: 'Scheduled' },
  { id: 'tom-eve', label: 'Tomorrow, 4 PM – 7 PM', badge: 'Scheduled' },
  { id: 'day2', label: 'In 2 Days, 11 AM – 3 PM', badge: 'Scheduled' },
]

function OrderDetailSheet({ order, lang, inline = false, onClose, onUpdateOrder, onOpenHelp, onTriggerToast, onSellAgain }) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [showReschedule, setShowReschedule] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!order) return null

  const statusKey = getOrderStatus(order)
  const meta = STATUS_META[statusKey]
  const isBuy = order.orderType === 'buy'
  const isRepair = order.orderType === 'repair'
  const isWarranty = order.orderType === 'warranty'
  const isCancelled = statusKey === 'cancelled'
  const isCompleted = statusKey === 'completed'
  const statusLabel =
    statusKey === 'scheduled'
      ? isBuy
        ? lang === 'hi' ? 'डिलीवरी शेड्यूल्ड' : 'Delivery Scheduled'
        : isRepair
          ? lang === 'hi' ? 'टेक्नीशियन असाइन' : 'Technician Assigned'
          : isWarranty
            ? lang === 'hi' ? 'एक्टिव वारंटी' : 'Active Plan'
            : lang === 'hi' ? 'पिकअप असाइन हुआ' : 'Pickup Assigned'
      : lang === 'hi'
        ? meta.labelHi
        : meta.labelEn

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(order.refId)
      onTriggerToast?.(`Copied ${order.refId}`)
    } catch {
      onTriggerToast?.(`Order ID: ${order.refId}`)
    }
  }

  const handleReschedule = (slot) => {
    onUpdateOrder?.(order.refId, {
      pickupDateText: slot.label,
      pickupBadge: slot.badge,
      rescheduledAt: new Date().toISOString(),
    })
    setShowReschedule(false)
    onTriggerToast?.(`${isBuy ? 'Delivery' : 'Pickup'} rescheduled: ${slot.label}`)
  }

  const handleConfirmCancel = () => {
    onUpdateOrder?.(order.refId, {
      status: 'cancelled',
      cancelledAt: new Date().toISOString(),
    })
    setConfirmCancel(false)
    onTriggerToast?.(`Order ${order.refId} cancelled`)
  }

  const timelineSteps = isCancelled
    ? [
        {
          title: isBuy ? 'Order Placed' : 'Price Locked & Order Placed',
          sub: formatDateTime(order.createdAt),
          state: 'done',
        },
        {
          title: 'Order Cancelled',
          sub: formatDateTime(order.cancelledAt) || 'Cancelled by you',
          state: 'cancelled',
        },
      ]
    : isBuy
      ? [
          {
            title: 'Order Placed & Confirmed',
            sub: formatDateTime(order.createdAt),
            state: 'done',
          },
          {
            title: '32-Point Quality Checked & Packed',
            sub: 'Charger, cable & warranty card included',
            state: 'done',
          },
          {
            title: 'Delivery Executive Assigned',
            sub: order.pickupDateText || 'Est. 2–3 Days',
            state: isCompleted ? 'done' : 'current',
          },
          {
            title: 'Out for Delivery (Open-Box Check)',
            sub: 'Inspect device before sharing OTP',
            state: isCompleted ? 'done' : 'pending',
          },
          {
            title: `Delivered (${(order.payoutMethod || 'UPI').toUpperCase()})`,
            sub:
              (order.payoutMethod || '').toLowerCase() === 'cod'
                ? `${formatINR(order.finalPrice)} pay at delivery`
                : `${formatINR(order.finalPrice)} paid securely`,
            state: isCompleted ? 'done' : 'pending',
          },
        ]
      : [
          {
            title: 'Price Locked & Request Sent',
            sub: formatDateTime(order.createdAt),
            state: 'done',
          },
          {
            title: 'Phone City Verification',
            sub: 'Order verified • Zero hidden fees',
            state: 'done',
          },
          {
            title: 'Pickup Executive Assigned',
            sub: order.pickupDateText || 'Date assigned based on your area',
            state: isCompleted ? 'done' : 'current',
          },
          {
            title: 'Doorstep Check & Device Pickup',
            sub: 'Quick 5-min condition check at your location',
            state: isCompleted ? 'done' : 'pending',
          },
          {
            title: `Instant Payment (${(order.payoutMethod || 'UPI').toUpperCase()})`,
            sub: `${formatINR(order.finalPrice)} paid before handover`,
            state: isCompleted ? 'done' : 'pending',
          },
        ]

  const addressLine = [
    order.customer?.area,
    order.customer?.district,
    order.customer?.state,
  ]
    .filter(Boolean)
    .join(', ')

  const cardBody = (
      <div
        role={inline ? 'region' : 'dialog'}
        aria-modal={inline ? undefined : 'true'}
        aria-label="Order Details"
        onClick={inline ? undefined : (e) => e.stopPropagation()}
        className={
          inline
            ? 'mx-auto flex w-full max-w-[1280px] flex-col px-6 py-6 xl:px-10'
            : 'flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-2xl md:max-w-lg md:rounded-3xl'
        }
      >
        {/* Top Bar (Full-Page Header on Desktop Inline Mode | Sticky Sheet Header on Mobile) */}
        <div
          className={
            inline
              ? 'mb-5 flex shrink-0 items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-6 py-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]'
              : 'flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3.5'
          }
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to orders"
              className={
                inline
                  ? 'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[12.5px] font-extrabold text-slate-800 transition hover:bg-slate-100 active:scale-95'
                  : 'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 active:scale-95'
              }
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {inline && <span>{lang === 'hi' ? 'ऑर्डर्स' : 'Orders'}</span>}
            </button>
            <div className="min-w-0">
              <h3 className={inline ? 'text-[20px] font-black tracking-tight text-slate-900' : 'text-[15px] font-extrabold text-slate-900'}>
                {lang === 'hi' ? 'ऑर्डर डिटेल्स और ट्रैकिंग' : 'Order Details & Tracking'}
              </h3>
              <p className={inline ? 'truncate text-[12.5px] font-semibold text-slate-500' : 'truncate text-[11px] font-semibold text-slate-500'}>
                Order ID: {order.refId}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={copyRef}
              className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95 lg:px-4 lg:py-1.5 lg:text-xs"
            >
              Copy ID
            </button>
            <button
              type="button"
              onClick={() => onOpenHelp?.(order)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700 transition hover:bg-emerald-100 active:scale-95 lg:px-4 lg:py-1.5 lg:text-xs"
            >
              <span>💬</span>
              <span>{lang === 'hi' ? 'हेल्प' : 'Help'}</span>
            </button>
          </div>
        </div>

        {/* Body — Full-Width 2-Column Page on Desktop Inline Mode */}
        <div className={inline ? 'flex-1 pb-4' : 'flex-1 overflow-y-auto p-3.5 pb-6'}>
          <div className="space-y-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
          {/* Left Column on Desktop: Device + Address + Payment + Help */}
          <div className="space-y-3 lg:col-span-5 lg:space-y-4">
          {/* Device Summary Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-50 p-1.5 lg:h-20 lg:w-20">
                <img
                  src={order.image}
                  alt={order.itemName}
                  className={`h-full w-full object-contain mix-blend-multiply ${isCancelled ? 'grayscale opacity-70' : ''}`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ring-1 ${meta.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    {statusLabel}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      order.orderType === 'buy'
                        ? 'bg-pink-100 text-[#9D174D]'
                        : order.orderType === 'repair'
                          ? 'bg-cyan-100 text-[#0E7490]'
                          : order.orderType === 'warranty'
                            ? 'bg-emerald-100 text-[#065F46]'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {order.orderType === 'buy'
                      ? 'Buy Order'
                      : order.orderType === 'repair'
                        ? 'Repair Booking'
                        : order.orderType === 'warranty'
                          ? 'Warranty Plan'
                          : 'Sell Order'}
                  </span>
                </div>
                <h4 className="mt-1.5 text-[15px] font-extrabold leading-snug text-slate-900">
                  {order.itemName}
                </h4>
                <p className="text-xs font-medium text-slate-500">
                  Variant: {order.variantLabel || 'Standard'} • Placed {formatDate(order.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
              <span className="text-xs font-semibold text-slate-500">
                {isBuy
                  ? isCancelled ? 'Order Amount' : 'Total Order Amount'
                  : isCancelled ? 'Quoted Payout' : 'Locked Payout Amount'}
              </span>
              <span
                className={`text-lg font-black ${
                  isCancelled ? 'text-slate-400 line-through' : 'text-emerald-700'
                }`}
              >
                {formatINR(order.finalPrice)}
              </span>
            </div>
          </div>

          </div>
          {/* Right Column on Desktop: Prominent Vertical Tracking Timeline (spans beside left stack, zero gaps!) */}
          <div className="space-y-3 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-3 lg:space-y-4">
          {/* Vertical Tracking Timeline */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:p-5">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase lg:text-[13px]">
                {lang === 'hi' ? 'लाइव ऑर्डर ट्रैकिंग' : 'Live Order Tracking'}
              </h5>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ring-1 ${meta.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {statusLabel}
              </span>
            </div>
            <div className="mt-3.5 space-y-0 lg:mt-4">
              {timelineSteps.map((st, idx) => {
                const isLast = idx === timelineSteps.length - 1
                const dotColor =
                  st.state === 'done'
                    ? 'bg-emerald-500 ring-emerald-100'
                    : st.state === 'current'
                      ? 'bg-[#6D28D9] ring-purple-100'
                      : st.state === 'cancelled'
                        ? 'bg-rose-500 ring-rose-100'
                        : 'bg-slate-200 ring-slate-100'
                const lineColor =
                  st.state === 'done' ? 'bg-emerald-400' : 'bg-slate-200'

                return (
                  <div key={st.title} className="relative flex gap-3 pb-4 last:pb-0 lg:gap-4 lg:pb-5">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-4 left-[7px] h-full w-[2px] ${lineColor}`}
                      />
                    )}
                    <span
                      className={`relative z-10 mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ring-4 ${dotColor}`}
                    >
                      {st.state === 'done' && (
                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {st.state === 'current' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                      {st.state === 'cancelled' && (
                        <span className="text-[9px] leading-none font-black text-white">✕</span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[13px] font-bold leading-tight lg:text-[14px] ${
                          st.state === 'pending'
                            ? 'text-slate-400'
                            : st.state === 'cancelled'
                              ? 'text-rose-700'
                              : 'text-slate-900'
                        }`}
                      >
                        {st.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] font-medium text-slate-500 lg:text-[12.5px]">
                        {st.sub}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          </div>

          <div className="space-y-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:row-span-2 lg:space-y-4">
          {/* Delivery / Pickup Address & Customer Details */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <h5 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
              {isBuy ? 'Delivery & Customer Details' : 'Pickup & Customer Details'}
            </h5>
            <div className="mt-2.5 space-y-2 text-[12.5px] text-slate-700">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 text-sm">👤</span>
                <div className="min-w-0">
                  <p className="font-extrabold text-slate-900">{order.customer?.name || 'Customer'}</p>
                  <p className="text-xs text-slate-500">
                    {order.customer?.mobile && (
                      <a href={`tel:${order.customer.mobile}`} className="font-semibold text-[#6D28D9]">
                        +91 {order.customer.mobile}
                      </a>
                    )}
                    {order.customer?.altMobile ? ` • Alt: ${order.customer.altMobile}` : ''}
                  </p>
                  {order.customer?.email && (
                    <p className="truncate text-[11.5px] text-slate-500">{order.customer.email}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-2">
                <span className="mt-0.5 text-sm">📍</span>
                <p className="leading-relaxed font-medium text-slate-700">
                  {addressLine || 'Address not provided'}
                  {order.customer?.pincode ? ` — ${order.customer.pincode}` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Payment & Verification Info */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <h5 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
              Payment & Verification
            </h5>
            <div className="mt-2.5 divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between py-2">
                <span className="font-medium text-slate-500">
                  {isBuy ? 'Payment Method' : 'Payout Method'}
                </span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-extrabold text-emerald-700">
                  {(order.payoutMethod || 'UPI').toUpperCase()}
                </span>
              </div>
              {order.imei && (
                <div className="flex items-center justify-between py-2">
                  <span className="font-medium text-slate-500">IMEI Number</span>
                  <span className="font-mono font-bold text-slate-800">{order.imei}</span>
                </div>
              )}
              <div className="flex items-center justify-between py-2">
                <span className="font-medium text-slate-500">Photos Uploaded</span>
                <span className="font-bold text-slate-800">
                  {order.photoCount > 0 ? `${order.photoCount} photo(s) attached` : 'None (check on visit)'}
                </span>
              </div>
              {order.customer?.upiId && (
                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-medium text-slate-500">Saved UPI ID</span>
                  <span className="truncate font-bold text-emerald-700">{order.customer.upiId}</span>
                </div>
              )}
              {order.customer?.qrUrl && (
                <div className="flex items-center justify-between py-2">
                  <span className="font-medium text-slate-500">Payment QR Code</span>
                  <img
                    src={order.customer.qrUrl}
                    alt="Saved payment QR"
                    className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Reschedule Picker */}
          {!isCancelled && !isCompleted && showReschedule && (
            <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#4C1D95]">
                  {isBuy ? 'Choose New Delivery Slot' : 'Choose New Pickup Slot'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowReschedule(false)}
                  className="cursor-pointer text-xs font-bold text-slate-500"
                >
                  Close
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {RESCHEDULE_SLOTS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleReschedule(slot)}
                    className={`cursor-pointer rounded-xl border bg-white px-3 py-2 text-left text-xs font-bold transition active:scale-[0.98] ${
                      order.pickupDateText === slot.label
                        ? 'border-[#6D28D9] text-[#5B21B6] ring-1 ring-purple-300'
                        : 'border-slate-200 text-slate-700 hover:border-purple-300'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cancel Confirmation */}
          {!isCancelled && !isCompleted && confirmCancel && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5">
              <p className="text-xs font-extrabold text-rose-800">
                Cancel order {order.refId}?
              </p>
              <p className="mt-0.5 text-[11.5px] text-rose-700">
                {isBuy
                  ? `Cancel this order of ${formatINR(order.finalPrice)} with zero fee.`
                  : `Your locked price ${formatINR(order.finalPrice)} will be released.`}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  className="flex-1 cursor-pointer rounded-xl bg-rose-600 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 active:scale-95"
                >
                  Yes, Cancel Order
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95"
                >
                  Keep Order
                </button>
              </div>
            </div>
          )}

          {/* Help Card */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs shadow-xs">
            <div>
              <p className="font-bold text-slate-800">Need help with this order?</p>
              <p className="text-[11px] text-slate-500">Phone City Support • 9 AM – 9 PM</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenHelp?.(order)}
              className="cursor-pointer rounded-full bg-emerald-50 px-3.5 py-1.5 font-extrabold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 active:scale-95"
            >
              Chat Help
            </button>
          </div>
          </div>
          </div>
        </div>

        {/* Action Bar (Rounded Card Footer on Desktop Page | Sticky Sheet Footer on Mobile) */}
        <div
          className={
            inline
              ? 'mt-2 flex shrink-0 items-center justify-end gap-3 rounded-2xl border border-slate-200/90 bg-white px-6 py-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]'
              : 'flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-4 py-3'
          }
        >
          {isCancelled ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                onSellAgain?.()
              }}
              className={`w-full cursor-pointer rounded-xl py-2.5 text-sm font-extrabold text-white shadow-md transition active:scale-[0.98] lg:w-auto lg:px-8 ${
                isBuy
                  ? 'bg-gradient-to-r from-[#9D174D] to-[#DB2777]'
                  : 'bg-gradient-to-r from-[#5E22B8] to-[#7C3AED]'
              }`}
            >
              {isBuy ? 'Order Another Device' : 'Sell Another Device'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setConfirmCancel(false)
                  setShowReschedule((v) => !v)
                }}
                className="flex-1 cursor-pointer rounded-xl border border-purple-200 bg-purple-50 py-2.5 text-xs font-extrabold text-[#5B21B6] transition hover:bg-purple-100 active:scale-95 lg:flex-none lg:px-6 lg:text-[13px]"
              >
                {isBuy ? 'Reschedule Delivery' : 'Reschedule Pickup'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowReschedule(false)
                  setConfirmCancel((v) => !v)
                }}
                className="cursor-pointer rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-extrabold text-rose-600 transition hover:bg-rose-50 active:scale-95 lg:px-6 lg:text-[13px]"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
  )

  if (inline) return cardBody

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex h-[100dvh] items-end justify-center bg-slate-950/55 backdrop-blur-[2px] md:items-center md:p-4"
      onClick={onClose}
    >
      {cardBody}
    </div>,
    document.body,
  )
}

export function OrdersPage({
  orders = [],
  lang = 'en',
  activeService = 'sell',
  onBackHome,
  onBrowseSell,
  onUpdateOrder,
  onTriggerToast,
}) {
  const isBuyMode = activeService === 'buy'
  const isRepairMode = activeService === 'repair'
  const serviceBtnCls = isBuyMode
    ? 'bg-[#BE185D] hover:bg-[#9D174D]'
    : isRepairMode
      ? 'bg-[#0891B2] hover:bg-[#0E7490]'
      : 'bg-[#6D28D9] hover:bg-[#5B21B6]'
  const serviceBtnLabel = isBuyMode
    ? lang === 'hi' ? '+ खरीदें' : '+ Buy'
    : isRepairMode
      ? lang === 'hi' ? '+ रिपेयर' : '+ Repair'
      : lang === 'hi' ? '+ बेचें' : '+ Sell'
  const [entered, setEntered] = useState(false)
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedRef, setSelectedRef] = useState(null)
  const [helpOrder, setHelpOrder] = useState(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => setIsDesktop(e.matches)
    setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Keep mobile hardware Back button cleanly synced: Help Chat -> Order Details -> Orders list
  useEffect(() => {
    const onPop = () => {
      setHelpOrder((prev) => {
        if (prev) return null
        setSelectedRef(null)
        return null
      })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openDetails = (refId) => {
    setSelectedRef(refId)
    if (window.innerWidth >= 1024) window.scrollTo({ top: 0, behavior: 'instant' })
    const cur = window.history.state?.pc || { tab: 'account' }
    window.history.pushState({ pc: { ...cur, tab: 'account', orderDetail: refId } }, '')
  }

  const openHelp = (ord) => {
    if (window.innerWidth < 1024) setSelectedRef(null)
    setHelpOrder(ord)
    const cur = window.history.state?.pc || { tab: 'account' }
    window.history.pushState({ pc: { ...cur, tab: 'account', orderHelp: ord.refId } }, '')
  }

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  const selectedOrder = useMemo(
    () => orders.find((o) => o.refId === selectedRef) || null,
    [orders, selectedRef],
  )

  const typeCounts = useMemo(() => {
    const map = { all: orders.length, buy: 0, sell: 0, repair: 0, warranty: 0 }
    orders.forEach((o) => {
      map[getOrderType(o)] += 1
    })
    return map
  }, [orders])

  const typeScopedOrders = useMemo(() => {
    if (typeFilter === 'all') return orders
    return orders.filter((o) => getOrderType(o) === typeFilter)
  }, [orders, typeFilter])

  const counts = useMemo(() => {
    const map = { all: typeScopedOrders.length, scheduled: 0, completed: 0, cancelled: 0 }
    typeScopedOrders.forEach((o) => {
      map[getOrderStatus(o)] += 1
    })
    return map
  }, [typeScopedOrders])

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return typeScopedOrders.filter((order) => {
      if (statusFilter !== 'all' && getOrderStatus(order) !== statusFilter) return false
      if (!q) return true
      const hay = [
        order.refId,
        order.itemName,
        order.variantLabel,
        order.customer?.district,
        order.customer?.area,
        order.customer?.state,
        order.customer?.pincode,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [typeScopedOrders, query, statusFilter])

  if (isDesktop && selectedOrder) {
    return (
      <div className="flex min-h-[calc(100vh-148px)] w-full flex-1 flex-col bg-[#F6F8FC] pb-12">
        <OrderDetailSheet
          order={selectedOrder}
          lang={lang}
          inline
          onClose={() => setSelectedRef(null)}
          onUpdateOrder={onUpdateOrder}
          onOpenHelp={(ord) => openHelp(ord)}
          onTriggerToast={onTriggerToast}
          onSellAgain={onBrowseSell || onBackHome}
        />

        <OrderHelpChat
          order={helpOrder}
          lang={lang}
          onClose={() => setHelpOrder(null)}
          onTriggerToast={onTriggerToast}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-1 flex-col bg-slate-100/80 pb-24 md:min-h-0 md:pb-12 lg:bg-[#F6F8FC]">
      {/* Dedicated Sticky White Orders Top Bar (Mobile/Tablet Only — hidden on desktop to avoid stacked navbars!) */}
      <div className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to home"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-[18px] font-extrabold tracking-tight text-slate-900 md:text-xl">
                {lang === 'hi' ? 'मेरे ऑर्डर' : 'My Orders'}
              </h2>
              {orders.length > 0 && (
                <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 px-1.5 text-[11px] font-extrabold text-[#5B21B6]">
                  {orders.length}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setShowSearch((s) => !s)
                  if (showSearch) setQuery('')
                }}
                aria-label="Search orders"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition active:scale-95 ${
                  showSearch
                    ? 'bg-purple-100 text-[#5B21B6]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={onBrowseSell || onBackHome}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition active:scale-95 ${serviceBtnCls}`}
            >
              {serviceBtnLabel}
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {showSearch && orders.length > 0 && (
          <div className="mx-auto w-full max-w-4xl px-3 pb-3 sm:px-6">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-purple-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-purple-100">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'ऑर्डर ID, फ़ोन या शहर खोजें...'
                    : 'Search by Order ID, phone model, city...'
                }
                className="w-full bg-transparent text-[13px] font-medium text-slate-800 outline-none placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Service Type Folder Strip (Balanced 5-Column Grid: All | Buy | Sell | Repair | Warranty) */}
        {orders.length > 0 && (
          <div className="mx-auto grid w-full max-w-4xl grid-cols-5 gap-1.5 px-3 pb-2.5 sm:gap-2 sm:px-6">
            {SERVICE_FILTER_TABS.map((tab) => {
              const active = typeFilter === tab.id
              const count = typeCounts[tab.id]
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tab.id)
                    setStatusFilter('all')
                  }}
                  className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-1 py-2 text-center transition-all duration-200 active:scale-95 sm:flex-row sm:gap-2 sm:py-2.5 ${
                    active ? `${tab.activeCls} -translate-y-0.5` : tab.idleCls
                  }`}
                >
                  <span className="text-[15px] leading-none sm:text-base">{tab.icon}</span>
                  <span className="mt-1 text-[11px] leading-none font-extrabold sm:mt-0 sm:text-[12.5px]">
                    {lang === 'hi' ? tab.labelHi : tab.labelEn}
                  </span>
                  <span
                    className={`absolute -top-1.5 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[9.5px] font-black tabular-nums sm:static sm:ml-0.5 ${
                      active ? 'bg-white/25 text-white ring-1 ring-white/40' : tab.badgeIdle
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Status Filter Pills Strip */}
        {orders.length > 0 && (
          <div className="mx-auto flex w-full max-w-4xl items-center gap-2 overflow-x-auto border-t border-slate-100 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.id
              const count = counts[tab.id]
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition active:scale-95 ${
                    active
                      ? 'border-[#5B21B6] bg-[#5B21B6] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span>{lang === 'hi' ? tab.labelHi : tab.labelEn}</span>
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-extrabold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Single Modern Desktop Orders Navbar (All Controls in ONE Clean Horizontal Bar!) */}
      <div className="hidden border-b border-slate-200/80 bg-white/95 backdrop-blur lg:sticky lg:top-0 lg:z-20 lg:block">
        <div className="mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-3 px-6 py-3 xl:flex-nowrap xl:px-10">
          {/* Left: Title + Total Count */}
          <div className="flex shrink-0 items-center gap-2.5">
            <h2 className="text-[20px] font-black tracking-tight text-slate-900">
              {lang === 'hi' ? 'मेरे ऑर्डर' : 'My Orders'}
            </h2>
            {orders.length > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-purple-100 px-2 text-xs font-extrabold text-[#5B21B6]">
                {orders.length}
              </span>
            )}
          </div>

          {/* Center: Single-Line Category Pills (All | Buy | Sell | Repair | Warranty) */}
          {orders.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {SERVICE_FILTER_TABS.map((tab) => {
                const active = typeFilter === tab.id
                const count = typeCounts[tab.id]
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setTypeFilter(tab.id)
                      setStatusFilter('all')
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-extrabold transition active:scale-95 ${
                      active ? tab.activeCls : 'border-slate-200/90 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-[13px] leading-none">{tab.icon}</span>
                    <span>{lang === 'hi' ? tab.labelHi : tab.labelEn}</span>
                    <span
                      className={`inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-black tabular-nums ${
                        active ? 'bg-white/25 text-white ring-1 ring-white/40' : 'bg-white text-slate-500 ring-1 ring-slate-200/80'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Right: Status Filter Select + Compact Search + +Sell CTA */}
          <div className="flex shrink-0 items-center gap-2">
            {orders.length > 0 && (
              <>
                <select
                  aria-label="Filter by order status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[12.5px] font-bold text-slate-700 outline-none transition hover:border-purple-300 focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100"
                >
                  {FILTER_TABS.map((tab) => (
                    <option key={tab.id} value={tab.id}>
                      {lang === 'hi' ? tab.labelHi : tab.labelEn} ({counts[tab.id]})
                    </option>
                  ))}
                </select>

                <div className="flex w-44 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 transition focus-within:w-56 focus-within:border-purple-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-purple-100 xl:w-52">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                  </svg>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={lang === 'hi' ? 'खोजें...' : 'Search orders...'}
                    className="w-full bg-transparent text-[12.5px] font-medium text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="cursor-pointer text-[11px] font-bold text-slate-400 hover:text-slate-700"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={onBrowseSell || onBackHome}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold text-white shadow-sm transition active:scale-95 ${serviceBtnCls}`}
            >
              {serviceBtnLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Main Orders Content (Clean Full-Width Responsive Order List on Desktop!) */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-3 pt-3.5 sm:px-6 lg:max-w-[1380px] lg:px-6 lg:pt-6 xl:px-10">
        {orders.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-xs">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-4xl shadow-inner">
              📦
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              {lang === 'hi' ? 'अभी कोई ऑर्डर नहीं है' : 'No orders yet'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-xs text-[13px] font-medium leading-relaxed text-slate-500">
              {isBuyMode
                ? lang === 'hi'
                  ? '6 महीने वारंटी वाले सर्टिफाइड फ़ोन, लैपटॉप या ईयरबड्स खरीदें।'
                  : 'Browse certified phones, laptops & earbuds with 6-month warranty and fast delivery.'
                : isRepairMode
                  ? lang === 'hi'
                    ? 'डोरस्टेप स्क्रीन, बैटरी या चार्जिंग रिपेयर बुक करें।'
                    : 'Book doorstep screen, battery, or charging repair with transparent pricing.'
                  : lang === 'hi'
                    ? 'अपना पुराना फ़ोन, लैपटॉप या ईयरबड्स चुनकर कीमत लॉक करें और फ्री पिकअप बुक करें।'
                    : 'Pick a phone, laptop, or earbuds to lock your best price and schedule a free doorstep pickup.'}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onBrowseSell || onBackHome}
                className={`cursor-pointer rounded-xl px-6 py-3 text-sm font-extrabold text-white shadow-md transition active:scale-95 ${serviceBtnCls}`}
              >
                {isBuyMode
                  ? lang === 'hi' ? 'फ़ोन खरीदें' : 'Browse Phones'
                  : isRepairMode
                    ? lang === 'hi' ? 'रिपेयर बुक करें' : 'Book Repair'
                    : lang === 'hi' ? 'अभी बेचना शुरू करें' : 'Start Selling Now'}
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
              >
                {lang === 'hi' ? 'होम पर जाएं' : 'Go to Home'}
              </button>
            </div>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            {filteredOrders.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                <p className="text-sm font-extrabold text-slate-800">No matching orders found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try another search term or switch filter tab.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setTypeFilter('all')
                    setStatusFilter('all')
                  }}
                  className="mt-3.5 cursor-pointer rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition active:scale-95"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3 lg:space-y-3.5">
                {filteredOrders.map((order, idx) => {
                  const statusKey = getOrderStatus(order)
                  const meta = STATUS_META[statusKey]
                  const isCancelled = statusKey === 'cancelled'
                  const oType = getOrderType(order)
                  const typePillCls =
                    oType === 'buy'
                      ? 'bg-pink-50 text-[#9D174D]'
                      : oType === 'repair'
                        ? 'bg-cyan-50 text-[#0E7490]'
                        : oType === 'warranty'
                          ? 'bg-emerald-50 text-[#065F46]'
                          : 'bg-purple-50 text-[#5B21B6]'
                  const typeLabel =
                    oType === 'buy'
                      ? 'Buy'
                      : oType === 'repair'
                        ? 'Repair'
                        : oType === 'warranty'
                          ? 'Warranty'
                          : 'Sell'
                  const shortStatus =
                    statusKey === 'cancelled'
                      ? lang === 'hi' ? 'कैंसल' : 'Cancelled'
                      : statusKey === 'completed'
                        ? lang === 'hi' ? 'पूरा' : 'Done'
                        : lang === 'hi' ? 'एक्टिव' : 'Active'

                  return (
                    <article
                      key={order.refId}
                      style={{ transitionDelay: `${Math.min(idx * 40, 180)}ms` }}
                      onClick={() => openDetails(order.refId)}
                      className={`group flex min-h-[104px] cursor-pointer items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition-all duration-250 hover:border-purple-200 hover:shadow-md active:scale-[0.99] lg:min-h-[96px] lg:gap-6 lg:px-6 lg:py-4 ${
                        entered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                      }`}
                    >
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-100 lg:h-[76px] lg:w-[76px]">
                        <img
                          src={order.image}
                          alt={order.itemName}
                          className={`h-full w-full object-contain mix-blend-multiply transition group-hover:scale-105 ${
                            isCancelled ? 'opacity-55 grayscale' : ''
                          }`}
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-2 lg:space-y-1.5">
                        <h3 className="truncate text-[15px] font-extrabold text-slate-900 sm:text-[16px] lg:text-[17px]">
                          {order.itemName}
                        </h3>
                        <p className="hidden truncate text-[12px] font-medium text-slate-500 lg:block">
                          {order.variantLabel || 'Standard'} • {order.refId} • {formatDate(order.createdAt)}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${typePillCls}`}>
                            {typeLabel}
                          </span>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ring-1 ${meta.pill}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                            {shortStatus}
                          </span>
                        </div>
                      </div>

                      {/* Desktop Location & Slot Column */}
                      <div className="hidden min-w-[200px] shrink-0 text-left xl:block">
                        <p className="truncate text-[12px] font-bold text-slate-700">
                          {order.pickupDateText || (statusKey === 'cancelled' ? 'Cancelled' : 'Slot Assigned')}
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] font-medium text-slate-500">
                          {[order.customer?.area, order.customer?.district, order.customer?.state].filter(Boolean).join(', ') || 'Doorstep Service'}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 lg:gap-4">
                        <span
                          className={`text-[16px] font-black tabular-nums lg:text-[19px] ${
                            isCancelled ? 'text-slate-400 line-through' : 'text-slate-900'
                          }`}
                        >
                          {formatINR(order.finalPrice)}
                        </span>
                        <span className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-extrabold text-slate-700 transition group-hover:border-[#6D28D9] group-hover:bg-[#6D28D9] group-hover:text-white lg:inline-flex">
                          <span>{lang === 'hi' ? 'ट्रैक करें' : 'Track'}</span>
                          <span aria-hidden="true">→</span>
                        </span>
                        <svg
                          viewBox="0 0 24 24"
                          className="h-5 w-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#6D28D9] lg:hidden"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.3"
                        >
                          <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Full Order Details & Live Tracking Drawer */}
      <OrderDetailSheet
        order={selectedOrder}
        lang={lang}
        onClose={() => setSelectedRef(null)}
        onUpdateOrder={onUpdateOrder}
        onOpenHelp={(ord) => openHelp(ord)}
        onTriggerToast={onTriggerToast}
        onSellAgain={onBrowseSell || onBackHome}
      />

      {/* Interactive Order Help Assistant Chat */}
      <OrderHelpChat
        order={helpOrder}
        lang={lang}
        onClose={() => setHelpOrder(null)}
        onTriggerToast={onTriggerToast}
      />
    </div>
  )
}
