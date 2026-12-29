import { useEffect, useMemo, useState } from 'react'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  detectCurrentLocation,
} from '../../data/indiaLocations'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

const PAYMENT_OPTIONS = [
  { id: 'upi', label: '⚡ UPI', sub: '₹1,500 OFF' },
  { id: 'card', label: '💳 Card', sub: 'Debit/Credit' },
  { id: 'cod', label: '💵 COD', sub: 'Pay on Delivery' },
  { id: 'emi', label: '📅 EMI', sub: 'No-Cost' },
]

const UPI_APPS = [
  { id: 'gpay', label: 'GPay' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytm', label: 'Paytm' },
  { id: 'bhim', label: 'BHIM' },
]

export function CartAccountPanel({
  profile,
  orders = [],
  location = 'Delhi NCR',
  detectedLocation,
  lang = 'en',
  onSaveProfile,
  onOpenOrders,
  onOpenSupport,
  onBrowseBuy,
  onDetectedLocation,
  onTriggerToast,
}) {
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingAddress, setEditingAddress] = useState(false)
  const [detecting, setDetecting] = useState(false)
  const [draft, setDraft] = useState(profile)
  const [errMsg, setErrMsg] = useState('')

  useEffect(() => {
    setDraft(profile)
  }, [profile])

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'completed').length
    const completed = orders.filter((o) => o.status === 'completed').length
    const cancelled = orders.filter((o) => o.status === 'cancelled').length
    const buyCount = orders.filter((o) => o.orderType === 'buy').length
    const sellCount = orders.filter((o) => o.orderType !== 'buy').length
    const totalValue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (o.finalPrice || 0), 0)
    const coins = 2 + orders.length * 10
    return { active, completed, cancelled, buyCount, sellCount, totalValue, coins }
  }, [orders])

  const districtOptions = draft.state ? INDIA_STATES_DISTRICTS[draft.state] || [] : []
  const hasCustomDistrict = draft.district && !districtOptions.includes(draft.district)

  const displayName = profile.name?.trim() || (lang === 'hi' ? 'फ़ोन सिटी यूज़र' : 'Phone City Member')
  const initial = (profile.name?.trim()?.[0] || 'P').toUpperCase()
  const isComplete = Boolean(
    profile.name?.trim() &&
      profile.mobile?.length === 10 &&
      profile.state &&
      profile.district &&
      profile.pincode?.length === 6,
  )

  const savedAddressLine = [profile.area, profile.district, profile.state]
    .filter(Boolean)
    .join(', ')

  const handleSaveProfile = (e) => {
    e?.preventDefault()
    if (!draft.name?.trim()) {
      setErrMsg('Please enter your full name.')
      return
    }
    if (draft.email?.trim() && !draft.email.includes('@')) {
      setErrMsg('Please enter a valid email address.')
      return
    }
    if (draft.mobile?.trim() && draft.mobile.replace(/\D/g, '').length !== 10) {
      setErrMsg('Mobile number must be 10 digits.')
      return
    }
    setErrMsg('')
    const clean = {
      ...profile,
      name: draft.name.trim(),
      email: (draft.email || '').trim(),
      mobile: (draft.mobile || '').replace(/\D/g, '').slice(0, 10),
      altMobile: (draft.altMobile || '').replace(/\D/g, '').slice(0, 10),
    }
    onSaveProfile?.(clean)
    setEditingProfile(false)
    onTriggerToast?.('Account profile saved!')
  }

  const handleSaveAddress = (e) => {
    e?.preventDefault()
    if (!draft.state || !draft.district) {
      setErrMsg('Please select both State and District.')
      return
    }
    if (!draft.area?.trim()) {
      setErrMsg('Please enter your Area / Block / Village.')
      return
    }
    if ((draft.pincode || '').replace(/\D/g, '').length !== 6) {
      setErrMsg('Please enter a valid 6-digit pincode.')
      return
    }
    setErrMsg('')
    const clean = {
      ...profile,
      state: draft.state,
      district: draft.district,
      area: draft.area.trim(),
      pincode: draft.pincode.replace(/\D/g, '').slice(0, 6),
    }
    onSaveProfile?.(clean)
    setEditingAddress(false)
    onTriggerToast?.('Saved address updated!')
  }

  const handleAutoDetect = async () => {
    setDetecting(true)
    setErrMsg('')
    try {
      const loc = await detectCurrentLocation()
      if (!loc) throw new Error('no-loc')
      const updated = {
        ...profile,
        state: loc.state || profile.state,
        district: loc.district || profile.district,
        area: loc.area || profile.area,
        pincode: loc.pincode || profile.pincode,
      }
      setDraft(updated)
      onSaveProfile?.(updated)
      onDetectedLocation?.(loc)
      onTriggerToast?.(`Location updated: ${loc.displayCity || loc.district || loc.state}`)
    } catch {
      setErrMsg('Could not detect location — please edit manually.')
    } finally {
      setDetecting(false)
    }
  }

  const latestOrder = orders[0] || null

  return (
    <div className="space-y-3.5 pb-6">
      {/* Premium Profile Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5B0F47] via-[#831843] to-[#BE185D] p-4 text-white shadow-lg sm:p-5">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-amber-300/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-8 h-32 w-32 rounded-full bg-pink-300/20 blur-2xl" />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-black text-white shadow-inner ring-2 ring-white/40 backdrop-blur-sm">
            {initial}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate text-[18px] font-black tracking-tight text-white">
                {displayName}
              </h3>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${
                  isComplete
                    ? 'bg-emerald-400/25 text-emerald-100 ring-1 ring-emerald-300/40'
                    : 'bg-amber-300/25 text-amber-100 ring-1 ring-amber-200/40'
                }`}
              >
                {isComplete ? '✓ Verified' : 'Complete Profile'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] font-medium text-pink-100/95">
              {profile.mobile ? `+91 ${profile.mobile}` : 'Add mobile number'}
              {profile.email ? ` • ${profile.email}` : ''}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-amber-200">
              📍 {profile.district ? `${profile.district}, ${profile.state}` : location}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrMsg('')
              setEditingAddress(false)
              setEditingProfile((v) => !v)
            }}
            className="shrink-0 cursor-pointer rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-[11px] font-extrabold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-95"
          >
            {editingProfile ? 'Close' : '✎ Edit'}
          </button>
        </div>

        {/* 3-Stat Strip inside Hero */}
        <div className="relative z-10 mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white/12 px-2.5 py-2 text-center backdrop-blur-xs ring-1 ring-white/15">
            <p className="text-[16px] font-black leading-tight text-white tabular-nums">
              {orders.length}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-pink-100/90">
              {lang === 'hi' ? 'कुल ऑर्डर' : 'Total Orders'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 px-2.5 py-2 text-center backdrop-blur-xs ring-1 ring-white/15">
            <p className="text-[16px] font-black leading-tight text-amber-300 tabular-nums">
              🪙 {stats.coins}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-pink-100/90">
              {lang === 'hi' ? 'रिवॉर्ड कॉइन्स' : 'Reward Coins'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 px-2.5 py-2 text-center backdrop-blur-xs ring-1 ring-white/15">
            <p className="truncate text-[14.5px] font-black leading-tight text-emerald-200 tabular-nums">
              {formatINR(stats.totalValue)}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-pink-100/90">
              {lang === 'hi' ? 'कुल वैल्यू' : 'Order Value'}
            </p>
          </div>
        </div>
      </section>

      {/* Inline Profile Editor */}
      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="space-y-3 rounded-2xl border border-pink-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-[14px] font-extrabold text-slate-900">
              Edit Personal Details
            </h4>
            <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-[#9D174D]">
              Auto-fills Checkout
            </span>
          </div>

          {errMsg && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-bold text-rose-700 ring-1 ring-rose-200">
              {errMsg}
            </p>
          )}

          <div>
            <label className="text-[11.5px] font-bold text-slate-700">Full Name *</label>
            <input
              type="text"
              value={draft.name || ''}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Rahul Sharma"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-slate-700">Email (Gmail)</label>
            <input
              type="email"
              value={draft.email || ''}
              onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              placeholder="rahul@gmail.com"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="text-[11.5px] font-bold text-slate-700">Mobile Number</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={draft.mobile || ''}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                placeholder="10-digit mobile"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11.5px] font-bold text-slate-700">Alt Mobile (Optional)</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={draft.altMobile || ''}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    altMobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                placeholder="Optional backup number"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] to-[#DB2777] py-2.5 text-[12.5px] font-extrabold text-white shadow-xs active:scale-[0.98]"
            >
              ✓ Save Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setErrMsg('')
                setDraft(profile)
                setEditingProfile(false)
              }}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[12.5px] font-bold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Personal Details Summary Card (when not editing) */}
      {!editingProfile && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h4 className="text-[13.5px] font-extrabold text-slate-900">
              👤 {lang === 'hi' ? 'अकाउंट जानकारी' : 'Personal Details'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setErrMsg('')
                setEditingAddress(false)
                setEditingProfile(true)
              }}
              className="cursor-pointer text-[11.5px] font-extrabold text-[#9D174D] hover:underline"
            >
              Edit
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 px-3 py-2.5">
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Full Name</p>
              <p className="mt-0.5 truncate text-[13px] font-extrabold text-slate-900">
                {profile.name || 'Not added yet'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2.5">
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Mobile Number</p>
              <p className="mt-0.5 truncate text-[13px] font-extrabold text-slate-900">
                {profile.mobile ? `+91 ${profile.mobile}` : 'Not added yet'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2.5 sm:col-span-2">
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Email (Gmail)</p>
              <p className="mt-0.5 truncate text-[13px] font-extrabold text-slate-900">
                {profile.email || 'Not added yet'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Saved Delivery / Pickup Address Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[13.5px] font-extrabold text-slate-900">
            📍 {lang === 'hi' ? 'सेव किया गया पता' : 'Saved Address'}
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAutoDetect}
              disabled={detecting}
              className="cursor-pointer rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 text-[10.5px] font-extrabold text-[#9D174D] hover:bg-pink-100 disabled:opacity-60"
            >
              {detecting ? 'Fetching...' : 'Auto Detect'}
            </button>
            <button
              type="button"
              onClick={() => {
                setErrMsg('')
                setEditingProfile(false)
                setEditingAddress((v) => !v)
              }}
              className="cursor-pointer text-[11.5px] font-extrabold text-[#9D174D] hover:underline"
            >
              {editingAddress ? 'Close' : 'Edit'}
            </button>
          </div>
        </div>

        {!editingAddress ? (
          <div className="mt-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3">
            {savedAddressLine ? (
              <>
                <p className="text-[13px] font-extrabold text-slate-900">{savedAddressLine}</p>
                <p className="mt-0.5 text-[11.5px] font-bold text-slate-500">
                  Pincode: {profile.pincode || detectedLocation?.pincode || '—'}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-700">
                  ✓ Ready for Free Express Delivery & Doorstep Pickup
                </p>
              </>
            ) : (
              <p className="text-[12.5px] font-medium text-slate-500">
                Current city: <strong className="text-slate-800">{location}</strong>. Tap{' '}
                <strong className="text-[#9D174D]">Auto Detect</strong> or{' '}
                <strong className="text-[#9D174D]">Edit</strong> to save your full address.
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveAddress} className="mt-3 space-y-2.5">
            {errMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-bold text-rose-700 ring-1 ring-rose-200">
                {errMsg}
              </p>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-[11.5px] font-bold text-slate-700">State *</label>
                <select
                  value={draft.state || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value, district: '' }))}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
                >
                  <option value="">Select State</option>
                  {STATE_NAMES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11.5px] font-bold text-slate-700">District *</label>
                <select
                  value={draft.district || ''}
                  disabled={!draft.state}
                  onChange={(e) => setDraft((p) => ({ ...p, district: e.target.value }))}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none disabled:opacity-50"
                >
                  <option value="">Select District</option>
                  {hasCustomDistrict && (
                    <option value={draft.district}>{draft.district}</option>
                  )}
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="text-[11.5px] font-bold text-slate-700">Area / Block / Village *</label>
                <input
                  type="text"
                  value={draft.area || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, area: e.target.value }))}
                  placeholder="House no., Street, Locality"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11.5px] font-bold text-slate-700">Pincode *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={draft.pincode || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    }))
                  }
                  placeholder="110001"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-semibold text-slate-900 focus:border-[#BE185D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] to-[#DB2777] py-2.5 text-[12.5px] font-extrabold text-white shadow-xs active:scale-[0.98]"
              >
                ✓ Save Address
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrMsg('')
                  setDraft(profile)
                  setEditingAddress(false)
                }}
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[12.5px] font-bold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Preferred Payment Mode */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h4 className="text-[13.5px] font-extrabold text-slate-900">
            💳 {lang === 'hi' ? 'पसंदीदा पेमेंट मोड' : 'Preferred Payment'}
          </h4>
          <span className="text-[10.5px] font-bold text-emerald-700">Saved for Checkout</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAYMENT_OPTIONS.map((pm) => {
            const active = (profile.paymentMode || 'upi') === pm.id
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => {
                  onSaveProfile?.({ ...profile, paymentMode: pm.id })
                  onTriggerToast?.(`Default payment set to ${pm.id.toUpperCase()}`)
                }}
                className={`flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition active:scale-95 ${
                  active
                    ? 'border-[#BE185D] bg-pink-50/90 ring-1 ring-pink-300'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span className="text-[12px] font-extrabold text-slate-900">{pm.label}</span>
                <span
                  className={`text-[10px] font-bold ${
                    pm.id === 'upi' ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {pm.sub}
                </span>
              </button>
            )
          })}
        </div>

        {(profile.paymentMode || 'upi') === 'upi' && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[10.5px] font-bold text-slate-500">UPI App:</span>
            {UPI_APPS.map((app) => {
              const active = (profile.upiApp || 'gpay') === app.id
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    onSaveProfile?.({ ...profile, upiApp: app.id })
                    onTriggerToast?.(`Preferred UPI app: ${app.label}`)
                  }}
                  className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-extrabold transition active:scale-95 ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {app.label}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Orders Activity Snapshot */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h4 className="text-[13.5px] font-extrabold text-slate-900">
            📦 {lang === 'hi' ? 'ऑर्डर समरी' : 'My Orders Summary'}
          </h4>
          <button
            type="button"
            onClick={onOpenOrders}
            className="cursor-pointer text-[11.5px] font-extrabold text-[#9D174D] hover:underline"
          >
            View All →
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl bg-emerald-50/80 py-2">
            <p className="text-[15px] font-black text-emerald-700">{stats.active}</p>
            <p className="text-[10px] font-bold text-emerald-800">Active</p>
          </div>
          <div className="rounded-xl bg-blue-50/80 py-2">
            <p className="text-[15px] font-black text-blue-700">{stats.completed}</p>
            <p className="text-[10px] font-bold text-blue-800">Done</p>
          </div>
          <div className="rounded-xl bg-pink-50/80 py-2">
            <p className="text-[15px] font-black text-[#9D174D]">{stats.buyCount}</p>
            <p className="text-[10px] font-bold text-[#9D174D]">Buy</p>
          </div>
          <div className="rounded-xl bg-purple-50/80 py-2">
            <p className="text-[15px] font-black text-[#6D28D9]">{stats.sellCount}</p>
            <p className="text-[10px] font-bold text-[#6D28D9]">Sell</p>
          </div>
        </div>

        {latestOrder ? (
          <button
            type="button"
            onClick={onOpenOrders}
            className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-left transition hover:bg-slate-100 active:scale-[0.99]"
          >
            {latestOrder.image && (
              <img
                src={latestOrder.image}
                alt={latestOrder.itemName}
                className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-1 mix-blend-multiply"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-extrabold text-slate-900">
                {latestOrder.itemName}
              </p>
              <p className="truncate text-[10.5px] font-semibold text-slate-500">
                #{latestOrder.refId} • {latestOrder.orderType === 'buy' ? 'Buy Order' : 'Sell Pickup'}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[12.5px] font-black text-slate-900">
                {formatINR(latestOrder.finalPrice)}
              </p>
              <span className="text-[10px] font-extrabold text-[#9D174D]">Track ›</span>
            </div>
          </button>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="text-[11.5px] font-medium text-slate-600">No orders placed yet.</p>
            <button
              type="button"
              onClick={onBrowseBuy}
              className="cursor-pointer rounded-lg bg-[#9D174D] px-3 py-1.5 text-[11px] font-extrabold text-white"
            >
              Shop Now
            </button>
          </div>
        )}
      </section>

      {/* Phone City Benefits & Quick Actions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenOrders}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition hover:border-pink-300 hover:bg-pink-50/50 active:scale-[0.98]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-sm">
              📦
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-extrabold text-slate-900">My Orders</p>
              <p className="truncate text-[10px] font-semibold text-slate-500">Track & manage</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50 active:scale-[0.98]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-sm">
              💬
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-extrabold text-slate-900">Help & Support</p>
              <p className="truncate text-[10px] font-semibold text-slate-500">36+ instant FAQs</p>
            </div>
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg bg-emerald-50/70 px-1 py-1.5 text-[9.5px] font-extrabold text-emerald-800">
            🛡️ 6-Mo Warranty
          </div>
          <div className="rounded-lg bg-amber-50/70 px-1 py-1.5 text-[9.5px] font-extrabold text-amber-800">
            ✓ 32-Pt Check
          </div>
          <div className="rounded-lg bg-purple-50/70 px-1 py-1.5 text-[9.5px] font-extrabold text-[#5B21B6]">
            ⚡ 0% Sell Fee
          </div>
        </div>
      </section>
    </div>
  )
}
