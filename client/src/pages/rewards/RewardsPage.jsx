import { useState } from 'react'
import { CoinIcon } from '../../components/common/Icons'

const COUPONS = [
  {
    code: 'UPI1500',
    title: '₹1,500 Instant Off on UPI',
    sub: 'Valid on Buy orders above ₹5,000 (GPay / PhonePe / Paytm)',
    tag: 'BUY OFFER',
    badgeCls: 'bg-pink-100 text-[#9D174D]',
    accent: 'border-pink-200 bg-pink-50/40',
  },
  {
    code: 'SELL1000',
    title: 'Extra ₹1,000 Sell Bonus',
    sub: 'Add extra payout on smartphones valued above ₹12,000',
    tag: 'SELL BONUS',
    badgeCls: 'bg-purple-100 text-[#5B21B6]',
    accent: 'border-purple-200 bg-purple-50/40',
  },
  {
    code: 'REPAIR100',
    title: '₹100 Off Doorstep Repair',
    sub: 'Valid on Screen, Battery & Charging Port repairs',
    tag: 'REPAIR',
    badgeCls: 'bg-cyan-100 text-[#0E7490]',
    accent: 'border-cyan-200 bg-cyan-50/40',
  },
  {
    code: 'WARRANTY15',
    title: '15% Off Protection Plans',
    sub: 'Save on +6 Mo, +12 Mo & All-in-One Warranty Shields',
    tag: 'WARRANTY',
    badgeCls: 'bg-emerald-100 text-[#065F46]',
    accent: 'border-emerald-200 bg-emerald-50/40',
  },
  {
    code: 'WELCOME50',
    title: '₹50 Off Fast Data Cables',
    sub: 'Applicable on original Type-C & Lightning cables',
    tag: 'ACCESSORY',
    badgeCls: 'bg-amber-100 text-amber-800',
    accent: 'border-amber-200 bg-amber-50/40',
  },
]

function playCoinChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const now = ctx.currentTime
    ;[880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.065)
      g.gain.setValueAtTime(0.0001, now + i * 0.065)
      g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.065 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.25)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(now + i * 0.065)
      osc.stop(now + i * 0.065 + 0.3)
    })
    setTimeout(() => ctx.close().catch(() => {}), 900)
  } catch {
    // ignore
  }
}

