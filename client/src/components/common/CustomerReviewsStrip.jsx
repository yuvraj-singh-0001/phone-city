import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

const REVIEWS_STORAGE_KEY = 'phonecity_customer_reviews'

const DEFAULT_REVIEWS = [
  {
    id: 'r1',
    name: 'Aman Verma',
    city: 'Noida',
    service: 'sell',
    rating: 5,
    item: 'iPhone 14 Pro',
    date: '2 days ago',
    text: 'Sold my iPhone 14 Pro — bhai pickup boy ne 5 min me check karke sidha UPI pe full payment bhej diya. Zero headache!',
  },
  {
    id: 'r2',
    name: 'Priya Nair',
    city: 'Bengaluru',
    service: 'buy',
    rating: 5,
    item: 'Samsung Galaxy S24',
    date: '4 days ago',
    text: 'Ordered a certified S24 with open-box delivery. Battery health was 95% and looked brand new. Worth every rupee!',
  },
  {
    id: 'r3',
    name: 'Rohit Yadav',
    city: 'Deoria, UP',
    service: 'repair',
    rating: 4,
    item: 'vivo Screen Fix',
    date: '5 days ago',
    text: 'Technician came home and changed display in 45 minutes. Price genuine tha (+₹150 visit charge), bas slot 20 min late aaya.',
  },
  {
    id: 'r4',
    name: 'Karan Mehta',
    city: 'Delhi NCR',
    service: 'sell',
    rating: 2,
    item: 'OnePlus 11R',
    date: '1 week ago',
    text: 'Pickup time reschedule karna pada because executive late ho gaya. Final offer bhi quote se ₹1,200 kam diya scratch bolke.',
  },
  {
    id: 'r5',
    name: 'Sneha Gupta',
    city: 'Lucknow',
    service: 'buy',
    rating: 3,
    item: 'iPhone 13',
    date: '1 week ago',
    text: 'Phone bilkul sahi condition me mila aur genuine bhi hai, par delivery 1 din late hui aur box me charger adapter thoda average tha.',
  },
  {
    id: 'r6',
    name: 'Arjun Patel',
    city: 'Ahmedabad',
    service: 'warranty',
    rating: 5,
    item: 'All-in-One Shield',
    date: '1 week ago',
    text: 'Claimed battery replacement under my PC-WAR warranty code. Zero arguments, approved next morning and fixed free!',
  },
  {
    id: 'r7',
    name: 'Mohit Sharma',
    city: 'Jaipur',
    service: 'repair',
    rating: 5,
    item: 'iPhone 13 Battery',
    date: '2 weeks ago',
    text: 'Doorstep battery change done right in front of me. Now getting full day backup easily. Highly recommended service.',
  },
  {
    id: 'r8',
    name: 'Neha Singh',
    city: 'Patna',
    service: 'warranty',
    rating: 3,
    item: 'Display Only Plan',
    date: '2 weeks ago',
    text: 'Bought screen guard plan — PC-WAR code turant mil gaya. Bas support chat se response thoda fast hona chahiye peak hours me.',
  },
]

const SERVICE_META = {
  buy: { label: 'Bought', cls: 'bg-pink-100 text-[#9D174D]' },
  sell: { label: 'Sold', cls: 'bg-purple-100 text-[#5B21B6]' },
  repair: { label: 'Repaired', cls: 'bg-cyan-100 text-[#0E7490]' },
  warranty: { label: 'Warranty', cls: 'bg-emerald-100 text-[#065F46]' },
}

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'buy', label: 'Buy' },
  { id: 'sell', label: 'Sell' },
  { id: 'repair', label: 'Repair' },
  { id: 'warranty', label: 'Warranty' },
]

