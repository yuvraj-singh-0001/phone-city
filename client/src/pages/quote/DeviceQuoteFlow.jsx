import { useEffect, useMemo, useRef, useState } from 'react'
import { CustomerPickupForm } from '../../components/quote/CustomerPickupForm'
import { assignPickupDate } from '../../data/indiaLocations'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num)).toLocaleString('en-IN')}`
}

function pctCut(base, pct) {
  return Math.round(base * pct)
}

function useAnimatedNumber(target, duration = 340) {
  const [display, setDisplay] = useState(target)
  const fromRef = useRef(target)

  useEffect(() => {
    const from = fromRef.current
    if (from === target) return
    const start = performance.now()
    let rafId
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(from + (target - from) * eased))
      if (t < 1) rafId = requestAnimationFrame(tick)
      else fromRef.current = target
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, duration])

  return display
}

const LAPTOP_QUESTIONS = [
  {
    id: 'variant',
    title: 'Choose RAM & Storage',
    options: [
      { id: 'base', label: '8GB / 256GB', pct: 0, isBase: true },
      { id: 'mid', label: '8GB / 512GB', bonusPct: 0.08, isBase: true },
      { id: 'pro', label: '16GB / 512GB', bonusPct: 0.16, isBase: true },
    ],
  },
  {
    id: 'power',
    title: 'Does the laptop turn on?',
    options: [
      { id: 'yes', label: 'Turns on normally', pct: 0 },
      { id: 'slow', label: 'Slow / Hangs', pct: 0.15 },
      { id: 'dead', label: 'Dead / Won’t boot', pct: 0.6 },
    ],
  },
  {
    id: 'display',
    title: 'Display condition',
    options: [
      { id: 'ok', label: 'Flawless screen', pct: 0 },
      { id: 'spots', label: 'Dead pixels / Spots', pct: 0.2 },
      { id: 'cracked', label: 'Cracked screen', pct: 0.35 },
    ],
  },
  {
    id: 'body',
    title: 'Body, Keyboard & Hinge',
    options: [
      { id: 'ok', label: 'Like new', pct: 0 },
      { id: 'light', label: 'Light scratches', pct: 0.05 },
      { id: 'faulty', label: 'Dents / Keys faulty', pct: 0.15 },
    ],
  },
  {
    id: 'battery',
    title: 'Battery backup',
    options: [
      { id: 'good', label: '4+ Hours', pct: 0 },
      { id: 'avg', label: '2–4 Hours', pct: 0.08 },
      { id: 'low', label: '<2 Hrs / Needs swap', pct: 0.18 },
    ],
  },
  {
    id: 'accessories',
    title: 'Charger & Box',
    options: [
      { id: 'both', label: 'Original Charger + Box', pct: 0 },
      { id: 'charger', label: 'Only Charger', pct: 0.03 },
      { id: 'none', label: 'Only Laptop', pct: 0.08 },
    ],
  },
  {
    id: 'warranty',
    title: 'Warranty status',
    options: [
      { id: 'yes', label: 'In Warranty', pct: 0 },
      { id: 'ended', label: 'Warranty Ended', pct: 0.05 },
    ],
  },
]

const EARBUDS_QUESTIONS = [
  {
    id: 'power',
    title: 'Power & Bluetooth pairing',
    options: [
      { id: 'yes', label: 'Pairs smoothly', pct: 0 },
      { id: 'drop', label: 'Connection drops', pct: 0.15 },
      { id: 'dead', label: 'Won’t pair / Dead', pct: 0.6 },
    ],
  },
  {
    id: 'sound',
    title: 'Sound & Mic quality',
    options: [
      { id: 'ok', label: 'Crystal clear', pct: 0 },
      { id: 'low', label: 'Low / Crackling', pct: 0.2 },
      { id: 'one-dead', label: 'One earbud dead', pct: 0.4 },
    ],
  },
  {
    id: 'body',
    title: 'Case & Earbuds condition',
    options: [
      { id: 'ok', label: 'Like new', pct: 0 },
      { id: 'light', label: 'Light scratches', pct: 0.06 },
      { id: 'broken', label: 'Broken hinge / case', pct: 0.2 },
    ],
  },
  {
    id: 'battery',
    title: 'Battery backup',
    options: [
      { id: 'good', label: '4+ Hours', pct: 0 },
      { id: 'avg', label: '2–4 Hours', pct: 0.1 },
      { id: 'low', label: '<2 Hours', pct: 0.22 },
    ],
  },
  {
    id: 'accessories',
    title: 'Charging Case, Cable & Box',
    options: [
      { id: 'all', label: 'All included', pct: 0 },
      { id: 'no-box', label: 'No Box / Cable', pct: 0.05 },
      { id: 'no-case', label: 'Missing Case', pct: 0.3 },
    ],
  },
  {
    id: 'warranty',
    title: 'Warranty status',
    options: [
      { id: 'yes', label: 'In Warranty', pct: 0 },
      { id: 'ended', label: 'Warranty Ended', pct: 0.06 },
    ],
  },
]

export function DeviceQuoteFlow({ item, detectedLocation, onClose, onConfirmBooking }) {
  const isLaptop = item?.category === 'laptops'
  const questions = isLaptop ? LAPTOP_QUESTIONS : EARBUDS_QUESTIONS
  const startBase = item?.priceValue || (isLaptop ? 42000 : 8500)

  const [step, setStep] = useState(0) // 0: Questions, 1: Final Lock & Photos
  const [answers, setAnswers] = useState({})
  const [hint, setHint] = useState('')
  const [missingKeys, setMissingKeys] = useState([])
  const [lastCut, setLastCut] = useState(0)
  const [pickupSlot, setPickupSlot] = useState(null)
  const [payoutMethod, setPayoutMethod] = useState(null)
  const [serial, setSerial] = useState('')
  const [photos, setPhotos] = useState({ front: null, back: null, damage: null, box: null })
  const [checks, setChecks] = useState({ owner: false, noLock: false, noEmi: false })
  const [formError, setFormError] = useState('')
  const [submittedRef, setSubmittedRef] = useState(null)
  const [submittedOrder, setSubmittedOrder] = useState(null)
  const [customer, setCustomer] = useState(() => ({
    name: '',
    email: '',
    mobile: '',
    altMobile: '',
    state: detectedLocation?.state || '',
    district: detectedLocation?.district || '',
    area: detectedLocation?.area || '',
    pincode: detectedLocation?.pincode || '',
    payoutMethod: '',
    upiId: '',
    qrUrl: '',
    qrName: '',
    savePayment: false,
  }))

  useEffect(() => {
    setStep(0)
    setAnswers({})
    setHint('')
    setMissingKeys([])
    setLastCut(0)
    setPickupSlot(null)
    setPayoutMethod(null)
    setSerial('')
    setPhotos({ front: null, back: null, damage: null, box: null })
    setChecks({ owner: false, noLock: false, noEmi: false })
    setFormError('')
    setSubmittedRef(null)
  }, [item])

  const basePrice = useMemo(() => {
    const vOpt = LAPTOP_QUESTIONS[0].options.find((o) => o.id === answers.variant)
    if (isLaptop && vOpt?.bonusPct) {
      return Math.round((startBase * (1 + vOpt.bonusPct)) / 100) * 100
    }
    return startBase
  }, [answers.variant, isLaptop, startBase])

  const deductions = useMemo(() => {
    const list = []
    questions.forEach((q) => {
      const picked = q.options.find((o) => o.id === answers[q.id])
      if (picked && picked.pct > 0) {
        list.push({ label: `${q.title}: ${picked.label}`, cut: pctCut(basePrice, picked.pct) })
      }
    })
    return list
  }, [answers, basePrice, questions])

  const totalCut = deductions.reduce((s, d) => s + d.cut, 0)
  const finalPrice = Math.max(
    Math.round((basePrice * 0.15) / 100) * 100,
    Math.round((basePrice - totalCut) / 100) * 100,
  )
  const animatedPrice = useAnimatedNumber(finalPrice, 340)

  const allAnswered = questions.every((q) => Boolean(answers[q.id]))
  const allChecked = checks.owner && checks.noLock && checks.noEmi
  const uploadedCount = Object.values(photos).filter(Boolean).length

  const handlePhoto = (slot, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhotos((p) => ({ ...p, [slot]: { name: file.name, url: reader.result } }))
    reader.readAsDataURL(file)
  }

  const clearMissing = (...keys) => {
    setMissingKeys((prev) => (prev.length ? prev.filter((k) => !keys.includes(k)) : prev))
  }

  const hasMissing = (key) => missingKeys.includes(key)

  const scrollToMissingKey = (key) => {
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-q-key="${key}"]`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const handleLock = () => {
    const missing = []
    if (!customer.name.trim()) missing.push('name')
    if (!customer.email.trim() || !customer.email.includes('@')) missing.push('email')
    if (customer.mobile.length !== 10) missing.push('mobile')
    if (!customer.state) missing.push('state')
    if (!customer.district) missing.push('district')
    if (!customer.area.trim()) missing.push('area')
    if (customer.pincode.length !== 6) missing.push('pincode')
    if (!customer.payoutMethod) missing.push('payoutMethod')
    if (customer.payoutMethod === 'upi' && !customer.upiId.includes('@')) missing.push('upiId')
    if (customer.payoutMethod === 'qr' && !customer.qrUrl) missing.push('qrUrl')
    if (!allChecked) missing.push('checks')

    if (missing.length > 0) {
      setMissingKeys(missing)
      setFormError('Please fill/select the highlighted red field(s) to lock your price.')
      scrollToMissingKey(missing[0])
      return
    }
    setMissingKeys([])
    setFormError('')
    const refId = `PC-${Math.floor(1000 + Math.random() * 9000)}`
    const schedule = assignPickupDate(customer.state, customer.district)
    const order = {
      refId,
      itemName: item.name,
      variantLabel: isLaptop ? answers.variant || 'Laptop' : 'Earbuds',
      image: item.image,
      finalPrice,
      payoutMethod: customer.payoutMethod,
      pickupBadge: schedule.badge,
      pickupDateText: schedule.dateText,
      photoCount: uploadedCount,
      customer: { ...customer },
      createdAt: new Date().toISOString(),
    }
    setSubmittedOrder(order)
    setSubmittedRef(refId)
  }

  if (!item) return null

  if (submittedRef && submittedOrder) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#2B0C62] via-[#541DB0] to-[#0F766E] p-5 text-white">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center text-slate-900 shadow-2xl">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/35" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-3xl font-black text-white shadow-lg">
              ✓
            </div>
          </div>
          <p className="mt-3 text-xs font-extrabold tracking-widest text-emerald-700 uppercase">
            Order Placed • {submittedRef}
          </p>
          <h2 className="mt-1 text-3xl font-black text-slate-900">{formatINR(finalPrice)}</h2>
          <p className="mt-1 text-sm font-medium text-slate-500">{item.name}</p>
          <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
            <div className="flex justify-between gap-2">
              <span>Assigned Pickup</span>
              <span className="text-right font-extrabold text-[#5B21B6]">{submittedOrder.pickupDateText}</span>
            </div>
            <div className="flex justify-between">
              <span>Payout</span>
              <span className="font-bold text-slate-800">{submittedOrder.payoutMethod.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span>Photos Attached</span>
              <span className="font-bold text-emerald-700">{uploadedCount} / 4</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onConfirmBooking(submittedOrder)}
            className="mt-5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#5E22B8] to-[#7C3AED] py-3 text-sm font-extrabold text-white shadow-lg active:scale-95"
          >
            View My Orders →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#2B0C62] via-[#541DB0] to-[#6D28D9]">
      {/* Top Bar */}
      <div className="shrink-0 px-4 pt-3 pb-1 text-white">
        <div className="mx-auto flex w-full max-w-xl items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep(0) : onClose())}
            className="flex cursor-pointer items-center gap-2 pt-0.5 text-base font-extrabold text-white active:scale-95"
          >
            <span className="text-xl leading-none">←</span>
            <span className="max-w-[190px] truncate">{item.name}</span>
          </button>
          <div className="flex flex-col items-end">
            <span className="rounded-full border-2 border-amber-300/90 bg-purple-950/40 px-3.5 py-0.5 text-[15px] font-black tabular-nums text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.38)]">
              {formatINR(animatedPrice)}
            </span>
            {lastCut > 0 ? (
              <span className="mt-1 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] leading-none font-extrabold text-white">
                −{formatINR(lastCut)}
              </span>
            ) : (
              <span className="mt-0.5 text-[11px] font-semibold text-purple-200">
                {step === 0 ? 'Step 1 / 2' : 'Final Step 2 / 2'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hero Product Stage (Real Studio WebP cutout!) */}
      <div className="shrink-0 px-4 py-3">
        <div className="mx-auto flex h-[175px] w-full max-w-sm items-center justify-center rounded-3xl bg-white/10 p-4 backdrop-blur-sm">
          <img
            src={item.image}
            alt={item.name}
            className={`max-h-full max-w-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.38)] transition-all duration-400 ${
              answers.power === 'dead' ? 'grayscale brightness-50' : ''
            }`}
          />
        </div>
      </div>

      {/* White Rounded Sheet */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-10px_30px_rgba(20,5,55,0.28)]">
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-200" />

        <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-5 sm:px-5">
          <div className="mx-auto w-full max-w-2xl space-y-4">
            {step === 0 ? (
              <>
                {questions.map((q) => (
                  <div
                    key={q.id}
                    data-q-key={q.id}
                    className={`rounded-2xl transition-all duration-200 ${
                      hasMissing(q.id)
                        ? 'border-2 border-rose-400 bg-rose-50/60 p-2.5 ring-2 ring-rose-200/80'
                        : ''
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <p className="text-[14px] font-extrabold text-slate-900">{q.title}</p>
                      {hasMissing(q.id) && (
                        <span className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                          Required
                        </span>
                      )}
                    </div>
                    <div className={`grid gap-2 ${q.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                      {q.options.map((opt) => {
                        const selected = answers[q.id] === opt.id
                        const cutAmt = opt.pct > 0 ? pctCut(basePrice, opt.pct) : 0
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                              clearMissing(q.id)
                              setHint('')
                              setLastCut(cutAmt)
                            }}
                            className={`flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition active:scale-95 ${
                              selected
                                ? cutAmt > 0
                                  ? 'border-rose-500 bg-rose-50 text-rose-800 ring-1 ring-rose-300'
                                  : 'border-[#6D28D9] bg-purple-50 text-[#4C1D95] ring-1 ring-purple-300'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <p className="text-[12.5px] leading-snug font-bold">{opt.label}</p>
                            {!opt.isBase && (
                              <p className={`mt-0.5 text-[11px] font-bold ${cutAmt === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {cutAmt === 0 ? 'No cut' : `−${formatINR(cutAmt)}`}
                              </p>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                {hint && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-[12.5px] font-bold text-rose-700">
                    {hint}
                  </p>
                )}
              </>
            ) : (
              <div className="space-y-3.5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-[13px]">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Best price</span>
                    <span>{formatINR(basePrice)}</span>
                  </div>
                  {deductions.map((d) => (
                    <div key={d.label} className="mt-1 flex justify-between text-slate-600">
                      <span className="truncate pr-2">{d.label}</span>
                      <span className="shrink-0 font-bold text-rose-600">−{formatINR(d.cut)}</span>
                    </div>
                  ))}
                  <div className="mt-2.5 flex justify-between border-t border-slate-200 pt-2.5 text-[15px] font-black text-slate-900">
                    <span>You get</span>
                    <span className="text-emerald-700">{formatINR(finalPrice)}</span>
                  </div>
                </div>

                <CustomerPickupForm
                  value={customer}
                  onChange={setCustomer}
                  onError={setFormError}
                  invalidFields={missingKeys}
                  onClearField={(k) => clearMissing(k)}
                />

                <div className="rounded-xl border border-slate-200 p-3.5">
                  <label htmlFor="pc-serial-input" className="text-[13px] font-extrabold text-slate-900">
                    {isLaptop ? 'Serial Number (optional)' : 'Serial / Box Number (optional)'}
                  </label>
                  <input
                    id="pc-serial-input"
                    type="text"
                    value={serial}
                    onChange={(e) => setSerial(e.target.value.toUpperCase().slice(0, 20))}
                    placeholder={isLaptop ? 'Enter laptop serial number' : 'Enter earbud serial number'}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[14px] font-bold focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5">
                  <p className="text-[13px] font-extrabold text-slate-900">
                    📷 Photos of your {isLaptop ? 'laptop' : 'earbuds'} (recommended)
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    {[
                      ['front', isLaptop ? 'Screen ON' : 'Earbuds + Case'],
                      ['back', isLaptop ? 'Keyboard / Body' : 'Back of Case'],
                      ['damage', 'Scratch or damage'],
                      ['box', 'Box or bill'],
                    ].map(([slot, label]) => {
                      const entry = photos[slot]
                      return entry ? (
                        <div key={slot} className="relative overflow-hidden rounded-xl border border-emerald-400">
                          <img src={entry.url} alt={label} className="h-24 w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPhotos((p) => ({ ...p, [slot]: null }))}
                            className="absolute top-1 right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-xs text-white"
                          >
                            ✕
                          </button>
                          <p className="truncate bg-white/95 px-2 py-1 text-[12px] font-bold text-slate-800">
                            ✓ {label}
                          </p>
                        </div>
                      ) : (
                        <label
                          key={slot}
                          className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-2 text-center hover:border-[#6D28D9]"
                        >
                          <span className="text-lg">📷</span>
                          <span className="text-[12px] leading-tight font-bold text-slate-700">{label}</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) => handlePhoto(slot, e.target.files?.[0])}
                          />
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div
                  data-q-key="checks"
                  className={`space-y-2 rounded-2xl transition ${
                    hasMissing('checks')
                      ? 'border-2 border-rose-400 bg-rose-50/60 p-2.5 ring-2 ring-rose-200/80'
                      : ''
                  }`}
                >
                  {hasMissing('checks') && (
                    <p className="text-[11.5px] font-extrabold text-rose-600">
                      Please tick all 3 declarations below *
                    </p>
                  )}
                  {[
                    ['owner', `I am the genuine owner of this ${isLaptop ? 'laptop' : 'device'}.`],
                    ['noLock', isLaptop ? 'No BIOS / iCloud / Windows lock.' : 'No Find My / account lock.'],
                    ['noEmi', 'Not on EMI / finance (or fully paid).'],
                  ].map(([k, txt]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setChecks((p) => {
                          const next = { ...p, [k]: !p[k] }
                          if (next.owner && next.noLock && next.noEmi) clearMissing('checks')
                          return next
                        })
                        if (formError) setFormError('')
                      }}
                      className={`flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                        checks[k]
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : hasMissing('checks')
                            ? 'border-rose-400 bg-white text-slate-800'
                            : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[10px] font-black ${
                          checks[k] ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{txt}</span>
                    </button>
                  ))}
                </div>

                {formError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-center text-[12.5px] font-bold text-rose-700">
                    {formError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            {step === 1 && (
              <div className="shrink-0">
                <p className="text-[11px] font-semibold text-slate-500">Exact Payout:</p>
                <p className="text-lg leading-tight font-black tabular-nums text-emerald-600">
                  {formatINR(animatedPrice)}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                if (step === 0) {
                  const missing = questions.filter((q) => !answers[q.id]).map((q) => q.id)
                  if (missing.length > 0) {
                    setMissingKeys(missing)
                    setHint('Please answer the highlighted red question(s) to continue.')
                    scrollToMissingKey(missing[0])
                    return
                  }
                  setMissingKeys([])
                  setHint('')
                  setStep(1)
                } else {
                  handleLock()
                }
              }}
              className={`flex-1 cursor-pointer rounded-xl bg-gradient-to-r py-3 text-[14px] font-extrabold text-white shadow-lg transition active:scale-[0.98] ${
                step === 0
                  ? allAnswered
                    ? 'from-[#6D28D9] to-[#8B5CF6]'
                    : 'from-slate-400 to-slate-500'
                  : allChecked && customer.state && customer.district && customer.payoutMethod
                    ? 'from-[#0F766E] to-[#10B981]'
                    : 'from-slate-400 to-slate-500'
              }`}
            >
              {step === 0 ? `See Final Price ${formatINR(animatedPrice)} →` : '🔒 Lock price & send my request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