export function RewardsPage({
  lang = 'en',
  coinCount = 2,
  history = [],
  referralCode = 'PC-CITY-2026',
  checkedInToday = false,
  onDailyCheckIn,
  onClaimReferral,
  onBackHome,
  onTriggerToast,
}) {
  const [subTab, setSubTab] = useState('coupons') // 'coupons' | 'refer' | 'history'

  const copyText = async (txt, msg) => {
    try {
      await navigator.clipboard.writeText(txt)
      onTriggerToast?.(msg || `Copied: ${txt}`)
    } catch {
      onTriggerToast?.(msg || `Code: ${txt}`)
    }
  }

  const handleCheckIn = () => {
    if (checkedInToday) {
      onTriggerToast?.('Today’s +5 Coins already claimed! Come back tomorrow.')
      return
    }
    onDailyCheckIn?.()
    playCoinChime()
  }

  const handleClaimRef = () => {
    onClaimReferral?.()
    playCoinChime()
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-1 flex-col bg-slate-100/85 pb-24 md:pb-12">
      {/* Clean Dedicated Sticky Header (Inline on desktop so no stacked navbar!) */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur lg:static lg:border-b-0 lg:bg-transparent lg:pt-5 lg:backdrop-blur-none">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-3 sm:px-5 lg:max-w-4xl lg:px-8 lg:pb-1">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to home"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <h2 className="truncate text-[17px] font-black tracking-tight text-slate-900">
              {lang === 'hi' ? 'रिवॉर्ड्स और कूपन' : 'Rewards & Coupons'}
            </h2>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-900 ring-1 ring-amber-300">
            <CoinIcon className="h-4 w-4" />
            <span>{coinCount}</span>
          </span>
        </div>
      </div>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-3 pt-3.5 sm:px-5 lg:max-w-4xl lg:px-8">
        {/* Premium Coin Balance Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#B45309] p-5 text-white shadow-lg">
          <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-amber-300/25 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-extrabold tracking-widest text-amber-200 uppercase">
                Phone City Wallet
              </p>
              <div className="mt-1 flex items-center gap-2">
                <CoinIcon className="h-8 w-8 drop-shadow" />
                <span className="text-3xl font-black tracking-tight tabular-nums">
                  {coinCount}
                </span>
                <span className="text-sm font-bold text-amber-100">Coins</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-purple-100">
                1 Coin = ₹1 value • Total Worth: <strong className="text-amber-300">₹{coinCount}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCheckIn}
              className={`shrink-0 cursor-pointer rounded-2xl px-4 py-2.5 text-center text-xs font-black shadow-md transition active:scale-95 ${
                checkedInToday
                  ? 'bg-white/20 text-emerald-100 ring-1 ring-white/30'
                  : 'bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-slate-950'
              }`}
            >
              {checkedInToday ? '✓ Checked In' : '+5 Daily Coins'}
            </button>
          </div>

          <div className="relative z-10 mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/12 px-3 py-2 text-center backdrop-blur-xs ring-1 ring-white/15">
              <p className="text-xs font-black text-amber-200">+10 Coins</p>
              <p className="text-[10px] font-semibold text-white/85">Every completed order</p>
            </div>
            <div className="rounded-2xl bg-white/12 px-3 py-2 text-center backdrop-blur-xs ring-1 ring-white/15">
              <p className="text-xs font-black text-emerald-200">+100 Coins</p>
              <p className="text-[10px] font-semibold text-white/85">Every friend referral</p>
            </div>
          </div>
        </section>

        {/* 3 Segmented Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
          {[
            { id: 'coupons', icon: '🎟️', label: 'Coupons' },
            { id: 'refer', icon: '🎁', label: 'Refer & Earn' },
            { id: 'history', icon: '📜', label: 'History' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-2 text-[12px] font-extrabold transition active:scale-95 ${
                subTab === t.id
                  ? 'bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Coupons List */}
        {subTab === 'coupons' && (
          <section className="space-y-2.5">
            {COUPONS.map((c) => (
              <div
                key={c.code}
                className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center ${c.accent}`}
              >
                <div className="min-w-0">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[9.5px] font-black tracking-wide ${c.badgeCls}`}>
                    {c.tag}
                  </span>
                  <h4 className="mt-1 text-[14.5px] font-black text-slate-900">{c.title}</h4>
                  <p className="text-[11.5px] font-medium text-slate-600">{c.sub}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-xl border border-dashed border-slate-400 bg-white px-3 py-1.5 text-xs font-black tracking-wider text-slate-900">
                    {c.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(c.code, `Coupon ${c.code} copied!`)}
                    className="cursor-pointer rounded-xl bg-slate-900 px-3.5 py-2 text-[11px] font-extrabold text-amber-300 active:scale-95"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Refer & Earn */}
        {subTab === 'refer' && (
          <section className="space-y-3 rounded-2xl border border-purple-200 bg-white p-5 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl">
              🎁
            </div>
            <h3 className="text-lg font-black text-slate-900">
              Invite Friends, Earn 100 Coins Each!
            </h3>
            <p className="mx-auto max-w-sm text-xs font-medium text-slate-500">
              Share your unique referral code. When your friend sells, buys, or repairs on Phone City, you both get **100 Reward Coins** instantly!
            </p>

            <div className="mx-auto max-w-xs rounded-2xl border-2 border-dashed border-purple-300 bg-purple-50/60 p-3.5">
              <p className="text-[10px] font-extrabold tracking-widest text-purple-600 uppercase">
                Your Referral Code
              </p>
              <p className="mt-1 text-xl font-black tracking-wider text-[#4C1D95]">
                {referralCode}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => copyText(referralCode, `Referral code ${referralCode} copied!`)}
                className="cursor-pointer rounded-xl border border-purple-200 bg-purple-50 px-5 py-2.5 text-xs font-extrabold text-[#5B21B6] active:scale-95"
              >
                📋 Copy Code
              </button>
              <button
                type="button"
                onClick={handleClaimRef}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm active:scale-95"
              >
                ✨ Claim Demo +100 Coins
              </button>
            </div>
          </section>
        )}

        {/* Coin History Ledger */}
        {subTab === 'history' && (
          <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h4 className="text-[13.5px] font-black text-slate-900">Coin Ledger</h4>
            {history.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">No coin transactions yet.</p>
            ) : (
              history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-extrabold text-slate-900">{h.title}</p>
                    <p className="text-[10.5px] font-medium text-slate-500">{h.time}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-700">
                    +{h.amount} 🪙
                  </span>
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  )
}