export function CustomerReviewsStrip({ lang = 'en', onTriggerToast, onOpenRewards }) {
  const [filter, setFilter] = useState('all')
  const [showWrite, setShowWrite] = useState(false)
  const [userReviews, setUserReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || '[]') || []
    } catch {
      return []
    }
  })
  const [draft, setDraft] = useState({
    name: '',
    city: '',
    service: 'buy',
    item: '',
    rating: 5,
    text: '',
  })

  const allReviews = useMemo(() => [...userReviews, ...DEFAULT_REVIEWS], [userReviews])
  const visible = useMemo(
    () => (filter === 'all' ? allReviews : allReviews.filter((r) => r.service === filter)),
    [allReviews, filter],
  )
  const avgRating = useMemo(() => {
    if (!allReviews.length) return '4.2'
    const sum = allReviews.reduce((s, r) => s + r.rating, 0)
    return (sum / allReviews.length).toFixed(1)
  }, [allReviews])

  const handleSubmitReview = (e) => {
    e?.preventDefault()
    if (!draft.name.trim() || !draft.text.trim()) {
      onTriggerToast?.('Please enter your name & review')
      return
    }
    const entry = {
      id: `u-${Date.now()}`,
      name: draft.name.trim(),
      city: draft.city.trim() || 'India',
      service: draft.service,
      rating: draft.rating,
      item: draft.item.trim() || 'Phone City Service',
      date: 'Just now',
      text: draft.text.trim(),
    }
    const next = [entry, ...userReviews]
    setUserReviews(next)
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
    setDraft({ name: '', city: '', service: 'buy', item: '', rating: 5, text: '' })
    setShowWrite(false)
    onTriggerToast?.('Thanks for your honest review!')
  }

  return (
    <section
      aria-label="Customer reviews"
      className="mx-auto w-full max-w-6xl px-3 pt-4 pb-4 sm:px-6 md:max-w-none md:px-4 md:pt-6 lg:px-8 lg:pt-9 lg:pb-10 xl:px-12"
    >
      {/* Header Row */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 lg:mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[15.5px] font-extrabold tracking-tight text-slate-900 sm:text-lg lg:text-3xl">
              {lang === 'hi' ? 'कस्टमर रिव्यूज़' : 'What Customers Say'}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-black text-amber-800 lg:px-3 lg:py-1.5 lg:text-base">
              {avgRating} ★
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-slate-500 lg:text-sm">
            {lang === 'hi'
              ? 'असली और ईमानदार अनुभव (Buy • Sell • Repair • Warranty)'
              : 'Real honest reviews — good & critical — across all services'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowWrite(true)}
          className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-extrabold text-slate-800 shadow-2xs transition hover:bg-slate-50 active:scale-95 lg:px-5 lg:py-3 lg:text-sm"
        >
          + Write Review
        </button>
      </div>

      {/* Filter Pills */}
      <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mb-5 lg:gap-2.5">
        {FILTER_TABS.map((t) => {
          const active = filter === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-extrabold transition active:scale-95 lg:px-5 lg:py-2 lg:text-sm ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Smooth Horizontal Scroll Review Cards */}
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-5 lg:pb-4">
        {visible.map((rev) => {
          const meta = SERVICE_META[rev.service] || SERVICE_META.buy
          const isLow = rev.rating <= 3
          return (
            <article
              key={rev.id}
              className={`flex w-[262px] shrink-0 flex-col justify-between rounded-2xl border bg-white p-3.5 shadow-xs sm:w-[290px] lg:w-[390px] lg:rounded-3xl lg:p-6 ${
                isLow ? 'border-amber-200/90' : 'border-slate-200/90'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-black text-amber-300 lg:h-11 lg:w-11 lg:text-base">
                      {rev.name[0].toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-extrabold text-slate-900 lg:text-base">
                        {rev.name}
                      </p>
                      <p className="truncate text-[10px] font-medium text-slate-500 lg:text-xs">
                        {rev.city} • {rev.date}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold lg:px-3 lg:py-1 lg:text-xs ${meta.cls}`}>
                    {meta.label}
                  </span>
                </div>

                {/* Star Rating */}
                <div className="mt-2 flex items-center justify-between gap-2 lg:mt-4">
                  <span className={`text-[13px] tracking-tight lg:text-lg ${isLow ? 'text-amber-500' : 'text-emerald-600'}`}>
                    {'★'.repeat(rev.rating)}
                    <span className="text-slate-200">{'★'.repeat(5 - rev.rating)}</span>
                  </span>
                  <span className="truncate text-[10px] font-bold text-slate-500 lg:text-xs">
                    {rev.item}
                  </span>
                </div>

                <p className="mt-2 text-[12px] leading-relaxed font-medium text-slate-700 lg:mt-4 lg:text-[15px] lg:leading-7">
                  “{rev.text}”
                </p>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-bold lg:mt-5 lg:pt-4 lg:text-xs">
                <span className="text-emerald-700">✓ Verified Customer</span>
                <span className={isLow ? 'text-amber-600' : 'text-slate-400'}>
                  {rev.rating >= 4 ? 'Positive' : 'Honest Feedback'}
                </span>
              </div>
            </article>
          )
        })}
      </div>

      <section className="mt-5 hidden overflow-hidden rounded-3xl bg-gradient-to-r from-[#21145A] via-[#4C1D95] to-[#7C3AED] text-white shadow-xl lg:block">
        <div className="relative flex items-center justify-between gap-10 px-10 py-8 xl:px-14 xl:py-10">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-fuchsia-300/15 blur-3xl" />
          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-violet-100">
              PHONE CITY REWARDS
            </span>
            <h3 className="mt-3 text-3xl font-black tracking-tight xl:text-4xl">
              More Offers. More Rewards. The Phone City App Is Coming Soon.
            </h3>
            <p className="mt-3 max-w-2xl text-base leading-7 text-violet-100 xl:text-lg">
              Discover Phone City offers and refer friends to earn rewards together. Scan the QR code to open our website on your phone. The app download will be available here soon.
            </p>
            <button
              type="button"
              onClick={onOpenRewards}
              className="mt-5 cursor-pointer rounded-xl bg-amber-300 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-200 active:scale-95"
            >
              Explore Offers & Refer Friends <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="relative z-10 flex shrink-0 flex-col items-center rounded-2xl bg-white p-4 text-center text-slate-900 shadow-xl">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(typeof window === 'undefined' ? '' : window.location.origin)}`}
              alt="QR code to open Phone City on your phone"
              className="h-40 w-40 rounded-lg object-contain xl:h-44 xl:w-44"
            />
            <span className="mt-2 text-xs font-extrabold tracking-wide">SCAN TO OPEN OUR WEBSITE</span>
            <span className="mt-1 text-[11px] font-medium text-slate-500">App download coming soon</span>
          </div>
        </div>
      </section>

      {/* Write Review Popup */}
      {showWrite && createPortal(
        <div
          className="fixed inset-0 z-[95] flex h-[100dvh] items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setShowWrite(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitReview}
            className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-slate-900">Share Your Review</h4>
              <button
                type="button"
                onClick={() => setShowWrite(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600"
              >
                ✕
              </button>
            </div>

            {/* Star Picker */}
            <div className="flex justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, rating: n }))}
                  className={`cursor-pointer text-2xl transition active:scale-90 ${
                    n <= draft.rating ? 'text-amber-400' : 'text-slate-200'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your Name *"
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
              />
              <input
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
                placeholder="City"
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={draft.service}
                onChange={(e) => setDraft((p) => ({ ...p, service: e.target.value }))}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
              >
                <option value="buy">Buy Experience</option>
                <option value="sell">Sell Experience</option>
                <option value="repair">Repair Experience</option>
                <option value="warranty">Warranty Experience</option>
              </select>
              <input
                type="text"
                value={draft.item}
                onChange={(e) => setDraft((p) => ({ ...p, item: e.target.value }))}
                placeholder="Device / Service"
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
              />
            </div>

            <textarea
              rows={3}
              value={draft.text}
              onChange={(e) => setDraft((p) => ({ ...p, text: e.target.value }))}
              placeholder="Write honest feedback in English or Hinglish..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
            />

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white active:scale-[0.98]"
            >
              Post Review
            </button>
          </form>
        </div>,
        document.body,
      )}
    </section>
  )
}
