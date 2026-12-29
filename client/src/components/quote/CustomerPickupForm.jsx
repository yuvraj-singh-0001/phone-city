import { useState } from 'react'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  assignPickupDate,
  detectCurrentLocation,
} from '../../data/indiaLocations'

export function CustomerPickupForm({
  value,
  onChange,
  onError,
  invalidFields = [],
  onClearField,
  className = '',
  compactDesktop = false,
}) {
  const [detecting, setDetecting] = useState(false)
  const [detectMsg, setDetectMsg] = useState('')

  const hasErr = (key) => invalidFields.includes(key)

  const setField = (patch) => {
    onChange({ ...value, ...patch })
    if (onClearField) Object.keys(patch).forEach((k) => onClearField(k))
    if (onError) onError('')
  }

  const inputCls = (key, extra = '') =>
    `mt-1 w-full min-h-[44px] rounded-lg border px-3 py-2.5 text-[13px] font-semibold text-slate-900 transition focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
      compactDesktop
        ? 'lg:min-h-[38px] lg:rounded-lg lg:px-2.5 lg:py-1.5 lg:text-[12.5px]'
        : 'lg:min-h-12 lg:rounded-xl lg:px-3.5'
    } ${
      hasErr(key)
        ? 'border-rose-500 bg-rose-50/75 ring-2 ring-rose-200 focus:border-rose-500'
        : 'border-slate-200 bg-slate-50 focus:border-[#6D28D9]'
    } ${extra}`

  const districtOptions = value.state
    ? INDIA_STATES_DISTRICTS[value.state] || []
    : []

  const hasCustomDistrict =
    value.district && !districtOptions.includes(value.district)

  const handleAutoDetect = async () => {
    setDetecting(true)
    setDetectMsg('')
    try {
      const loc = await detectCurrentLocation()
      onChange({
        ...value,
        state: loc.state || value.state,
        district: loc.district || value.district,
        area: loc.area || value.area,
        pincode: loc.pincode || value.pincode,
      })
      if (onClearField) {
        if (loc.state) onClearField('state')
        if (loc.district) onClearField('district')
        if (loc.area) onClearField('area')
        if (loc.pincode) onClearField('pincode')
      }
      setDetectMsg(`✓ Detected ${loc.displayCity} (${loc.source === 'gps' ? 'GPS' : 'IP'})`)
      if (onError) onError('')
    } catch {
      setDetectMsg('Could not detect automatically — please select below.')
    } finally {
      setDetecting(false)
    }
  }

  const handleQrUpload = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setField({ qrUrl: reader.result, qrName: file.name })
    reader.readAsDataURL(file)
  }

  const scheduled =
    value.state && value.district ? assignPickupDate(value.state, value.district) : null

  return (
    <div className={`space-y-3 ${compactDesktop ? 'lg:space-y-3' : 'lg:space-y-4'} ${className}`}>
      {/* Customer Contact Details */}
      <div className={`space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 lg:grid lg:grid-cols-4 lg:gap-x-3 lg:gap-y-2 lg:space-y-0 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:border-slate-200/80 lg:bg-transparent lg:p-0 ${compactDesktop ? 'lg:pb-3' : 'lg:pb-5'} lg:shadow-none`}>
        <div className="flex items-center justify-between lg:col-span-4">
          <h4 className={`text-[14px] font-extrabold text-slate-900 ${compactDesktop ? 'lg:text-[13px]' : 'lg:text-base'}`}>Customer Details</h4>
          <span className="text-[11px] font-semibold text-slate-500">* Required</span>
        </div>

        <div data-q-key="name">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-bold text-slate-700">Full Name *</label>
            {hasErr('name') && <span className="text-[11px] font-extrabold text-rose-600">Required</span>}
          </div>
          <input
            type="text"
            value={value.name}
            onChange={(e) => setField({ name: e.target.value })}
            placeholder="Enter your full name"
            className={inputCls('name')}
          />
        </div>

        <div data-q-key="email">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-bold text-slate-700">Gmail / Email *</label>
            {hasErr('email') && (
              <span className="text-[11px] font-extrabold text-rose-600">Valid email required</span>
            )}
          </div>
          <input
            type="email"
            value={value.email}
            onChange={(e) => setField({ email: e.target.value })}
            placeholder="example@gmail.com"
            className={inputCls('email')}
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-2">
          <div data-q-key="mobile">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-slate-700">Mobile Number *</label>
              {hasErr('mobile') && (
                <span className="text-[11px] font-extrabold text-rose-600">10 digits</span>
              )}
            </div>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={value.mobile}
              onChange={(e) => setField({ mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
              placeholder="10-digit mobile"
              className={inputCls('mobile')}
            />
          </div>
          <div>
            <label className="text-[12px] font-bold text-slate-700">Order / Alt Mobile</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={value.altMobile}
              onChange={(e) => setField({ altMobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
              placeholder="Optional number"
              className={inputCls('altMobile')}
            />
          </div>
        </div>
      </div>

      {/* Cascading Location: State -> District -> Area/Block/Village -> Pincode */}
      <div className={`space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 lg:grid lg:grid-cols-4 lg:gap-x-3 lg:gap-y-2 lg:space-y-0 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:border-slate-200/80 lg:bg-transparent lg:p-0 ${compactDesktop ? 'lg:pb-3' : 'lg:py-5'} lg:shadow-none`}>
        <div className="flex items-center justify-between gap-2 lg:col-span-4">
          <h4 className={`text-[14px] font-extrabold text-slate-900 ${compactDesktop ? 'lg:text-[13px]' : 'lg:text-base'}`}>Pickup Location</h4>
          <button
            type="button"
            onClick={handleAutoDetect}
            disabled={detecting}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-extrabold text-[#6D28D9] transition hover:bg-purple-100 active:scale-95 disabled:opacity-60"
          >
            <span>{detecting ? '⏳' : '📍'}</span>
            <span>{detecting ? 'Fetching...' : 'Auto Detect'}</span>
          </button>
        </div>

        {detectMsg && (
          <p className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700 lg:col-span-4">
            {detectMsg}
          </p>
        )}

        {/* 1. State (always enabled first!) */}
        <div data-q-key="state">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-bold text-slate-700">1. State *</label>
            {hasErr('state') && <span className="text-[11px] font-extrabold text-rose-600">Select State</span>}
          </div>
          <select
            value={value.state}
            onChange={(e) => setField({ state: e.target.value, district: '', area: '', pincode: '' })}
            className={inputCls('state', 'cursor-pointer')}
          >
            <option value="">-- Select State first --</option>
            {STATE_NAMES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* 2. District (unlocked ONLY after State!) */}
        <div data-q-key="district">
          <div className="flex items-center justify-between">
            <label className={`text-[12px] font-bold ${value.state ? 'text-slate-700' : 'text-slate-400'}`}>
              2. District * {!value.state && '(Select State first)'}
            </label>
            {hasErr('district') && (
              <span className="text-[11px] font-extrabold text-rose-600">Select District</span>
            )}
          </div>
          <select
            value={value.district}
            disabled={!value.state}
            onChange={(e) => setField({ district: e.target.value, area: '', pincode: '' })}
            className={inputCls('district', 'cursor-pointer')}
          >
            <option value="">-- Select District --</option>
            {hasCustomDistrict && (
              <option value={value.district}>{value.district}</option>
            )}
            {districtOptions.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* 3. Area / Block / Village (unlocked ONLY after District!) */}
        <div data-q-key="area">
          <div className="flex items-center justify-between">
            <label className={`text-[12px] font-bold ${value.district ? 'text-slate-700' : 'text-slate-400'}`}>
              3. Area / Block / Village *
            </label>
            {hasErr('area') && (
              <span className="text-[11px] font-extrabold text-rose-600">Required</span>
            )}
          </div>
          <input
            type="text"
            disabled={!value.district}
            value={value.area}
            onChange={(e) => setField({ area: e.target.value })}
            placeholder={value.district ? 'Enter area, block or village' : 'Select District first'}
            className={inputCls('area')}
          />
        </div>

        {/* 4. Pincode (unlocked ONLY after Area!) */}
        <div data-q-key="pincode">
          <div className="flex items-center justify-between">
            <label className={`text-[12px] font-bold ${value.area.trim() ? 'text-slate-700' : 'text-slate-400'}`}>
              4. Pincode (6 digits) *
            </label>
            {hasErr('pincode') && (
              <span className="text-[11px] font-extrabold text-rose-600">6 digits required</span>
            )}
          </div>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={6}
            disabled={!value.area.trim()}
            value={value.pincode}
            onChange={(e) => setField({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
            placeholder={value.area.trim() ? 'Enter 6-digit pincode' : 'Enter Area / Village first'}
            className={inputCls('pincode', 'tracking-wider')}
          />
        </div>

        {/* Live Assigned Pickup Date Banner */}
        {scheduled && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] lg:col-span-4">
            <div>
              <p className="font-extrabold text-emerald-800">{scheduled.badge}</p>
              <p className="font-semibold text-emerald-700">{scheduled.dateText}</p>
            </div>
            <span className="text-lg">🚚</span>
          </div>
        )}
      </div>

      {/* Payout Method: UPI / QR Code / Bank / Cash + Save Checkbox */}
      <div
        data-q-key="payoutMethod"
        className={`space-y-2 rounded-2xl border p-3.5 transition lg:col-span-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 ${compactDesktop ? 'lg:pb-2' : 'lg:py-5'} lg:shadow-none ${
          hasErr('payoutMethod')
            ? 'border-2 border-rose-400 bg-rose-50/60 ring-2 ring-rose-200'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <h4 className={`text-[14px] font-extrabold text-slate-900 ${compactDesktop ? 'lg:text-[13px]' : 'lg:text-base'}`}>Payment Mode *<span className="hidden font-bold text-slate-500 lg:inline"> (to receive money)</span></h4>
          {hasErr('payoutMethod') && (
            <span className="text-[11px] font-extrabold text-rose-600">Choose one</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['upi', '⚡ UPI ID'],
            ['qr', '📱 QR Code'],
            ['bank', '🏦 Bank'],
            ['cash', '💵 Cash'],
          ].map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setField({ payoutMethod: id })}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-[12.5px] font-bold transition active:scale-95 ${
                compactDesktop ? 'lg:min-h-[38px] lg:rounded-lg lg:py-1.5 lg:text-[12px]' : ''
              } ${
                value.payoutMethod === id
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {value.payoutMethod === 'upi' && (
          <div data-q-key="upiId">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-slate-700">Enter Your UPI ID *</label>
              {hasErr('upiId') && (
                <span className="text-[11px] font-extrabold text-rose-600">Valid UPI ID required</span>
              )}
            </div>
            <input
              type="text"
              value={value.upiId}
              onChange={(e) => setField({ upiId: e.target.value })}
              placeholder="name@upi / 9876543210@ybl"
              className={inputCls('upiId', 'focus:border-emerald-500')}
            />
          </div>
        )}

        {value.payoutMethod === 'qr' && (
          <div data-q-key="qrUrl">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-bold text-slate-700">Upload Your Payment QR Code *</label>
              {hasErr('qrUrl') && (
                <span className="text-[11px] font-extrabold text-rose-600">Upload QR image</span>
              )}
            </div>
            {value.qrUrl ? (
              <div className="relative mt-1.5 flex items-center gap-3 rounded-xl border border-emerald-400 bg-emerald-50/50 p-2">
                <img src={value.qrUrl} alt="Payment QR" className="h-16 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold text-emerald-800">✓ QR Attached</p>
                  <p className="truncate text-[11px] text-slate-500">{value.qrName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setField({ qrUrl: '', qrName: '' })}
                  className="cursor-pointer rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-white"
                >
                  ✕
                </button>
              </div>
            ) : (
              <label
                className={`mt-1.5 flex h-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed text-center transition hover:bg-emerald-50 ${
                  hasErr('qrUrl')
                    ? 'border-rose-500 bg-rose-50/70'
                    : 'border-emerald-400 bg-emerald-50/30'
                }`}
              >
                <span className="text-lg">📱</span>
                <span className="text-[12px] font-bold text-emerald-800">Tap to upload QR screenshot</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleQrUpload(e.target.files?.[0])}
                />
              </label>
            )}
          </div>
        )}

        {(value.payoutMethod === 'upi' || value.payoutMethod === 'qr') && (
          <button
            type="button"
            onClick={() => setField({ savePayment: !value.savePayment })}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-left text-[12px] font-semibold text-slate-700"
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-black ${
                value.savePayment
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-transparent'
              }`}
            >
              ✓
            </span>
            <span>Save my {value.payoutMethod === 'upi' ? 'UPI ID' : 'QR Code'} for instant payment</span>
          </button>
        )}
      </div>
    </div>
  )
}
