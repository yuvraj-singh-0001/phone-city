import { useEffect, useMemo, useRef, useState } from 'react'
import simplePhoneOn from '../../assets/quote/simple-phone-on.png'
import simplePhoneOff from '../../assets/quote/simple-phone-off.png'
import simplePhoneCracked from '../../assets/quote/simple-phone-cracked.png'
import simplePhoneBack from '../../assets/quote/simple-phone-back.png'
import simplePhoneBackBroken from '../../assets/quote/simple-phone-back-broken.png'
import simpleIphoneOn from '../../assets/quote/simple-iphone-on.png'
import simpleIphoneOff from '../../assets/quote/simple-iphone-off.png'
import simpleIphoneCracked from '../../assets/quote/simple-iphone-cracked.png'
import simpleIphoneBack from '../../assets/quote/simple-iphone-back.png'
import simpleIphoneBackBroken from '../../assets/quote/simple-iphone-back-broken.png'
import quoteBoxImg from '../../assets/quote/quote-box.png'
import quoteChargerImg from '../../assets/quote/quote-charger.png'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'
import { CustomerPickupForm } from '../../components/quote/CustomerPickupForm'
import { DesktopPickupFormCard } from '../../components/quote/DesktopPickupFormCard'
import { assignPickupDate } from '../../data/indiaLocations'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num)).toLocaleString('en-IN')}`
}

function pctCut(base, pct) {
  return Math.round(base * pct)
}

function useAnimatedNumber(target, duration = 360) {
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

function buildVariants(item) {
  const base = item?.priceValue || 40000
  const storageStr = item?.storage || '128GB'
  const baseGb = storageStr.includes('512')
    ? 512
    : storageStr.includes('256')
      ? 256
      : 128

  if (baseGb === 128) {
    return [
      { id: '128', label: '128GB', sub: 'Base', price: base },
      { id: '256', label: '256GB', sub: 'Popular', price: Math.round((base * 1.0972) / 100) * 100 },
      { id: '512', label: '512GB', sub: 'Max', price: Math.round((base * 1.21) / 100) * 100 },
    ]
  }
  return [
    { id: '128', label: '128GB', sub: 'Base', price: Math.round((base * 0.91) / 100) * 100 },
    { id: '256', label: '256GB', sub: 'Popular', price: base },
    { id: '512', label: '512GB', sub: 'Max', price: Math.round((base * 1.11) / 100) * 100 },
  ]
}

const EMPTY_STATE = {
  region: null,
  variantId: null,
  variantLabel: null,
  power: null,
  screen: null,
  battery: null,
  body: null,
  network: null,
  repaired: null,
  issues: [],
  hasBill: null,
  hasCharger: null,
  hasBox: null,
  hasPendingEmi: null,
  warranty: null,
}

// Standalone floating universal phone (no pedestal, no brand logo; back shown ONLY on Body step!)
function RealPhoneHeroStage({ item, state, basePrice, isIphone, step, lastCutLabel }) {
  const isDead = state.power === 'dead'
  const isSlow = state.power === 'slow'
  const isCrackedOrLines =
    state.screen === 'cracked' || state.screen === 'lines' || state.screen === 'deep'
  const isBackBroken = state.body === 'back-broken'

  const imgSet = isIphone
    ? {
        on: simpleIphoneOn,
        off: simpleIphoneOff,
        cracked: simpleIphoneCracked,
        back: simpleIphoneBack,
        backBroken: simpleIphoneBackBroken,
      }
    : {
        on: simplePhoneOn,
        off: simplePhoneOff,
        cracked: simplePhoneCracked,
        back: simplePhoneBack,
        backBroken: simplePhoneBackBroken,
      }

  let activeImg = imgSet.on
  let stateKey = `${isIphone ? 'ip' : 'an'}-on`
  if (isDead && step !== 2) {
    activeImg = imgSet.off
    stateKey = `${isIphone ? 'ip' : 'an'}-off`
  } else if (step === 2) {
    activeImg = isBackBroken ? imgSet.backBroken : imgSet.back
    stateKey = `${isIphone ? 'ip' : 'an'}-${isBackBroken ? 'back-broken' : 'back'}`
  } else if (isCrackedOrLines) {
    activeImg = imgSet.cracked
    stateKey = `${isIphone ? 'ip' : 'an'}-cracked`
  } else if (isDead) {
    activeImg = imgSet.off
    stateKey = `${isIphone ? 'ip' : 'an'}-off`
  }

  const screenCutAmt =
    state.screen === 'light'
      ? pctCut(basePrice, 0.05)
      : state.screen === 'deep'
        ? pctCut(basePrice, 0.12)
        : state.screen === 'cracked'
          ? pctCut(basePrice, 0.25)
          : state.screen === 'lines'
            ? pctCut(basePrice, 0.42)
            : 0

  return (
    <div className="relative mx-auto flex h-[236px] w-full max-w-[380px] items-center justify-center sm:h-[270px] lg:h-[min(60vh,470px)] lg:max-w-none">
      <div
        className={`pointer-events-none absolute h-52 w-52 rounded-full blur-3xl transition-colors duration-500 ${
          isDead
            ? 'bg-slate-950/45'
            : step === 1 && state.screen && state.screen !== 'flawless'
              ? 'bg-fuchsia-400/35'
              : step === 3 && state.hasPendingEmi === false
                ? 'bg-emerald-400/25'
                : 'bg-violet-300/35'
        }`}
      />

      {/* STEP 4: Floating Box & Charger reflect ONLY chosen answers */}
      {step === 3 && (
        <>
          <img
            src={quoteBoxImg}
            alt="Original Box"
            className={`pointer-events-none absolute left-1 top-6 z-20 w-[92px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.42)] transition-all duration-500 sm:left-0 sm:w-[106px] ${
              state.hasBox === true
                ? 'scale-100 opacity-100 -rotate-3'
                : state.hasBox === false
                  ? 'scale-75 opacity-20 grayscale -rotate-12'
                  : 'scale-90 opacity-60 -rotate-6'
            }`}
          />
          <img
            src={quoteChargerImg}
            alt="Original Charger"
            className={`pointer-events-none absolute right-1 top-2 z-20 w-[86px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.42)] transition-all duration-500 sm:right-0 sm:w-[100px] ${
              state.hasCharger === true
                ? 'scale-100 opacity-100 rotate-3'
                : state.hasCharger === false
                  ? 'scale-75 opacity-20 grayscale rotate-12'
                  : 'scale-90 opacity-60 rotate-6'
            }`}
          />
        </>
      )}

      {/* Standalone Upright Universal Phone */}
      <img
        key={stateKey}
        src={activeImg}
        alt={item?.name}
        className={`relative z-10 h-[218px] w-auto max-w-[82%] object-contain drop-shadow-[0_22px_36px_rgba(12,4,36,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[250px] lg:h-[min(54vh,420px)] ${
          isSlow ? 'blur-[0.6px] brightness-90' : ''
        } ${step === 0 ? '-rotate-[2deg] scale-[1.02]' : 'rotate-0'}`}
      />

      {/* Live green/pink lines when "Lines" selected */}
      {!isDead && step !== 2 && state.screen === 'lines' && (
        <div className="pointer-events-none absolute top-[12%] bottom-[12%] left-1/2 z-20 flex -translate-x-1/2 gap-5">
          <span className="h-full w-[2.5px] bg-emerald-400 shadow-[0_0_10px_#34d399]" />
          <span className="h-full w-[2px] bg-pink-500 shadow-[0_0_10px_#ec4899]" />
        </div>
      )}

      {/* STEP 1 badges show ONLY once user picks them */}
      {step === 0 && (state.region || state.variantLabel) && (
        <div className="pointer-events-none absolute left-2 top-6 z-20 flex flex-col gap-1.5">
          {isIphone && state.region && (
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold shadow-lg backdrop-blur-md ${
                state.region === 'indian'
                  ? 'border-emerald-300/60 bg-emerald-500/35 text-white lg:border-emerald-300 lg:bg-emerald-600 lg:text-white'
                  : 'border-amber-300/70 bg-amber-500/40 text-amber-100 lg:border-amber-400 lg:bg-amber-500 lg:text-slate-950'
              }`}
            >
              {state.region === 'indian' ? '🇮🇳 Indian' : '🌍 Global'}
            </span>
          )}
          {state.variantLabel && (
            <span className="rounded-lg border border-white/30 bg-white/15 px-2.5 py-1 text-xs font-extrabold text-white shadow-lg backdrop-blur-md lg:border-slate-800/15 lg:bg-slate-900 lg:text-amber-300">
              {state.variantLabel}
            </span>
          )}
        </div>
      )}

      {step === 0 && state.power && (
        <span
          className={`pointer-events-none absolute right-2 bottom-8 z-20 rounded-lg border px-2.5 py-1 text-xs font-extrabold shadow-lg backdrop-blur-md ${
            isDead
              ? 'border-rose-300/70 bg-rose-600/90 text-white'
              : isSlow
                ? 'border-amber-300/70 bg-amber-500/90 text-slate-950'
                : 'border-emerald-300/70 bg-emerald-500/80 text-white'
          }`}
        >
          {isDead ? '⏻ Screen OFF' : isSlow ? '⚠ Slow' : '● Power ON'}
        </span>
      )}

      {/* STEP 2 Callout shows ONLY after user chooses screen condition */}
      {step === 1 && !isDead && state.screen && (
        <div
          className={`pointer-events-none absolute right-1 top-[44%] z-30 -translate-y-1/2 rounded-xl border px-3 py-1.5 text-center shadow-[0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-md sm:right-2 ${
            state.screen === 'flawless'
              ? 'border-emerald-300/70 bg-emerald-500/45 text-white'
              : 'border-amber-200/70 bg-purple-950/65 text-white'
          }`}
        >
          <p className="text-xs leading-tight font-extrabold">
            {state.screen === 'flawless'
              ? 'Display OK ✓'
              : state.screen === 'lines'
                ? 'Display Lines'
                : state.screen === 'cracked'
                  ? 'Screen Damaged'
                  : state.screen === 'deep'
                    ? 'Deep Scratches'
                    : 'Light Scratches'}
          </p>
          {state.screen !== 'flawless' && (
            <p className="mt-0.5 text-[11px] font-bold text-amber-200">
              (−{formatINR(screenCutAmt)})
            </p>
          )}
        </div>
      )}

      {/* STEP 3 Callouts show ONLY selected issues / network */}
      {step === 2 && (state.network || state.issues.some((i) => i !== 'none')) && (
        <div className="pointer-events-none absolute right-2 top-5 z-20 flex flex-col items-end gap-1.5">
          {state.network && (
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-extrabold shadow-md backdrop-blur ${
                state.network === 'problem' ? 'bg-rose-600/90 text-white' : 'bg-emerald-500/80 text-white'
              }`}
            >
              {state.network === 'problem' ? '✕ No Signal' : '📶 5G OK'}
            </span>
          )}
          {state.issues.filter((i) => i !== 'none').slice(0, 3).map((iss) => (
            <span key={iss} className="rounded-lg bg-rose-500/90 px-2.5 py-0.5 text-xs font-bold text-white shadow-md">
              ⚠ {iss}
            </span>
          ))}
        </div>
      )}

      {/* STEP 4 Verified Shield shows ONLY once EMI answer is picked */}
      {step === 3 && state.hasPendingEmi !== null && (
        <div className="pointer-events-none absolute right-3 bottom-1 z-30 transition-all duration-400 sm:right-5">
          {state.hasPendingEmi === false ? (
            <img
              src={quoteShieldImg}
              alt="Zero EMI Verified • Free Pickup"
              className="w-[100px] drop-shadow-[0_12px_22px_rgba(0,0,0,0.45)] sm:w-[114px]"
            />
          ) : (
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-500 px-3 py-1.5 text-center text-slate-950 shadow-xl">
              <p className="text-xs leading-tight font-black">EMI Pending</p>
              <p className="text-[11px] font-bold">Verify at pickup</p>
            </div>
          )}
        </div>
      )}

      {lastCutLabel && step !== 1 && (
        <div className="pointer-events-none absolute bottom-1 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-rose-600/95 px-3 py-1 text-xs font-extrabold text-white shadow-lg">
          {lastCutLabel}
        </div>
      )}
    </div>
  )
}

export function QuotePage({ item, detectedLocation, onClose, onConfirmBooking }) {
  const isIphone = item?.brandId === 'apple'
  const variants = useMemo(() => buildVariants(item), [item])

  const [step, setStep] = useState(0)
  const suppressAutoAdvanceRef = useRef(false)
  const [animIn, setAnimIn] = useState(true)
  const [slideDir, setSlideDir] = useState(1)
  const [lastCutAmt, setLastCutAmt] = useState(0)
  const [lastCutLabel, setLastCutLabel] = useState('')
  const [stepHint, setStepHint] = useState('')
  const [missingKeys, setMissingKeys] = useState([])
  const [pickupSlot, setPickupSlot] = useState(null)
  const [payoutMethod, setPayoutMethod] = useState(null)
  const [imei, setImei] = useState('')
  const [photos, setPhotos] = useState({ front: null, back: null, damage: null, box: null })
  const [checks, setChecks] = useState({ owner: false, noLock: false, noEmi: false })
  const [formError, setFormError] = useState('')
  const [submittedRef, setSubmittedRef] = useState(null)
  const [showCutsDropdown, setShowCutsDropdown] = useState(false)
  const [confirmAnimIn, setConfirmAnimIn] = useState(false)
  const [state, setState] = useState(EMPTY_STATE)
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
  const [submittedOrder, setSubmittedOrder] = useState(null)

  useEffect(() => {
    setStep(0)
    setLastCutAmt(0)
    setLastCutLabel('')
    setStepHint('')
    setMissingKeys([])
    setPickupSlot(null)
    setPayoutMethod(null)
    setImei('')
    setPhotos({ front: null, back: null, damage: null, box: null })
    setChecks({ owner: false, noLock: false, noEmi: false })
    setFormError('')
    setSubmittedRef(null)
    setState(EMPTY_STATE)
  }, [item])

  useEffect(() => {
    if (window.innerWidth >= 1024) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const selectedVariant = variants.find((v) => v.id === state.variantId) || variants[0]
  const basePrice = selectedVariant.price

  const deductions = useMemo(() => {
    const list = []
    if (isIphone && state.region === 'global') list.push({ label: 'Global iPhone', cut: pctCut(basePrice, 0.08) })
    if (state.power === 'slow') list.push({ label: 'Hangs or slow', cut: pctCut(basePrice, 0.12) })
    else if (state.power === 'dead') list.push({ label: 'Does not switch on / dead', cut: pctCut(basePrice, 0.6) })
    if (state.network === 'problem') list.push({ label: 'Network problem', cut: pctCut(basePrice, 0.22) })
    if (state.screen === 'light') list.push({ label: 'Light scratches on screen', cut: pctCut(basePrice, 0.05) })
    else if (state.screen === 'deep') list.push({ label: 'Deep scratches / marks', cut: pctCut(basePrice, 0.12) })
    else if (state.screen === 'cracked') list.push({ label: 'Cracked / broken screen', cut: pctCut(basePrice, 0.25) })
    else if (state.screen === 'lines') list.push({ label: 'Display lines / dead spots', cut: pctCut(basePrice, 0.42) })
    if (state.body === 'light') list.push({ label: 'Light scratches on body', cut: pctCut(basePrice, 0.03) })
    else if (state.body === 'dent') list.push({ label: 'Dent / worn edges', cut: pctCut(basePrice, 0.08) })
    else if (state.body === 'back-broken') list.push({ label: 'Back glass broken', cut: pctCut(basePrice, 0.1) })
    if (state.battery === 'fine') list.push({ label: 'Battery 80–90% (5–8 Hrs)', cut: pctCut(basePrice, 0.04) })
    else if (state.battery === 'drain') list.push({ label: 'Battery drains fast (<4 Hrs)', cut: pctCut(basePrice, 0.09) })
    else if (state.battery === 'replace') list.push({ label: 'Battery needs replacing', cut: pctCut(basePrice, 0.15) })
    const issueMap = {
      Camera: ['Camera (front/back)', 0.08],
      'Face ID': ['Fingerprint / Face ID', 0.05],
      'Speaker/Mic': ['Speaker / Mic', 0.05],
      Charging: ['Charging port', 0.07],
      'Wi-Fi': ['Wi-Fi / Bluetooth', 0.06],
      Buttons: ['Volume / power button', 0.03],
    }
    state.issues.forEach((k) => {
      if (issueMap[k]) list.push({ label: issueMap[k][0], cut: pctCut(basePrice, issueMap[k][1]) })
    })
    if (state.repaired === 'screen') list.push({ label: 'Screen replaced before', cut: pctCut(basePrice, 0.12) })
    else if (state.repaired === 'board') list.push({ label: 'Motherboard repaired', cut: pctCut(basePrice, 0.2) })
    else if (state.repaired === 'other') list.push({ label: 'Other repair', cut: pctCut(basePrice, 0.06) })
    if (state.hasBill === false && state.hasCharger === false && state.hasBox === false) {
      list.push({ label: 'Only mobile (no box/bill/charger)', cut: pctCut(basePrice, 0.05) })
    } else {
      if (state.hasBill === false) list.push({ label: 'No original bill', cut: Math.max(300, Math.round(pctCut(basePrice, 0.02) / 50) * 50) })
      if (state.hasCharger === false) list.push({ label: 'No original charger', cut: Math.max(250, Math.round(pctCut(basePrice, 0.015) / 50) * 50) })
      if (state.hasBox === false) list.push({ label: 'No original box', cut: Math.max(200, Math.round(pctCut(basePrice, 0.015) / 50) * 50) })
    }
    if (state.warranty === 'ended') list.push({ label: 'Warranty ended', cut: pctCut(basePrice, 0.03) })
    return list
  }, [basePrice, isIphone, state])

  const totalCut = deductions.reduce((sum, d) => sum + d.cut, 0)
  const finalPrice = Math.max(
    Math.round((basePrice * 0.15) / 100) * 100,
    Math.round((basePrice - totalCut) / 100) * 100,
  )
  const animatedPrice = useAnimatedNumber(finalPrice, 360)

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

  const qWrapCls = (key, extra = '') =>
    `rounded-2xl transition-all duration-200 ${
      hasMissing(key)
        ? 'border-2 border-rose-400 bg-rose-50/60 p-2.5 ring-2 ring-rose-200/80'
        : ''
    } ${extra}`

  const patchWithFlash = (patch, cutAmt = 0, label = '') => {
    setState((prev) => ({ ...prev, ...patch }))
    setStepHint('')
    clearMissing(...Object.keys(patch))
    setLastCutAmt(cutAmt)
    if (cutAmt > 0 && label) {
      setLastCutLabel(`${label} (−${formatINR(cutAmt)})`)
      setTimeout(() => setLastCutLabel(''), 1400)
    } else {
      setLastCutLabel('')
    }
  }

  const getStepMissingKeys = (s) => {
    const missing = []
    if (s === 0) {
      if (isIphone && !state.region) missing.push('region')
      if (!state.variantId) missing.push('variantId')
      if (!state.power) missing.push('power')
    } else if (s === 1) {
      if (!state.screen) missing.push('screen')
      if (!state.battery) missing.push('battery')
    } else if (s === 2) {
      if (!state.body) missing.push('body')
      if (!state.network) missing.push('network')
      if (state.issues.length === 0) missing.push('issues')
      if (!state.repaired) missing.push('repaired')
    } else if (s === 3) {
      if (state.hasBill === null) missing.push('hasBill')
      if (state.hasCharger === null) missing.push('hasCharger')
      if (state.hasBox === null) missing.push('hasBox')
      if (state.hasPendingEmi === null) missing.push('hasPendingEmi')
      if (state.warranty === null) missing.push('warranty')
    }
    return missing
  }

  // Strict step completion check so nothing is skipped silently!
  const isStepComplete = (s) => getStepMissingKeys(s).length === 0

  const goStep = (next, skipCheck = false) => {
    if (!skipCheck && next > step) {
      const missing = getStepMissingKeys(step)
      if (missing.length > 0) {
        setMissingKeys(missing)
        setStepHint('Please answer the highlighted red option(s) to continue.')
        scrollToMissingKey(missing[0])
        return
      }
    }
    setStepHint('')
    setMissingKeys([])
    if (next < step) suppressAutoAdvanceRef.current = true
    setSlideDir(next >= step ? 1 : -1)
    setAnimIn(false)
    setLastCutLabel('')
    setTimeout(() => {
      setStep(next)
      setAnimIn(true)
    }, 150)
  }

  useEffect(() => {
    if (step > 3 || !isStepComplete(step) || window.innerWidth < 1024) return
    if (suppressAutoAdvanceRef.current) {
      suppressAutoAdvanceRef.current = false
      return
    }
    const timer = setTimeout(() => goStep(step + 1), 650)
    return () => clearTimeout(timer)
  }, [step, state, isIphone])

  const toggleIssue = (key) => {
    setStepHint('')
    clearMissing('issues')
    if (key === 'none') {
      patchWithFlash({ issues: ['none'] }, 0, '')
      return
    }
    setState((prev) => {
      const cleaned = prev.issues.filter((i) => i !== 'none')
      const next = cleaned.includes(key) ? cleaned.filter((i) => i !== key) : [...cleaned, key]
      return { ...prev, issues: next }
    })
  }

  const handlePhotoChange = (slot, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhotos((prev) => ({ ...prev, [slot]: { name: file.name, url: reader.result } }))
    reader.readAsDataURL(file)
  }

  const uploadedPhotoCount = Object.values(photos).filter(Boolean).length
  const allChecked = checks.owner && checks.noLock && checks.noEmi
  const imeiValid = imei.length === 15

  const handleLockAndSubmit = () => {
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
    if (imei.length > 0 && !imeiValid) missing.push('imei')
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
      variantLabel: state.variantLabel || 'Standard',
      image: item.image,
      finalPrice,
      payoutMethod: customer.payoutMethod,
      pickupBadge: schedule.badge,
      pickupDateText: schedule.dateText,
      imei: imeiValid ? imei : '',
      photoCount: uploadedPhotoCount,
      customer: { ...customer },
      createdAt: new Date().toISOString(),
    }
    setSubmittedOrder(order)
    setSubmittedRef(refId)
    setConfirmAnimIn(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setConfirmAnimIn(true)))
    // Gentle success chime (same feel on both mobile & laptop)
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        const ctx = new AudioCtx()
        ;[523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.value = freq
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.09)
          gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + idx * 0.09 + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.09 + 0.35)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(ctx.currentTime + idx * 0.09)
          osc.stop(ctx.currentTime + idx * 0.09 + 0.38)
        })
      }
    } catch {
      // ignore blocked audio
    }
  }

  // Smooth auto-redirect straight into My Orders after 2.2s on both mobile & laptop
  useEffect(() => {
    if (!submittedRef || !submittedOrder) return undefined
    const t = setTimeout(() => {
      onConfirmBooking(submittedOrder)
    }, 2200)
    return () => clearTimeout(t)
  }, [submittedRef, submittedOrder, onConfirmBooking])

  if (!item) return null

  const titles = [item.name, 'Display Condition', 'Body & Issues', 'Final Valuation', 'Lock Price & Pickup']
  const isVerify = step === 4

  if (submittedRef && submittedOrder) {
    return (
      <div className="fixed inset-0 z-[140] flex flex-col items-center justify-center bg-gradient-to-br from-[#2B0C62]/95 via-[#541DB0]/95 to-[#0F766E]/95 p-5 text-white backdrop-blur-sm">
        <div
          className={`w-full max-w-md rounded-3xl bg-white p-6 text-center text-slate-900 shadow-2xl transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            confirmAnimIn ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-6 scale-90 opacity-0'
          }`}
        >
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/35" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-3xl font-black text-white shadow-lg">
              ✓
            </div>
          </div>
          <p className="mt-3 text-xs font-extrabold tracking-widest text-emerald-700 uppercase">
            Order Confirmed • {submittedRef}
          </p>
          <h2 className="mt-1 text-3xl font-black text-slate-900">{formatINR(finalPrice)}</h2>
          <p className="mt-1 text-sm font-bold text-slate-600">
            {item.name} ({state.variantLabel})
          </p>
          <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
            <div className="flex justify-between gap-2">
              <span>Assigned Pickup</span>
              <span className="text-right font-extrabold text-[#5B21B6]">{submittedOrder.pickupDateText}</span>
            </div>
            <div className="flex justify-between">
              <span>Payout</span>
              <span className="font-bold text-slate-800">{submittedOrder.payoutMethod.toUpperCase()}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Address</span>
              <span className="truncate font-bold text-slate-800">
                {customer.area}, {customer.district}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Photos Attached</span>
              <span className="font-bold text-emerald-700">{uploadedPhotoCount} / 4</span>
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-1.5 rounded-full bg-emerald-500 transition-all duration-[2100ms] ease-linear"
              style={{ width: confirmAnimIn ? '100%' : '0%' }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-slate-400">
            Moving to My Orders...
          </p>
          <button
            type="button"
            onClick={() => onConfirmBooking(submittedOrder)}
            className="mt-3 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#5E22B8] to-[#7C3AED] py-3 text-sm font-extrabold text-white shadow-lg transition hover:brightness-105 active:scale-95"
          >
            View My Orders →
          </button>
        </div>
      </div>
    )
  }

  const heroSlideClass = animIn
    ? 'translate-x-0 scale-100 opacity-100'
    : slideDir > 0
      ? 'translate-x-10 scale-95 opacity-0'
      : '-translate-x-10 scale-95 opacity-0'

  const sheetSlideClass = animIn
    ? 'translate-x-0 opacity-100'
    : slideDir > 0
      ? '-translate-x-5 opacity-0'
      : 'translate-x-5 opacity-0'

  const canAdvance = isStepComplete(step)

  return (
    <div className={`fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#2B0C62] via-[#541DB0] to-[#6D28D9] lg:relative lg:inset-auto lg:z-auto lg:block lg:min-h-[calc(100vh-148px)] lg:bg-gradient-to-br lg:from-[#FFF8E4] lg:via-[#FCFBF7] lg:to-[#FFF4D6] lg:px-6 lg:py-5`}>
      {/* Desktop Unified Warm Gold Card Wrapper for Steps 1–4 */}
      <div className={`flex flex-1 flex-col overflow-hidden ${isVerify ? 'lg:block lg:overflow-visible' : 'lg:mx-auto lg:grid lg:w-full lg:max-w-[1220px] lg:flex-none lg:grid-cols-[minmax(360px,0.82fr)_minmax(0,1.18fr)] lg:overflow-hidden lg:rounded-2xl lg:border lg:border-amber-200/80 lg:bg-white lg:shadow-[0_14px_45px_rgba(15,23,42,0.08)] xl:max-w-[1280px]'}`}>
      {/* Desktop Full-Width Amber Header Bar (Steps 1–4) */}
      {!isVerify && (
        <div className="hidden items-center justify-between gap-4 bg-gradient-to-r from-[#F4C44E] via-[#F7CE68] to-[#EAB33A] px-7 py-4 lg:col-span-2 lg:flex">
          <div className="min-w-0">
            <h2 className="truncate text-[21px] font-black tracking-tight text-slate-950">
              {step === 0 ? item.name : `${item.name} — ${titles[step]}`}
            </h2>
            <p className="mt-0.5 text-[12.5px] font-semibold text-slate-800/85">
              Step {step + 1} of 5 • Answer honestly for exact instant quote
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-xl bg-slate-950/90 px-4 py-1.5 text-right shadow-sm">
              <span className="block text-[9px] font-bold tracking-wider text-amber-200/90 uppercase">
                Estimated Payout
              </span>
              <span className="text-[18px] leading-tight font-black text-amber-300 tabular-nums">
                {formatINR(animatedPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => (step > 0 ? goStep(step - 1, true) : onClose())}
              className="cursor-pointer rounded-xl border border-slate-900/20 bg-slate-900/10 px-4 py-2.5 text-[12.5px] font-extrabold text-slate-950 transition hover:bg-slate-900/20 active:scale-95"
            >
              ← Back
            </button>
          </div>
        </div>
      )}

      {/* Mobile Top Bar (100% Untouched) */}
      <div className="shrink-0 px-4 pt-3 pb-1 text-white lg:hidden">
        <div className="mx-auto flex w-full max-w-xl items-start justify-between gap-2 lg:max-w-none">
          <button
            type="button"
            onClick={() => (step > 0 ? goStep(step - 1, true) : onClose())}
            className="flex cursor-pointer items-center gap-2 pt-0.5 text-base font-extrabold tracking-tight text-white transition active:scale-95"
          >
            <span className="text-xl leading-none">←</span>
            <span className="max-w-[190px] truncate">{titles[step]}</span>
          </button>

          <div className="flex flex-col items-end">
            <span className="rounded-full border-2 border-amber-300/90 bg-purple-950/40 px-3.5 py-0.5 text-[15px] font-black tabular-nums text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.38)] backdrop-blur-sm">
              {formatINR(animatedPrice)}
            </span>
            {step === 3 ? (
              <span className="mt-1 rounded-full bg-amber-300 px-2 py-0.5 text-[11px] leading-none font-black text-slate-950">
                Final Payout
              </span>
            ) : lastCutAmt > 0 ? (
              <span className="mt-1 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] leading-none font-extrabold text-white">
                −{formatINR(lastCutAmt)}
              </span>
            ) : (
              <span className="mt-0.5 text-[11px] font-semibold text-purple-200">
                Step {step + 1} / 5
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Standalone Floating Phone Stage */}
      {!isVerify ? (
        <div className={`shrink-0 px-3 pb-1 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] lg:col-start-1 lg:row-start-2 lg:flex lg:items-center lg:justify-center lg:border-r lg:border-amber-200/60 lg:bg-gradient-to-b lg:from-[#FFFDF7] lg:to-[#FAF6EA] lg:px-8 lg:py-4 ${heroSlideClass}`}>
          <RealPhoneHeroStage
            item={item}
            state={state}
            basePrice={basePrice}
            isIphone={isIphone}
            step={step}
            lastCutLabel={lastCutLabel}
          />
        </div>
      ) : (
        <div className="shrink-0 px-4 pt-2 pb-4 text-center text-white lg:hidden">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-3 py-1 text-xs font-extrabold tracking-widest text-emerald-100 uppercase ring-1 ring-emerald-200/40">
            🔒 Final Locked Offer
          </span>
          <h2 className="mt-1 text-4xl font-black tabular-nums tracking-tight text-amber-200">
            {formatINR(animatedPrice)}
          </h2>
          <p className="text-xs font-medium text-purple-100">
            {item.name} ({state.variantLabel}) • Free Doorstep Pickup
          </p>
        </div>
      )}

      {/* Uniform Clean Paper-Like Bottom Sheet */}
      <div className={`flex flex-1 flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-10px_30px_rgba(20,5,55,0.28)] lg:overflow-visible lg:rounded-none lg:shadow-none ${isVerify ? 'lg:bg-transparent' : 'lg:col-start-2 lg:row-start-2 lg:justify-between'}`}>
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-200 lg:hidden" />

        {/* Slim Desktop Step Progress Strip Inside Card */}
        {!isVerify && (
          <div className="hidden items-center justify-between gap-4 border-b border-slate-100 bg-[#FFFDF8] px-8 py-2.5 lg:flex">
            <div className="flex items-center gap-3 text-[12px] font-bold">
              {['Specs', 'Display', 'Body', 'Extras', 'Lock Offer'].map((lbl, idx) => (
                <span
                  key={lbl}
                  className={`inline-flex items-center gap-1.5 ${
                    idx === step
                      ? 'font-extrabold text-slate-950'
                      : idx < step
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${
                      idx === step
                        ? 'bg-slate-950 text-amber-300'
                        : idx < step
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {idx < step ? '✓' : idx + 1}
                  </span>
                  <span>{lbl}</span>
                </span>
              ))}
            </div>
            <span className="text-[11.5px] font-bold text-slate-500">
              {step + 1} / 5
            </span>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto px-3.5 pt-3 pb-5 sm:px-5 lg:flex-none lg:overflow-visible ${isVerify ? 'lg:p-0' : 'lg:px-8 lg:pt-6 lg:pb-5'}`}>
          <div className={`mx-auto w-full max-w-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:max-w-none ${sheetSlideClass}`}>
            {/* STEP 1: Region + Variant + Power (ALL UNSELECTED BY DEFAULT!) */}
            {step === 0 && (
              <div className="space-y-3.5 lg:divide-y lg:divide-slate-200/80 lg:space-y-0">
                {isIphone && (
                  <div
                    data-q-key="region"
                    className={`${qWrapCls('region')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-1 lg:pb-5 lg:ring-0`}
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15.5px]">
                        <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">01</span>
                        Indian or Global iPhone?
                      </p>
                      {hasMissing('region') && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                          Required
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
                      {[
                        { id: 'indian', label: '🇮🇳 Indian iPhone' },
                        { id: 'global', label: '🌍 Global iPhone' },
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => patchWithFlash({ region: r.id }, r.id === 'global' ? pctCut(basePrice, 0.08) : 0, 'Global')}
                          className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-[13px] font-bold transition active:scale-95 lg:min-h-[46px] lg:text-[14px] ${
                            state.region === r.id
                              ? 'border-[#6D28D9] bg-purple-50 text-[#4C1D95] ring-2 ring-purple-200'
                              : 'border-slate-300/90 bg-white text-slate-800 hover:border-purple-300 hover:bg-purple-50/40'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  data-q-key="variantId"
                  className={`${qWrapCls('variantId')} lg:rounded-none lg:border-0 lg:px-0 lg:py-3.5 lg:ring-0`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">02</span>
                      Choose your variant
                    </h3>
                    {hasMissing('variantId') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 lg:gap-3">
                    {variants.map((v) => {
                      const active = state.variantId === v.id
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => patchWithFlash({ variantId: v.id, variantLabel: v.label }, 0, '')}
                          className={`relative flex min-h-[58px] cursor-pointer flex-col justify-center rounded-xl border px-2.5 py-2.5 text-left transition active:scale-95 lg:min-h-[60px] lg:items-center lg:px-3.5 lg:py-2 lg:text-center ${
                            active
                              ? 'border-[#6D28D9] bg-purple-50 ring-2 ring-purple-200'
                              : 'border-slate-300/90 bg-white hover:border-purple-300 hover:bg-purple-50/40'
                          }`}
                        >
                          {active && (
                            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">
                              ✓
                            </span>
                          )}
                          <p className="text-[13px] font-extrabold text-slate-900 lg:text-[14.5px]">{v.label}</p>
                          <p className="mt-0.5 text-[12px] font-bold text-[#6D28D9] lg:text-[14.5px] lg:font-black lg:tabular-nums">
                            {formatINR(v.price)}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div
                  data-q-key="power"
                  className={`${qWrapCls('power')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-3.5 lg:pb-1 lg:ring-0`}
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15.5px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">03</span>
                      Does the phone switch on?
                    </p>
                    {hasMissing('power') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 lg:gap-3">
                    {[
                      ['yes', 'ON ✓', 0],
                      ['slow', 'Slow', 0.12],
                      ['dead', 'Dead OFF', 0.6],
                    ].map(([id, lbl, pct]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchWithFlash({ power: id }, pctCut(basePrice, pct), lbl)}
                        className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border px-2.5 py-2.5 text-[13px] font-bold transition active:scale-95 lg:min-h-[46px] lg:text-[14px] ${
                          state.power === id
                            ? id === 'dead'
                              ? 'border-rose-500 bg-rose-500 text-white ring-2 ring-rose-200'
                              : id === 'slow'
                                ? 'border-amber-500 bg-amber-400 text-slate-950 ring-2 ring-amber-200'
                                : 'border-[#6D28D9] bg-[#6D28D9] text-white ring-2 ring-purple-200'
                            : 'border-slate-300/90 bg-white text-slate-800 hover:border-purple-300 hover:bg-purple-50/40'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DISPLAY CONDITION (ALL UNSELECTED BY DEFAULT!) — Unified Desktop Format Matching Step 1 */}
            {step === 1 && (
              <div className="space-y-3.5 lg:divide-y lg:divide-slate-200/80 lg:space-y-0">
                <div data-q-key="screen" className={`${qWrapCls('screen', 'space-y-3')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-1 lg:pb-4 lg:ring-0`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-2.5 text-[15px] font-extrabold text-slate-900">
                        <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">01</span>
                        Is your screen broken or scratched?
                      </h3>
                      <p className="hidden text-[12px] font-medium text-slate-500 lg:mt-0.5 lg:ml-8.5 lg:block">
                        Switch off the display and tilt under bright light to check clearly.
                      </p>
                    </div>
                    {hasMissing('screen') && (
                      <span className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
                    <button
                      type="button"
                      onClick={() => patchWithFlash({ screen: 'flawless' }, 0, '')}
                      className={`flex min-h-[122px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-3 py-4 text-center transition active:scale-95 lg:min-h-[58px] lg:flex-row lg:justify-between lg:rounded-xl lg:border lg:px-4 lg:py-2.5 lg:text-left ${
                        state.screen === 'flawless'
                          ? 'border-emerald-500 bg-emerald-50/70 shadow-sm lg:ring-2 lg:ring-emerald-200'
                          : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/25 lg:border-slate-300/90'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-lg font-black text-white lg:h-7 lg:w-7 lg:text-xs">
                          ✓
                        </span>
                        <span className="hidden text-[14px] font-extrabold text-slate-900 lg:inline">
                          Flawless Display
                        </span>
                      </span>
                      <p className="mt-2 text-[13px] leading-snug font-extrabold text-slate-900 lg:hidden">
                        Flawless Display
                      </p>
                      <p className="mt-0.5 text-[12px] font-semibold text-emerald-700 lg:mt-0">No cut</p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        patchWithFlash(
                          { screen: state.screen && state.screen !== 'flawless' ? state.screen : 'cracked' },
                          pctCut(basePrice, 0.25),
                          'Cracked',
                        )
                      }
                      className={`flex min-h-[122px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-3 py-4 text-center transition active:scale-95 lg:min-h-[58px] lg:flex-row lg:justify-between lg:rounded-xl lg:border lg:px-4 lg:py-2.5 lg:text-left ${
                        state.screen && state.screen !== 'flawless'
                          ? 'border-rose-400 bg-rose-50/75 shadow-sm lg:ring-2 lg:ring-rose-200'
                          : 'border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50/25 lg:border-slate-300/90'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500 text-lg font-black text-white lg:h-7 lg:w-7 lg:rounded-lg lg:text-xs">
                          !
                        </span>
                        <span className="hidden text-[14px] font-extrabold text-slate-900 lg:inline">
                          Cracked / Scratched
                        </span>
                      </span>
                      <p className="mt-2 text-[13px] leading-snug font-extrabold text-slate-900 lg:hidden">
                        Cracked / Scratched
                      </p>
                      <p className="mt-0.5 text-[12px] font-bold text-rose-600 lg:mt-0">Select type</p>
                    </button>
                  </div>

                  {state.screen && state.screen !== 'flawless' && (
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        ['light', 'Light', 0.05],
                        ['deep', 'Deep', 0.12],
                        ['cracked', 'Cracked', 0.25],
                        ['lines', 'Lines', 0.42],
                      ].map(([id, lbl, pct]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => patchWithFlash({ screen: id }, pctCut(basePrice, pct), lbl)}
                          className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border py-2 text-[12.5px] font-bold transition lg:min-h-[44px] lg:text-[13.5px] ${
                            state.screen === id
                              ? 'border-rose-500 bg-rose-500 text-white'
                              : 'border-rose-200 bg-rose-50/40 text-rose-700 hover:bg-rose-50'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div data-q-key="battery" className={`${qWrapCls('battery')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-4 lg:pb-1 lg:ring-0`}>
                  <div className="mb-1 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">02</span>
                      Battery backup
                    </p>
                    {hasMissing('battery') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="mb-2.5 text-[11px] font-medium text-slate-500 lg:ml-8.5 lg:text-[12px]">
                    How long does it last on a typical charge?
                  </p>
                  <div className="grid grid-cols-3 gap-2 lg:gap-3">
                    {[
                      ['best', '10+ Hrs', 0, 'No cut'],
                      ['fine', '5–8 Hrs', 0.04, 'Fine (80–90%)'],
                      ['drain', '<4 Hrs', 0.09, 'Drains fast'],
                    ].map(([id, lbl, pct, sub]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchWithFlash({ battery: id }, pctCut(basePrice, pct), lbl)}
                        className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-[13px] font-bold transition active:scale-95 lg:min-h-[56px] lg:text-[14px] ${
                          state.battery === id
                            ? 'border-[#6D28D9] bg-purple-50 text-[#4C1D95] ring-2 ring-purple-200'
                            : 'border-slate-300/90 bg-white text-slate-800 hover:border-purple-300 hover:bg-purple-50/35'
                        }`}
                      >
                        <span>{lbl}</span>
                        <span className={`hidden text-[11.5px] font-semibold lg:mt-0.5 lg:inline ${id === 'best' ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: BODY, NETWORK, ISSUES & REPAIRED (ALL UNSELECTED BY DEFAULT!) — Unified Desktop Format */}
            {step === 2 && (
              <div className="space-y-3.5 lg:divide-y lg:divide-slate-200/80 lg:space-y-0">
                <div data-q-key="body" className={`${qWrapCls('body')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-1 lg:pb-3.5 lg:ring-0`}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">01</span>
                      Body & Back Panel
                    </p>
                    {hasMissing('body') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
                    {[
                      ['flawless', 'Like New', 0],
                      ['light', 'Light Scratches', 0.03],
                      ['dent', 'Dent / Edges', 0.08],
                      ['back-broken', 'Back Broken', 0.1],
                    ].map(([id, lbl, pct]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchWithFlash({ body: id }, pctCut(basePrice, pct), lbl)}
                        className={`flex min-h-[58px] cursor-pointer flex-col justify-center rounded-xl border px-3 py-2.5 text-left transition active:scale-95 lg:min-h-[52px] lg:items-center lg:py-2 lg:text-center ${
                          state.body === id
                            ? 'border-[#6D28D9] bg-purple-50 text-[#4C1D95] ring-2 ring-purple-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/35 lg:border-slate-300/90'
                        }`}
                      >
                        <p className="text-[13px] font-bold">{lbl}</p>
                        <p className={`text-[12px] font-bold ${pct === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {pct === 0 ? 'No cut' : `−${formatINR(pctCut(basePrice, pct))}`}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div data-q-key="network" className={`${qWrapCls('network')} lg:rounded-none lg:border-0 lg:px-0 lg:py-3.5 lg:ring-0`}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">02</span>
                      Calls & Network
                    </p>
                    {hasMissing('network') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 lg:gap-3">
                    {[
                      ['ok', '✓ Working Fine', 0],
                      ['problem', 'Network Issue', 0.22],
                    ].map(([id, lbl, pct]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchWithFlash({ network: id }, pctCut(basePrice, pct), 'Network')}
                        className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border py-2.5 text-[13px] font-bold transition lg:min-h-[44px] lg:py-2 lg:text-[14px] ${
                          state.network === id
                            ? id === 'ok'
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 lg:ring-2 lg:ring-emerald-200'
                              : 'border-rose-500 bg-rose-50 text-rose-700 lg:ring-2 lg:ring-rose-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/35 lg:border-slate-300/90'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div data-q-key="issues" className={`${qWrapCls('issues')} lg:rounded-none lg:border-0 lg:px-0 lg:py-3.5 lg:ring-0`}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">03</span>
                      What is NOT working?
                    </p>
                    {hasMissing('issues') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {['none', 'Camera', 'Face ID', 'Speaker/Mic', 'Charging', 'Wi-Fi', 'Buttons'].map((k) => {
                      const active = state.issues.includes(k)
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => toggleIssue(k)}
                          className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-[13px] font-bold transition lg:min-h-[42px] ${
                            active
                              ? k === 'none'
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 lg:ring-2 lg:ring-emerald-200'
                                : 'border-rose-500 bg-rose-500 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/35 lg:border-slate-300/90'
                          }`}
                        >
                          {k === 'none' ? '✓ All Fine' : k}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div data-q-key="repaired" className={`${qWrapCls('repaired')} lg:rounded-none lg:border-0 lg:px-0 lg:pt-3.5 lg:pb-1 lg:ring-0`}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-900 lg:text-[15px]">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">04</span>
                      Repaired before?
                    </p>
                    {hasMissing('repaired') && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-2 lg:gap-2.5">
                    {[
                      ['never', 'Never', 0],
                      ['screen', 'Screen', 0.12],
                      ['board', 'Board', 0.2],
                      ['other', 'Other', 0.06],
                    ].map(([id, lbl, pct]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchWithFlash({ repaired: id }, pctCut(basePrice, pct), lbl)}
                        className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border py-2 text-[12.5px] font-bold transition lg:min-h-[44px] lg:text-[13.5px] ${
                          state.repaired === id
                            ? 'border-[#6D28D9] bg-purple-50 text-[#4C1D95] ring-2 ring-purple-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/35 lg:border-slate-300/90'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: ACCESSORIES & EMI (ALL UNSELECTED BY DEFAULT!) — Unified Desktop Format */}
            {step === 3 && (
              <div className="space-y-2.5 lg:divide-y lg:divide-slate-200/80 lg:space-y-0">
                <h3 className="text-[15.5px] font-extrabold text-slate-900 lg:pb-3">
                  Accessories & Payment Details
                </h3>

                {[
                  {
                    key: 'hasBill',
                    n: '1',
                    label: 'Original Bill',
                    val: state.hasBill,
                    noCut: Math.max(300, Math.round(pctCut(basePrice, 0.02) / 50) * 50),
                    onYes: () => patchWithFlash({ hasBill: true }, 0, ''),
                    onNo: () => patchWithFlash({ hasBill: false }, Math.max(300, Math.round(pctCut(basePrice, 0.02) / 50) * 50), 'No Bill'),
                  },
                  {
                    key: 'hasCharger',
                    n: '2',
                    label: 'Original Charger',
                    val: state.hasCharger,
                    noCut: Math.max(250, Math.round(pctCut(basePrice, 0.015) / 50) * 50),
                    onYes: () => patchWithFlash({ hasCharger: true }, 0, ''),
                    onNo: () => patchWithFlash({ hasCharger: false }, Math.max(250, Math.round(pctCut(basePrice, 0.015) / 50) * 50), 'No Charger'),
                  },
                  {
                    key: 'hasBox',
                    n: '3',
                    label: 'Original Box',
                    val: state.hasBox,
                    noCut: Math.max(200, Math.round(pctCut(basePrice, 0.015) / 50) * 50),
                    onYes: () => patchWithFlash({ hasBox: true }, 0, ''),
                    onNo: () => patchWithFlash({ hasBox: false }, Math.max(200, Math.round(pctCut(basePrice, 0.015) / 50) * 50), 'No Box'),
                  },
                ].map((row) => (
                  <div
                    key={row.n}
                    data-q-key={row.key}
                    className={`flex min-h-[58px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition lg:min-h-[60px] lg:rounded-none lg:border-0 lg:px-0 lg:py-3.5 ${
                      hasMissing(row.key)
                        ? 'border-2 border-rose-400 bg-rose-50/65 ring-2 ring-rose-200/80'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="flex items-center gap-2.5 text-[13px] font-bold text-slate-800 lg:text-[15px] lg:font-extrabold lg:text-slate-900">
                        <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">0{row.n}</span>
                        <span className="lg:hidden">{row.n}. </span>
                        {row.label}
                      </span>
                      {hasMissing(row.key) && (
                        <p className="text-[10.5px] font-extrabold text-rose-600">Required</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 lg:gap-2.5">
                      <button
                        type="button"
                        onClick={row.onYes}
                        className={`min-h-[38px] min-w-[60px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[82px] lg:rounded-xl lg:text-[13.5px] ${
                          row.val === true ? 'border-emerald-500 bg-emerald-50 text-emerald-700 lg:ring-2 lg:ring-emerald-200' : 'border-slate-200 bg-white text-slate-700 lg:border-slate-300/90'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={row.onNo}
                        className={`min-h-[38px] min-w-[92px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[120px] lg:rounded-xl lg:text-[13.5px] ${
                          row.val === false ? 'border-rose-500 bg-rose-50 text-rose-700 lg:ring-2 lg:ring-rose-200' : 'border-slate-200 bg-white text-rose-600 lg:border-slate-300/90'
                        }`}
                      >
                        No −{formatINR(row.noCut)}
                      </button>
                    </div>
                  </div>
                ))}

                <div
                  data-q-key="hasPendingEmi"
                  className={`flex min-h-[58px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition lg:min-h-[60px] lg:rounded-none lg:border-0 lg:px-0 lg:py-3.5 ${
                    hasMissing('hasPendingEmi')
                      ? 'border-2 border-rose-400 bg-rose-50/65 ring-2 ring-rose-200/80'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <span className="flex items-center gap-2.5 text-[13px] font-bold text-slate-800 lg:text-[15px] lg:font-extrabold lg:text-slate-900">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">04</span>
                      <span className="lg:hidden">4. </span>
                      Pending EMI?
                    </span>
                    {hasMissing('hasPendingEmi') && (
                      <p className="text-[10.5px] font-extrabold text-rose-600">Required</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 lg:gap-2.5">
                    <button
                      type="button"
                      onClick={() => patchWithFlash({ hasPendingEmi: false }, 0, '')}
                      className={`min-h-[38px] min-w-[76px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[100px] lg:rounded-xl lg:text-[13.5px] ${
                        state.hasPendingEmi === false ? 'border-emerald-500 bg-emerald-50 text-emerald-700 lg:ring-2 lg:ring-emerald-200' : 'border-slate-200 bg-white text-slate-700 lg:border-slate-300/90'
                      }`}
                    >
                      No EMI
                    </button>
                    <button
                      type="button"
                      onClick={() => patchWithFlash({ hasPendingEmi: true }, 0, '')}
                      className={`min-h-[38px] min-w-[76px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[100px] lg:rounded-xl lg:text-[13.5px] ${
                        state.hasPendingEmi === true ? 'border-amber-500 bg-amber-50 text-amber-800 lg:ring-2 lg:ring-amber-200' : 'border-slate-200 bg-white text-slate-700 lg:border-slate-300/90'
                      }`}
                    >
                      Yes
                    </button>
                  </div>
                </div>

                <div
                  data-q-key="warranty"
                  className={`flex min-h-[58px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition lg:min-h-[60px] lg:rounded-none lg:border-0 lg:px-0 lg:pt-3.5 lg:pb-1 ${
                    hasMissing('warranty')
                      ? 'border-2 border-rose-400 bg-rose-50/65 ring-2 ring-rose-200/80'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <span className="flex items-center gap-2.5 text-[13px] font-bold text-slate-800 lg:text-[15px] lg:font-extrabold lg:text-slate-900">
                      <span className="hidden h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] text-[11px] font-black text-white lg:inline-flex">05</span>
                      <span className="lg:hidden">5. </span>
                      Warranty Left?
                    </span>
                    {hasMissing('warranty') && (
                      <p className="text-[10.5px] font-extrabold text-rose-600">Required</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 lg:gap-2.5">
                    <button
                      type="button"
                      onClick={() => patchWithFlash({ warranty: 'yes' }, 0, '')}
                      className={`min-h-[38px] min-w-[76px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[100px] lg:rounded-xl lg:text-[13.5px] ${
                        state.warranty === 'yes' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 lg:ring-2 lg:ring-emerald-200' : 'border-slate-200 bg-white text-slate-700 lg:border-slate-300/90'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => patchWithFlash({ warranty: 'ended' }, pctCut(basePrice, 0.03), 'Warranty Ended')}
                      className={`min-h-[38px] min-w-[76px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition lg:min-h-[42px] lg:min-w-[100px] lg:rounded-xl lg:text-[13.5px] ${
                        state.warranty === 'ended' ? 'border-rose-500 bg-rose-50 text-rose-700 lg:ring-2 lg:ring-rose-200' : 'border-slate-200 bg-white text-rose-600 lg:border-slate-300/90'
                      }`}
                    >
                      Ended
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Desktop = Clean 2-Step Warm Gold Card (Exact Reference Match!) | Mobile = Untouched */}
            {step === 4 && (
              <>
                <div className="hidden lg:block">
                  <DesktopPickupFormCard
                    item={item}
                    variantLabel={state.variantLabel}
                    basePrice={basePrice}
                    finalPrice={finalPrice}
                    totalCut={totalCut}
                    deductions={deductions}
                    customer={customer}
                    onChangeCustomer={setCustomer}
                    imei={imei}
                    onChangeImei={setImei}
                    photos={photos}
                    onPhotoChange={handlePhotoChange}
                    onRemovePhoto={(slot) => setPhotos((p) => ({ ...p, [slot]: null }))}
                    checks={checks}
                    onToggleCheck={(k) => {
                      setChecks((p) => {
                        const next = { ...p, [k]: !p[k] }
                        if (next.owner && next.noLock && next.noEmi) clearMissing('checks')
                        return next
                      })
                      if (formError) setFormError('')
                    }}
                    missingKeys={missingKeys}
                    onClearField={(k) => clearMissing(k)}
                    formError={formError}
                    onSetFormError={setFormError}
                    onBackToQuote={() => goStep(3, true)}
                    onSubmit={handleLockAndSubmit}
                  />
                </div>

                {/* Mobile Step 5 stays 100% untouched (< lg) */}
                <div className="space-y-3.5 lg:hidden">
                {/* LEFT COLUMN: Compact Form (Customer + Location + Payment + IMEI + Declarations) */}
                <div className="space-y-3.5 lg:rounded-2xl lg:border lg:border-slate-200/90 lg:bg-white lg:p-4 lg:shadow-xs">
                  <CustomerPickupForm
                    value={customer}
                    onChange={setCustomer}
                    onError={setFormError}
                    invalidFields={missingKeys}
                    onClearField={(k) => clearMissing(k)}
                    compactDesktop
                  />

                  <div className="space-y-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-3 lg:space-y-0 lg:border-t lg:border-slate-200/80 lg:pt-3">
                    {/* IMEI */}
                    <div
                      data-q-key="imei"
                      className={`rounded-2xl border p-3.5 transition lg:col-span-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:ring-0 ${
                        hasMissing('imei')
                          ? 'border-2 border-rose-400 bg-rose-50/60 ring-2 ring-rose-200/80'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <label htmlFor="pc-imei-input" className="text-[12.5px] font-extrabold text-slate-900">
                          IMEI number (optional)
                        </label>
                        <span className={`text-[11px] font-extrabold ${imeiValid ? 'text-emerald-600' : hasMissing('imei') ? 'text-rose-600' : 'text-slate-500'}`}>
                          {imeiValid ? '✓ 15/15' : `${imei.length}/15`}
                        </span>
                      </div>
                      <input
                        id="pc-imei-input"
                        type="text"
                        inputMode="numeric"
                        maxLength={15}
                        value={imei}
                        onChange={(e) => {
                          setImei(e.target.value.replace(/\D/g, '').slice(0, 15))
                          clearMissing('imei')
                          if (formError) setFormError('')
                        }}
                        placeholder="15-digit IMEI (*#06#)"
                        className={`mt-1.5 w-full rounded-lg border px-2.5 py-2 text-[12.5px] font-bold tracking-wider focus:bg-white focus:outline-none ${
                          hasMissing('imei')
                            ? 'border-rose-500 bg-rose-50/75'
                            : 'border-slate-200 bg-slate-50 focus:border-[#6D28D9]'
                        }`}
                      />
                    </div>

                    {/* 3 Declarations */}
                    <div data-q-key="checks" className={`${qWrapCls('checks', 'space-y-1.5')} lg:col-span-7 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:ring-0`}>
                      {hasMissing('checks') && (
                        <p className="text-[11px] font-extrabold text-rose-600">
                          Please tick all 3 declarations *
                        </p>
                      )}
                      {[
                        ['owner', 'I am the genuine owner of this mobile.'],
                        ['noLock', 'No iCloud / Google / Mi account lock.'],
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
                          className={`flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[12px] font-semibold transition ${
                            checks[k]
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                              : hasMissing('checks')
                                ? 'border-rose-400 bg-white text-slate-800'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[9.5px] font-black ${
                              checks[k] ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 text-transparent'
                            }`}
                          >
                            ✓
                          </span>
                          <span>{txt}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {formError && (
                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-[12px] font-bold text-rose-700">
                      {formError}
                    </p>
                  )}
                </div>

                {/* RIGHT COLUMN: Compact Payout Summary + Photos + Collapsible Price Cuts Dropdown */}
                <div className="space-y-3 lg:sticky lg:top-4">
                  {/* Compact Final Payout Card */}
                  <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-violet-50/70 via-white to-emerald-50/90 p-3.5 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-2xs ring-1 ring-slate-100">
                        <img src={item.image} alt={item.name} className="h-full w-full object-contain mix-blend-multiply" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-black text-slate-900">{item.name}</p>
                        <p className="text-[11.5px] font-semibold text-slate-500">
                          {state.variantLabel || 'Standard'} • Base {formatINR(basePrice)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5">
                      <div>
                        <span className="block text-[10.5px] font-bold tracking-wide text-slate-400 uppercase">You Get</span>
                        <span className="text-[22px] leading-none font-black tracking-tight text-emerald-700 tabular-nums">
                          {formatINR(finalPrice)}
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-800">
                        Free Pickup
                      </span>
                    </div>

                    {/* Collapsible Price Cuts Dropdown — Closed by default so screen stays super clean! */}
                    <button
                      type="button"
                      onClick={() => setShowCutsDropdown((prev) => !prev)}
                      aria-expanded={showCutsDropdown}
                      className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-[12px] font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-1.5">
                        <span>Price Breakdown</span>
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10.5px] font-extrabold text-rose-600">
                          {deductions.length} {deductions.length === 1 ? 'cut' : 'cuts'} • −{formatINR(totalCut)}
                        </span>
                      </span>
                      <span className={`text-slate-400 transition-transform duration-200 ${showCutsDropdown ? 'rotate-180' : ''}`}>
                        ▾
                      </span>
                    </button>

                    {showCutsDropdown && (
                      <div className="mt-2 space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3 text-[12px]">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>Best price ({state.variantLabel})</span>
                          <span className="tabular-nums">{formatINR(basePrice)}</span>
                        </div>
                        {deductions.map((d) => (
                          <div key={d.label} className="flex justify-between text-slate-600">
                            <span className="truncate pr-2">{d.label}</span>
                            <span className="shrink-0 font-bold text-rose-600 tabular-nums">−{formatINR(d.cut)}</span>
                          </div>
                        ))}
                        {deductions.length === 0 && (
                          <p className="font-semibold text-emerald-700">✓ Zero deductions — full value!</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Compact Photos Upload Card */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <p className="text-[12.5px] font-extrabold text-slate-900">
                        📷 Photos (recommended)
                      </p>
                      <span className="text-[11px] font-bold text-emerald-700">
                        {uploadedPhotoCount}/4
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {[
                        ['front', 'Front'],
                        ['back', 'Back'],
                        ['damage', 'Damage'],
                        ['box', 'Box / Bill'],
                      ].map(([slot, label]) => {
                        const entry = photos[slot]
                        return entry ? (
                          <div key={slot} className="relative overflow-hidden rounded-xl border border-emerald-400">
                            <img src={entry.url} alt={label} className="h-16 w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setPhotos((p) => ({ ...p, [slot]: null }))}
                              className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-[10px] text-white"
                            >
                              ✕
                            </button>
                            <p className="truncate bg-white/95 px-1.5 py-0.5 text-[10px] font-bold text-slate-800">
                              ✓ {label}
                            </p>
                          </div>
                        ) : (
                          <label
                            key={slot}
                            className="flex h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-1 text-center transition hover:border-[#6D28D9] hover:bg-purple-50/40"
                          >
                            <span className="text-sm">📷</span>
                            <span className="text-[10.5px] font-bold text-slate-700">{label}</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="hidden"
                              onChange={(e) => handlePhotoChange(slot, e.target.files?.[0])}
                            />
                          </label>
                        )
                      })}
                    </div>
                  </div>
                </div>
                </div>
              </>
            )}

            {stepHint && !isVerify && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-center text-[12.5px] font-bold text-rose-700">
                {stepHint}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Payout + Uniform CTA Bar (Hidden on desktop Step 5 since DesktopPickupFormCard has its own sleek inline buttons) */}
        <div className={`shrink-0 border-t border-slate-100 bg-white px-4 py-3 lg:px-8 lg:py-3.5 ${isVerify ? 'lg:hidden' : ''}`}>
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 lg:max-w-none">
              <button
              type="button"
              onClick={() => (step > 0 ? goStep(step - 1, true) : onClose())}
              className="hidden shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50 active:scale-95 lg:inline-flex"
            >
              <span aria-hidden="true">←</span> Back
            </button>
            {step >= 3 && (
              <div className="shrink-0">
                <p className="text-[11px] font-semibold text-slate-500">Exact Payout:</p>
                <p className="text-lg leading-tight font-black tabular-nums text-emerald-600">
                  {formatINR(animatedPrice)}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => (step < 4 ? goStep(step + 1) : handleLockAndSubmit())}
              className={`flex-1 cursor-pointer rounded-xl bg-gradient-to-r py-2.5 text-[14px] font-extrabold text-white shadow-lg transition active:scale-[0.98] ${
                isVerify
                  ? allChecked && customer.state && customer.district && customer.payoutMethod
                    ? 'from-[#0F766E] to-[#10B981]'
                    : 'from-slate-400 to-slate-500'
                  : canAdvance
                    ? 'from-[#6D28D9] to-[#8B5CF6] hover:brightness-105'
                    : 'from-slate-400 to-slate-500'
              }`}
            >
              {step === 0
                ? 'Next: Display Condition →'
                : step === 1
                  ? 'Next: Body & Issues →'
                  : step === 2
                    ? 'Next: Accessories & EMI →'
                    : step === 3
                      ? 'Confirm & Sell Now →'
                      : '🔒 Lock Price & Pickup'}
            </button>
            {step < 4 && (
              <p className="hidden text-right text-xs font-semibold text-slate-500 lg:block">
                {isStepComplete(step) ? 'All set — continuing automatically' : 'Complete the choices to continue'}
              </p>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
