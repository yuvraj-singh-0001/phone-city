import { useState } from 'react'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  assignPickupDate,
  detectCurrentLocation,
} from '../../data/indiaLocations'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

const PAYOUT_OPTIONS = [
  { id: 'upi', label: 'UPI ID' },
  { id: 'qr', label: 'QR Code' },
  { id: 'bank', label: 'Bank' },
  { id: 'cash', label: 'Cash' },
]

export function DesktopPickupFormCard({
  item,
  variantLabel,
  basePrice,
  finalPrice,
  totalCut,
  deductions = [],
  customer,
  onChangeCustomer,
  imei,
  onChangeImei,
  photos,
  onPhotoChange,
  onRemovePhoto,
  checks,
  onToggleCheck,
  missingKeys = [],
  onClearField,
  formError,
  onSetFormError,
  onBackToQuote,
  onSubmit,
}) {
  const [formStep, setFormStep] = useState(1) // 1 | 2
  const [showCuts, setShowCuts] = useState(false)
  const [detecting, setDetecting] = useState(false)
  const [detectMsg, setDetectMsg] = useState('')

  const hasErr = (k) => missingKeys.includes(k)
  const imeiValid = imei.length === 15
  const uploadedPhotoCount = Object.values(photos || {}).filter(Boolean).length
  const districtOptions = customer.state ? INDIA_STATES_DISTRICTS[customer.state] || [] : []
  const hasCustomDistrict = customer.district && !districtOptions.includes(customer.district)
  const scheduled =
    customer.state && customer.district ? assignPickupDate(customer.state, customer.district) : null

  const patchCustomer = (patch) => {
    onChangeCustomer({ ...customer, ...patch })
    Object.keys(patch).forEach((k) => onClearField?.(k))
    if (formError) onSetFormError?.('')
  }

  const handleAutoDetect = async () => {
    setDetecting(true)
    setDetectMsg('')
    try {
      const loc = await detectCurrentLocation()
      onChangeCustomer({
        ...customer,
        state: loc.state || customer.state,
        district: loc.district || customer.district,
        area: loc.area || customer.area,
        pincode: loc.pincode || customer.pincode,
      })
      ;['state', 'district', 'area', 'pincode'].forEach((k) => {
        if (loc[k]) onClearField?.(k)
      })
      setDetectMsg(`✓ Detected ${loc.displayCity || loc.district || loc.state}`)
      if (formError) onSetFormError?.('')
    } catch {
      setDetectMsg('Could not auto-detect — please select below.')
    } finally {
      setDetecting(false)
    }
  }

  const handleQrUpload = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => patchCustomer({ qrUrl: reader.result, qrName: file.name })
    reader.readAsDataURL(file)
  }

  const validateStep1AndAdvance = () => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((customer.email || '').trim())
    const mobileOk = /^\d{10}$/.test(customer.mobile || '')
    const pinOk = /^\d{6}$/.test(customer.pincode || '')
    if (!customer.name?.trim() || !emailOk || !mobileOk || !customer.state || !customer.district || !customer.area?.trim() || !pinOk) {
      onSetFormError?.('Please complete all required (*) contact & location fields before continuing to Step 2.')
      return
    }
    onSetFormError?.('')
    setFormStep(2)
  }

  const inputCls = (key, extra = '') =>
    `mt-1.5 h-10 w-full rounded-lg border px-3 text-[13.5px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 transition focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
      hasErr(key)
        ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-200 focus:border-rose-500'
        : 'border-slate-300/90 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100'
    } ${extra}`

  return (
    <div className="mx-auto w-full max-w-5xl py-3">
      <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-[0_14px_45px_rgba(15,23,42,0.08)]">
        {/* 1. Warm Amber / Gold Header Strip (matches reference screenshot!) */}
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#F4C44E] via-[#F7CE68] to-[#EAB33A] px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[22px] font-black tracking-tight text-slate-950">
              Lock Price &amp; Pickup — {item.name}
            </h2>
            <p className="text-[12.5px] font-semibold text-slate-800/85">
              {variantLabel || 'Standard'} • Free Doorstep Pickup • Instant Payout on Spot
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="rounded-xl bg-slate-950/90 px-4 py-1.5 text-right shadow-sm">
              <span className="block text-[9.5px] font-bold tracking-wider text-amber-200/90 uppercase">
                You Get
              </span>
              <span className="text-[18px] leading-tight font-black text-amber-300 tabular-nums">
                {formatINR(finalPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={onBackToQuote}
              className="cursor-pointer rounded-xl border border-slate-900/20 bg-slate-900/10 px-3.5 py-2.5 text-[12.5px] font-extrabold text-slate-950 transition hover:bg-slate-900/20 active:scale-95"
            >
              ← Back
            </button>
          </div>
        </div>

        {/* 2. Payout / Receive Money Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-[#FFFDF8] px-6 py-2.5">
          <span className="text-[11.5px] font-black tracking-wide text-slate-700 uppercase">
            How to receive money in your account <span className="text-rose-500">*</span> :
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PAYOUT_OPTIONS.map((opt) => {
              const active = customer.payoutMethod === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => patchCustomer({ payoutMethod: opt.id })}
                  className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-[12.5px] font-bold transition active:scale-95 ${
                    active
                      ? 'border-amber-500 bg-amber-100 text-slate-950 ring-1 ring-amber-400'
                      : hasErr('payoutMethod')
                        ? 'border-rose-400 bg-rose-50 text-rose-700'
                        : 'border-slate-300/80 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50/50'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="px-6 py-4">
          {/* 3. Warm Notice Box + Collapsible Price Cuts Dropdown */}
          <div className="rounded-xl border border-amber-200/90 bg-[#FFFBEB] px-4 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-300/70 bg-amber-100 text-amber-800">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1">
                    <path d="M12 3l7.5 3.2v5.4c0 4.5-3 7.9-7.5 9.4-4.5-1.5-7.5-4.9-7.5-9.4V6.2L12 3Z" strokeLinejoin="round" />
                    <path d="m9.2 12.2 2 2 3.8-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="truncate text-[12.5px] font-medium text-slate-700">
                  <strong className="font-extrabold text-slate-900">Offer Summary:</strong>{' '}
                  Best Price <strong>{formatINR(basePrice)}</strong> •{' '}
                  <span className="font-bold text-rose-600">
                    {deductions.length} {deductions.length === 1 ? 'cut' : 'cuts'} (−{formatINR(totalCut)})
                  </span>{' '}
                  • Final Payout <strong className="text-emerald-700">{formatINR(finalPrice)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCuts((p) => !p)}
                aria-expanded={showCuts}
                className="shrink-0 cursor-pointer rounded-lg border border-amber-300 bg-white px-3 py-1 text-[11.5px] font-extrabold text-amber-900 transition hover:bg-amber-50"
              >
                {showCuts ? 'Hide Cuts ▴' : 'View Cuts ▾'}
              </button>
            </div>

            {showCuts && (
              <div className="mt-2.5 grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-amber-200/80 pt-2.5 text-[12px] lg:grid-cols-3">
                {deductions.length === 0 ? (
                  <p className="font-bold text-emerald-700">✓ Zero deductions — full payout value!</p>
                ) : (
                  deductions.map((d) => (
                    <div key={d.label} className="flex items-center justify-between gap-2">
                      <span className="truncate text-slate-600">{d.label}</span>
                      <span className="shrink-0 font-extrabold text-rose-600 tabular-nums">
                        −{formatINR(d.cut)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* 4. Clean Underline 2-Step Indicator (Exact match to reference!) */}
          <div className="mt-4 flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setFormStep(1)}
                className={`relative flex cursor-pointer items-center gap-2 pb-1 text-[13.5px] font-extrabold transition ${
                  formStep === 1 ? 'text-slate-950' : 'text-amber-700/75 hover:text-slate-800'
                }`}
              >
                <span
                  className={`flex h-5.5 w-5.5 items-center justify-center rounded-full text-[11px] font-black ${
                    formStep === 1 ? 'bg-slate-950 text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  1
                </span>
                <span>Step 1: Contact &amp; Location Details</span>
                {formStep === 1 && (
                  <span className="absolute right-0 -bottom-[9px] left-0 h-[2.5px] rounded-full bg-amber-500" />
                )}
              </button>

              <span className="text-slate-300">/</span>

              <button
                type="button"
                onClick={() => (formStep === 2 ? setFormStep(2) : validateStep1AndAdvance())}
                className={`relative flex cursor-pointer items-center gap-2 pb-1 text-[13.5px] font-extrabold transition ${
                  formStep === 2 ? 'text-slate-950' : 'text-amber-700/75 hover:text-slate-800'
                }`}
              >
                <span
                  className={`flex h-5.5 w-5.5 items-center justify-center rounded-full text-[11px] font-black ${
                    formStep === 2 ? 'bg-slate-950 text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  2
                </span>
                <span>Step 2: Payout, IMEI &amp; Confirm</span>
                {formStep === 2 && (
                  <span className="absolute right-0 -bottom-[9px] left-0 h-[2.5px] rounded-full bg-amber-500" />
                )}
              </button>
            </div>

            <span className="text-[12px] font-bold text-slate-500">
              Step {formStep} of 2
            </span>
          </div>

          {/* 5. STEP 1 OF 2 — Personal Contact & Location (Fits comfortably in 1 laptop screen!) */}
          {formStep === 1 && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-x-5 gap-y-3.5">
                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => patchCustomer({ name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className={inputCls('name')}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    Mobile / WhatsApp Number <span className="text-rose-500">*</span>
                  </label>
                  <div
                    className={`mt-1.5 flex h-10 overflow-hidden rounded-lg border transition focus-within:ring-2 ${
                      hasErr('mobile')
                        ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-200'
                        : 'border-slate-300/90 bg-white focus-within:border-amber-500 focus-within:ring-amber-100'
                    }`}
                  >
                    <span className="flex shrink-0 items-center whitespace-nowrap border-r border-slate-200 bg-amber-50/80 px-2.5 text-[11.5px] font-extrabold text-slate-700">
                      IN +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={customer.mobile}
                      onChange={(e) =>
                        patchCustomer({ mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                      }
                      placeholder="10-digit mobile number"
                      className="w-full bg-transparent px-3 text-[13.5px] font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => patchCustomer({ email: e.target.value })}
                    placeholder="e.g. rahul@gmail.com"
                    className={inputCls('email')}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    Alt Mobile (Optional)
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={customer.altMobile}
                    onChange={(e) =>
                      patchCustomer({ altMobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    placeholder="Alternate phone number"
                    className={inputCls('altMobile')}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[12.5px] font-bold text-slate-800">
                      1. State <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAutoDetect}
                      disabled={detecting}
                      className="cursor-pointer rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
                    >
                      {detecting ? 'Detecting...' : '📍 Auto Detect'}
                    </button>
                  </div>
                  <select
                    value={customer.state}
                    onChange={(e) =>
                      patchCustomer({ state: e.target.value, district: '', area: '', pincode: '' })
                    }
                    className={inputCls('state', 'cursor-pointer')}
                  >
                    <option value="">-- Select State First --</option>
                    {STATE_NAMES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    2. District <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={customer.district}
                    disabled={!customer.state}
                    onChange={(e) => patchCustomer({ district: e.target.value, area: '', pincode: '' })}
                    className={inputCls('district', 'cursor-pointer')}
                  >
                    <option value="">
                      {customer.state ? '-- Select District --' : '-- Select State First --'}
                    </option>
                    {hasCustomDistrict && (
                      <option value={customer.district}>{customer.district}</option>
                    )}
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-[12.5px] font-bold text-slate-800">
                    3. Area / Block / Village <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    disabled={!customer.district}
                    value={customer.area}
                    onChange={(e) => patchCustomer({ area: e.target.value })}
                    placeholder={
                      customer.district ? 'Enter locality, block or village' : 'Select District first'
                    }
                    className={inputCls('area')}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-bold text-slate-800">
                    4. Pincode (6 digits) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    disabled={!customer.area?.trim()}
                    value={customer.pincode}
                    onChange={(e) =>
                      patchCustomer({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                    }
                    placeholder="e.g. 110030"
                    className={inputCls('pincode', 'tracking-wider')}
                  />
                </div>
              </div>

              {(detectMsg || scheduled) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-[12px]">
                  <span className="font-bold text-emerald-800">
                    {detectMsg || `✓ Pickup Slot Ready: ${scheduled.badge}`}
                  </span>
                  {scheduled && (
                    <span className="font-extrabold text-emerald-700">
                      🚚 {scheduled.dateText}
                    </span>
                  )}
                </div>
              )}

              {formError && (
                <p className="rounded-xl bg-rose-50 px-4 py-2 text-[12.5px] font-bold text-rose-700">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[12px] font-medium text-slate-500">
                  All fields marked <span className="font-bold text-rose-500">*</span> are required.
                </span>
                <button
                  type="button"
                  onClick={validateStep1AndAdvance}
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-6 py-2.5 text-[13.5px] font-extrabold text-amber-300 shadow-md transition hover:brightness-110 active:scale-95"
                >
                  Next: Step 2 (Payout &amp; Confirm) →
                </button>
              </div>
            </div>
          )}

          {/* 6. STEP 2 OF 2 — Payout Details, IMEI, Photos & Declarations */}
          {formStep === 2 && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-5">
                {/* Payout Details */}
                <div className="space-y-2">
                  {customer.payoutMethod === 'upi' ? (
                    <div>
                      <label className="text-[12.5px] font-bold text-slate-800">
                        Enter Your UPI ID <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={customer.upiId}
                        onChange={(e) => patchCustomer({ upiId: e.target.value })}
                        placeholder="name@upi / 9876543210@ybl"
                        className={inputCls('upiId')}
                      />
                    </div>
                  ) : customer.payoutMethod === 'qr' ? (
                    <div>
                      <label className="text-[12.5px] font-bold text-slate-800">
                        Upload Payment QR Code <span className="text-rose-500">*</span>
                      </label>
                      {customer.qrUrl ? (
                        <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-emerald-400 bg-emerald-50/50 p-2">
                          <img src={customer.qrUrl} alt="QR" className="h-10 w-10 rounded object-cover" />
                          <span className="min-w-0 flex-1 truncate text-[12px] font-bold text-emerald-800">
                            ✓ {customer.qrName || 'QR Attached'}
                          </span>
                          <button
                            type="button"
                            onClick={() => patchCustomer({ qrUrl: '', qrName: '' })}
                            className="cursor-pointer rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label
                          className={`mt-1.5 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed text-[12.5px] font-bold transition hover:bg-amber-50/60 ${
                            hasErr('qrUrl')
                              ? 'border-rose-500 bg-rose-50 text-rose-700'
                              : 'border-amber-400 bg-amber-50/30 text-amber-900'
                          }`}
                        >
                          <span>📱 Upload QR screenshot</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleQrUpload(e.target.files?.[0])}
                          />
                        </label>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[12.5px] font-semibold text-slate-700">
                      {customer.payoutMethod === 'bank'
                        ? '🏦 Bank Transfer selected — executive verifies account at pickup.'
                        : customer.payoutMethod === 'cash'
                          ? '💵 Cash selected — instant cash paid at doorstep after check.'
                          : '☝ Please select how you want to receive money from the top bar above.'}
                    </div>
                  )}

                  {(customer.payoutMethod === 'upi' || customer.payoutMethod === 'qr') && (
                    <button
                      type="button"
                      onClick={() => patchCustomer({ savePayment: !customer.savePayment })}
                      className="flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-slate-700"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border text-[9.5px] font-black ${
                          customer.savePayment
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>Save my {customer.payoutMethod === 'upi' ? 'UPI ID' : 'QR Code'} for instant payout</span>
                    </button>
                  )}
                </div>

                {/* IMEI Number */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[12.5px] font-bold text-slate-800">
                      IMEI Number (Optional • dial *#06#)
                    </label>
                    <span className={`text-[11px] font-extrabold ${imeiValid ? 'text-emerald-600' : 'text-slate-500'}`}>
                      {imeiValid ? '✓ 15/15' : `${imei.length}/15`}
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={15}
                    value={imei}
                    onChange={(e) => {
                      onChangeImei(e.target.value.replace(/\D/g, '').slice(0, 15))
                      onClearField?.('imei')
                      if (formError) onSetFormError?.('')
                    }}
                    placeholder="15-digit IMEI number"
                    className={inputCls('imei', 'tracking-widest')}
                  />
                </div>
              </div>

              {/* Compact 4-Slot Photo Upload Row */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-slate-800">
                    📷 Device Photos (Recommended)
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {uploadedPhotoCount} / 4 attached
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    ['front', 'Front (Screen On)'],
                    ['back', 'Back Panel'],
                    ['damage', 'Scratch / Damage'],
                    ['box', 'Box or Bill'],
                  ].map(([slot, label]) => {
                    const entry = photos?.[slot]
                    return entry ? (
                      <div key={slot} className="relative overflow-hidden rounded-xl border border-emerald-400">
                        <img src={entry.url} alt={label} className="h-18 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => onRemovePhoto?.(slot)}
                          className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/75 text-[10px] text-white"
                        >
                          ✕
                        </button>
                        <p className="truncate bg-white/95 px-2 py-0.5 text-[10.5px] font-bold text-slate-800">
                          ✓ {label}
                        </p>
                      </div>
                    ) : (
                      <label
                        key={slot}
                        className="flex h-18 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-2 text-center transition hover:border-amber-500 hover:bg-amber-50/40"
                      >
                        <span className="text-base">📷</span>
                        <span className="text-[11px] font-bold text-slate-700">{label}</span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) => onPhotoChange?.(slot, e.target.files?.[0])}
                        />
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* 3 Declaration Checkboxes in a Crisp Single Row */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  ['owner', 'I am the genuine owner.'],
                  ['noLock', 'No iCloud / Google / Mi lock.'],
                  ['noEmi', 'Not on EMI (or fully paid).'],
                ].map(([k, txt]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => onToggleCheck?.(k)}
                    className={`flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-[12px] font-bold transition ${
                      checks?.[k]
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : hasErr('checks')
                          ? 'border-rose-400 bg-rose-50/50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[9.5px] font-black ${
                        checks?.[k]
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span>{txt}</span>
                  </button>
                ))}
              </div>

              {formError && (
                <p className="rounded-xl bg-rose-50 px-4 py-2 text-[12.5px] font-bold text-rose-700">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setFormStep(1)}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[13px] font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95"
                >
                  ← Back to Step 1
                </button>
                <button
                  type="button"
                  onClick={onSubmit}
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] px-7 py-2.5 text-[14px] font-black text-white shadow-lg transition hover:brightness-105 active:scale-95"
                >
                  🔒 Lock Price &amp; Pickup • {formatINR(finalPrice)}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
