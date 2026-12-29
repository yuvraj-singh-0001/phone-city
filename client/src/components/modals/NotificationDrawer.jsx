import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const ICON_BY_TYPE = {
  order: { icon: '📦', bg: 'bg-purple-100 text-[#5B21B6]' },
  buy: { icon: '🛍️', bg: 'bg-pink-100 text-[#9D174D]' },
  repair: { icon: '🔧', bg: 'bg-cyan-100 text-[#0E7490]' },
  warranty: { icon: '🛡️', bg: 'bg-emerald-100 text-[#065F46]' },
  cart: { icon: '🛒', bg: 'bg-amber-100 text-amber-800' },
  offer: { icon: '⚡', bg: 'bg-yellow-100 text-amber-700' },
}

export const DEFAULT_NOTIFICATIONS = [
  {
    id: 'n-welcome-1',
    type: 'offer',
    title: '₹1,500 Instant UPI Offer!',
    body: 'Pay via GPay, PhonePe or Paytm on Buy orders above ₹5,000 for extra discount.',
    time: 'Today',
    targetTab: 'home',
    targetService: 'buy',
    read: false,
  },
  {
    id: 'n-war-2',
    type: 'warranty',
    title: '6-Month Warranty Protection',
    body: 'Every certified phone & repair includes warranty cover. Check or extend anytime!',
    time: 'Today',
    targetTab: 'categories',
    targetService: 'warranty',
    read: false,
  },
  {
    id: 'n-sell-3',
    type: 'order',
    title: 'Free Doorstep Pickup & Repair',
    body: 'Zero hidden fees on Sell pickups & instant UPI payout right at your doorstep.',
    time: 'Yesterday',
    targetTab: 'home',
    targetService: 'sell',
    read: true,
  },
]

export function NotificationDrawer({
  open,
  lang = 'en',
  notifications = [],
  onClose,
  onSelectNotification,
  onDeleteOne,
  onMarkAllRead,
  onClearAll,
}) {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (!open) {
      setEntered(false)
      return
    }
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
    return () => cancelAnimationFrame(id)
  }, [open])

  if (!open) return null

  const unreadCount = notifications.filter((n) => !n.read).length

  return createPortal(
    <div
      className={`fixed inset-0 z-[95] flex h-[100dvh] justify-end bg-slate-950/55 backdrop-blur-[2px] transition-opacity duration-250 ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full max-w-[340px] flex-col bg-slate-50 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          entered ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-sm">
              🔔
            </span>
            <div>
              <h3 className="text-[15.5px] font-black text-slate-900">
                {lang === 'hi' ? 'नोटिफिकेशन' : 'Notifications'}
              </h3>
              <p className="text-[10.5px] font-semibold text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}` : 'All caught up!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 hover:bg-slate-200"
          >
            ✕
          </button>
        </div>

        {/* Action Strip */}
        {notifications.length > 0 && (
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
              className="cursor-pointer text-[11px] font-extrabold text-[#5B21B6] hover:underline disabled:cursor-default disabled:text-slate-300 disabled:no-underline"
            >
              ✓ Mark all read
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="cursor-pointer rounded-full bg-rose-50 px-3 py-1 text-[11px] font-extrabold text-rose-600 transition hover:bg-rose-100 active:scale-95"
            >
              🗑️ Clear All
            </button>
          </div>
        )}

        {/* List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {notifications.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center px-6 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200/70 text-2xl">
                🔔
              </span>
              <p className="mt-3 text-sm font-extrabold text-slate-800">
                {lang === 'hi' ? 'कोई नोटिफिकेशन नहीं है' : 'No notifications'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Order confirmations, cart alerts & offers will appear here live!
              </p>
            </div>
          ) : (
            notifications.map((n) => {
              const meta = ICON_BY_TYPE[n.type] || ICON_BY_TYPE.order
              return (
                <div
                  key={n.id}
                  onClick={() => onSelectNotification?.(n)}
                  className={`group relative flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 pr-8 text-left transition active:scale-[0.98] ${
                    n.read
                      ? 'border-slate-200/80 bg-white hover:bg-slate-50'
                      : 'border-purple-200 bg-purple-50/55 shadow-2xs hover:bg-purple-50'
                  }`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${meta.bg}`}>
                    {meta.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12.5px] leading-snug font-extrabold text-slate-900">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#EF4444]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed font-medium text-slate-600">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[10px] font-bold text-slate-400">
                      {n.time} • Tap to view ›
                    </p>
                  </div>
                  {onDeleteOne && (
                    <button
                      type="button"
                      aria-label="Delete notification"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteOne(n.id)
                      }}
                      className="absolute top-2.5 right-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[10px] font-bold text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
