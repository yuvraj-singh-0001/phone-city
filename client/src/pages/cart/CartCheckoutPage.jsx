import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  assignPickupDate,
  detectCurrentLocation,
} from '../../data/indiaLocations'
import { CartAccountPanel } from './CartAccountPanel'

const ACCOUNT_STORAGE_KEY = 'phonecity_account'

function loadSavedAccount(orders, detectedLocation) {
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(ACCOUNT_STORAGE_KEY) || '{}') || {}
  } catch {
    saved = {}
  }
  const latest = orders?.[0]?.customer || {}
  return {
    name: saved.name || latest.name || '',
    email: saved.email || latest.email || '',
    mobile: saved.mobile || latest.mobile || '',
    altMobile: saved.altMobile || latest.altMobile || '',
    state: saved.state || latest.state || detectedLocation?.state || '',
    district: saved.district || latest.district || detectedLocation?.district || '',
    area: saved.area || latest.area || detectedLocation?.area || '',
    pincode: saved.pincode || latest.pincode || detectedLocation?.pincode || '',
    paymentMode: saved.paymentMode || 'upi',
    upiApp: saved.upiApp || 'gpay',
  }
}

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

// Synthesizes a crisp, joyful PhonePe / Google Pay style confirmation chime via Web Audio API
function playOrderSuccessSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})

    const now = ctx.currentTime
    // Ascending bright major chord bell (C5 -> E5 -> G5 -> C6)
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.28, gain: 0.16 },
      { freq: 659.25, time: 0.09, dur: 0.3, gain: 0.16 },
      { freq: 783.99, time: 0.18, dur: 0.36, gain: 0.17 },
      { freq: 1046.5, time: 0.28, dur: 0.58, gain: 0.19 },
    ]

    notes.forEach((n) => {
      const osc = ctx.createOscillator()
      const overtone = ctx.createOscillator()
      const g = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(n.freq, now + n.time)
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(n.freq * 2, now + n.time)

      const overGain = ctx.createGain()
      overGain.gain.setValueAtTime(0.04, now + n.time)
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur)

      g.gain.setValueAtTime(0.0001, now + n.time)
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.time + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur)

      osc.connect(g)
      overtone.connect(overGain)
      overGain.connect(g)
      g.connect(ctx.destination)

      osc.start(now + n.time)
      overtone.start(now + n.time)
      osc.stop(now + n.time + n.dur + 0.04)
      overtone.stop(now + n.time + n.dur + 0.04)
    })

    setTimeout(() => {
      ctx.close().catch(() => {})
    }, 1500)
  } catch {
    // gracefully skip sound if browser blocks audio
  }
}

const CONFETTI_DOTS = [
  'top-3 left-6 bg-emerald-400',
  'top-5 right-8 bg-amber-400',
  'top-12 left-3 bg-pink-500',
  'top-10 right-3 bg-purple-500',
  'top-2 left-1/3 bg-cyan-400',
  'top-3 right-1/3 bg-rose-400',
  'top-20 left-8 bg-yellow-400',
  'top-20 right-9 bg-emerald-500',
]

export function CartCheckoutPage({
  cartItems = [],
  orders = [],
  lang = 'en',
  location = 'Delhi NCR',
  detectedLocation,
  startAtCheckout = false,
  onUpdateQty,
  onRemoveItem,
  onViewItem,
  onDetectedLocation,
  onBackHome,
  onBrowseBuy,
  onOpenOrders,
  onOpenSupport,
  onOrderConfirmed,
  onTriggerToast,
}) {
  const [activeSubTab, setActiveSubTab] = useState('cart') // 'cart' | 'account'
  const [step, setStep] = useState(startAtCheckout && cartItems.length > 0 ? 'checkout' : 'cart')
  const [accountProfile, setAccountProfile] = useState(() => loadSavedAccount(orders, detectedLocation))
  const [selectedCheckoutId, setSelectedCheckoutId] = useState(null)
  const [detecting, setDetecting] = useState(false)
  const [detectMsg, setDetectMsg] = useState('')
  const [missingKeys, setMissingKeys] = useState([])
  const [formError, setFormError] = useState('')
  const [processing, setProcessing] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPaymentSheet, setShowPaymentSheet] = useState(false)
  const [payingNow, setPayingNow] = useState(false)
  const [cardOtp, setCardOtp] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [popReady, setPopReady] = useState(false)
  const [redirectSec, setRedirectSec] = useState(2)
  const redirectedRef = useRef(false)
  const onOrderConfirmedRef = useRef(onOrderConfirmed)
  const onTriggerToastRef = useRef(onTriggerToast)

  useEffect(() => {
    onOrderConfirmedRef.current = onOrderConfirmed
    onTriggerToastRef.current = onTriggerToast
  }, [onOrderConfirmed, onTriggerToast])

  // Auto-redirect straight to My Orders 2 seconds after confirmation popup appears
  useEffect(() => {
    if (!confirmedOrder) return
    redirectedRef.current = false
    setRedirectSec(2)
    const t1 = setTimeout(() => setRedirectSec(1), 1000)
    const tGo = setTimeout(() => {
      if (redirectedRef.current) return
      redirectedRef.current = true
      const rec = confirmedOrder
      setConfirmedOrder(null)
      onOrderConfirmedRef.current?.(rec, 'orders')
      onTriggerToastRef.current?.(`Order ${rec.refId} added to My Orders!`)
    }, 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(tGo)
    }
  }, [confirmedOrder])

  const [form, setForm] = useState(() => {
    const initialAcc = loadSavedAccount(orders, detectedLocation)
    return {
      name: initialAcc.name || '',
      email: initialAcc.email || '',
      mobile: initialAcc.mobile || '',
      altMobile: initialAcc.altMobile || '',
      state: initialAcc.state || detectedLocation?.state || '',
      district: initialAcc.district || detectedLocation?.district || '',
      area: initialAcc.area || detectedLocation?.area || '',
      pincode: initialAcc.pincode || detectedLocation?.pincode || '',
      paymentMode: initialAcc.paymentMode || 'upi',
      upiApp: initialAcc.upiApp || 'gpay',
      upiId: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      emiMonths: 6,
    }
  })

  const saveAccountProfile = (next) => {
    setAccountProfile(next)
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota error
    }
    setForm((prev) => ({
      ...prev,
      name: next.name ?? prev.name,
      email: next.email ?? prev.email,
      mobile: next.mobile ?? prev.mobile,
      altMobile: next.altMobile ?? prev.altMobile,
      state: next.state ?? prev.state,
      district: next.district ?? prev.district,
      area: next.area ?? prev.area,
      pincode: next.pincode ?? prev.pincode,
      paymentMode: next.paymentMode ?? prev.paymentMode,
      upiApp: next.upiApp ?? prev.upiApp,
    }))
  }

  useEffect(() => {
    if (startAtCheckout && cartItems.length > 0) setStep('checkout')
  }, [startAtCheckout, cartItems.length])

  // Sync or silently auto-fetch real delivery location on entering Cart
  useEffect(() => {
    if (detectedLocation && (detectedLocation.state || detectedLocation.district)) {
      setForm((prev) => ({
        ...prev,
        state: prev.state || detectedLocation.state || '',
        district: prev.district || detectedLocation.district || '',
        area: prev.area || detectedLocation.area || '',
        pincode: prev.pincode || detectedLocation.pincode || '',
      }))
      return
    }
    let active = true
    setDetecting(true)
    detectCurrentLocation()
      .then((loc) => {
        if (!active || !loc) return
        setForm((prev) => ({
          ...prev,
          state: prev.state || loc.state || '',
          district: prev.district || loc.district || '',
          area: prev.area || loc.area || '',
          pincode: prev.pincode || loc.pincode || '',
        }))
        setDetectMsg(`✓ ${loc.displayCity || loc.district || loc.state}`)
        onDetectedLocation?.(loc)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDetecting(false)
      })
    return () => {
      active = false
    }
  }, [detectedLocation])

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0),
    [cartItems],
  )
  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.qty || 1), 0),
    [cartItems],
  )

  // Only the clicked item when coming from per-card "Buy Now", otherwise all Cart items
  const checkoutItems = useMemo(() => {
    if (!selectedCheckoutId) return cartItems
    const single = cartItems.filter((item) => item.id === selectedCheckoutId)
    return single.length > 0 ? single : cartItems
  }, [cartItems, selectedCheckoutId])

  const checkoutSubtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0),
    [checkoutItems],
  )
  const checkoutCount = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + (item.qty || 1), 0),
    [checkoutItems],
  )
  const upiDiscount = form.paymentMode === 'upi' && checkoutSubtotal > 5000 ? 1500 : 0
  const finalPayable = Math.max(0, checkoutSubtotal - upiDiscount)
  const emiPerMonth = Math.round(finalPayable / (form.emiMonths || 6))

  const districtOptions = form.state ? INDIA_STATES_DISTRICTS[form.state] || [] : []
  const hasCustomDistrict = form.district && !districtOptions.includes(form.district)
  const deliveryEta =
    form.state && form.district ? assignPickupDate(form.state, form.district) : null

  const hasErr = (k) => missingKeys.includes(k)
  const clearKey = (...keys) => {
    setMissingKeys((prev) => (prev.length ? prev.filter((k) => !keys.includes(k)) : prev))
    if (formError) setFormError('')
  }
  const setField = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }))
    clearKey(...Object.keys(patch))
  }

  const inputCls = (k, extra = '') =>
    `mt-1 w-full min-h-[44px] rounded-xl border px-3 py-2 text-[13px] font-semibold text-slate-900 transition focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
      hasErr(k)
        ? 'border-rose-500 bg-rose-50/75 ring-2 ring-rose-200'
        : 'border-slate-200 bg-slate-50 focus:border-[#BE185D]'
    } ${extra}`

  const scrollToKey = (k) => {
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-c-key="${k}"]`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const handleAutoDetect = async () => {
    setDetecting(true)
    setDetectMsg('')
    try {
      const loc = await detectCurrentLocation()
      setForm((prev) => ({
        ...prev,
        state: loc.state || prev.state,
        district: loc.district || prev.district,
        area: loc.area || prev.area,
        pincode: loc.pincode || prev.pincode,
      }))
      clearKey('state', 'district', 'area', 'pincode')
      setDetectMsg(`✓ Detected ${loc.displayCity}`)
    } catch {
      setDetectMsg('Could not detect — please pick manually below.')
    } finally {
      setDetecting(false)
    }
  }

  const finalizeOrder = () => {
    const isAllRepair = checkoutItems.every((i) => i.type === 'repair')
    const isAllWarranty = checkoutItems.every((i) => i.type === 'warranty')
    const orderType = isAllWarranty ? 'warranty' : isAllRepair ? 'repair' : 'buy'
    const refId = isAllWarranty
      ? `PC-WAR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
      : `${isAllRepair ? 'PC-R' : 'PC-B'}${Math.floor(1000 + Math.random() * 9000)}`
    const eta = assignPickupDate(form.state, form.district)
    const primary = checkoutItems[0] || cartItems[0]

    // Auto-activate purchased Warranty Plan(s) into phonecity_warranty_plans for live Code/IMEI check!
    if (checkoutItems.some((i) => i.type === 'warranty')) {
      try {
        const existingPlans = JSON.parse(localStorage.getItem('phonecity_warranty_plans') || '[]') || []
        const now = new Date()
        const newEntries = checkoutItems
          .filter((i) => i.type === 'warranty')
          .map((w) => {
            const days = w.days || 365
            const code =
              isAllWarranty && checkoutItems.length === 1
                ? refId
                : `PC-WAR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
            return {
              code,
              planId: w.itemId || w.id,
              planName: w.planName || w.name,
              price: w.price,
              days,
              deviceName: w.deviceName || w.color || 'Device',
              imei: w.imei || 'Pending IMEI',
              customerName: form.name.trim(),
              mobile: form.mobile,
              startDate: now.toISOString(),
              expiryDate: new Date(now.getTime() + days * 86400000).toISOString(),
            }
          })
        localStorage.setItem('phonecity_warranty_plans', JSON.stringify([...newEntries, ...existingPlans]))
      } catch {
        // ignore quota
      }
    }

    const orderRecord = {
      refId,
      orderType,
      itemName:
        checkoutItems.length === 1
          ? primary.name
          : `${primary.name} + ${checkoutItems.length - 1} more`,
      variantLabel: `${primary.variant} • ${primary.color}`,
      image: primary.image,
      finalPrice: finalPayable,
      items: checkoutItems.map((i) => ({ ...i })),
      orderedIds: checkoutItems.map((i) => i.id),
      payoutMethod: form.paymentMode,
      pickupBadge: form.paymentMode === 'cod' ? 'COD Confirmed' : 'Paid & Confirmed',
      pickupDateText: eta.dateText.replace('Pickup', 'Delivery'),
      customer: {
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile,
        altMobile: form.altMobile,
        state: form.state,
        district: form.district,
        area: form.area.trim(),
        pincode: form.pincode,
        upiId: form.paymentMode === 'upi' ? form.upiApp.toUpperCase() : '',
      },
      createdAt: new Date().toISOString(),
    }

    setProcessing(false)
    setPayingNow(false)
    setShowPaymentSheet(false)
    saveAccountProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      mobile: form.mobile,
      altMobile: form.altMobile,
      state: form.state,
      district: form.district,
      area: form.area.trim(),
      pincode: form.pincode,
      paymentMode: form.paymentMode,
      upiApp: form.upiApp,
    })
    setConfirmedOrder(orderRecord)
    setPopReady(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setPopReady(true)))
    playOrderSuccessSound()
  }

  const handlePlaceOrder = () => {
    const missing = []
    if (!form.name.trim()) missing.push('name')
    if (!form.email.trim() || !form.email.includes('@')) missing.push('email')
    if (form.mobile.length !== 10) missing.push('mobile')
    if (!form.state) missing.push('state')
    if (!form.district) missing.push('district')
    if (!form.area.trim()) missing.push('area')
    if (form.pincode.length !== 6) missing.push('pincode')
    if (form.paymentMode === 'card') {
      if (form.cardNumber.replace(/\s/g, '').length < 12) missing.push('cardNumber')
      if (!form.cardExpiry.includes('/')) missing.push('cardExpiry')
      if (form.cardCvv.length < 3) missing.push('cardCvv')
    }
    if (!acceptedTerms) missing.push('terms')

    if (missing.length > 0) {
      setMissingKeys(missing)
      setFormError(
        missing[0] === 'terms'
          ? 'Please accept the Terms & Conditions to confirm your order.'
          : 'Please fill the highlighted red field(s) to continue.',
      )
      scrollToKey(missing[0])
      return
    }

    setFormError('')
    setMissingKeys([])

    // COD skips online payment sheet -> confirms order directly with animation & sound!
    if (form.paymentMode === 'cod') {
      setProcessing(true)
      setTimeout(() => finalizeOrder(), 700)
      return
    }

    // Online modes (UPI / Card / EMI) open dedicated Payment Gateway sheet first!
    setCardOtp('')
    setShowPaymentSheet(true)
  }

  const handleCompleteOnlinePayment = () => {
    setPayingNow(true)
    setTimeout(() => {
      finalizeOrder()
    }, 1050)
  }

  return (
    <div
      className={`flex min-h-[calc(100vh-4rem)] w-full flex-1 flex-col bg-slate-100/85 ${
        activeSubTab === 'cart' && step === 'cart' ? 'pb-40 md:pb-24' : 'pb-24 md:pb-12'
      }`}
    >
      {/* Sticky Clean White Top Bar (Inline on desktop so no stacked navbar!) */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur lg:static lg:border-b-0 lg:bg-transparent lg:pt-6 lg:backdrop-blur-none">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-3 sm:px-5 lg:max-w-[1380px] lg:px-8 lg:pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (activeSubTab === 'account') {
                  setActiveSubTab('cart')
                } else if (step === 'checkout') {
                  setSelectedCheckoutId(null)
                  setStep('cart')
                } else {
                  onBackHome?.()
                }
              }}
              aria-label="Back"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-[17px] font-extrabold tracking-tight text-slate-900">
                {activeSubTab === 'account'
                  ? lang === 'hi' ? 'मेरा अकाउंट' : 'My Account'
                  : step === 'checkout'
                    ? lang === 'hi' ? 'चेकआउट और पेमेंट' : 'Checkout & Payment'
                    : lang === 'hi' ? 'मेरा कार्ट' : 'My Cart'}
                {activeSubTab === 'cart' && totalCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-pink-100 px-2 py-0.5 text-[11px] font-extrabold text-[#9D174D]">
                    {totalCount}
                  </span>
                )}
              </h2>
            </div>
          </div>

          {/* Sleek Cart | Account Switcher */}
          {step !== 'checkout' && (
            <div
              role="tablist"
              aria-label="Cart or Account"
              className="flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-100 p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSubTab === 'cart'}
                onClick={() => {
                  setActiveSubTab('cart')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition active:scale-95 ${
                  activeSubTab === 'cart'
                    ? 'bg-gradient-to-r from-[#9D174D] to-[#DB2777] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🛒</span>
                <span>{lang === 'hi' ? 'कार्ट' : 'Cart'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSubTab === 'account'}
                onClick={() => {
                  setActiveSubTab('account')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition active:scale-95 ${
                  activeSubTab === 'account'
                    ? 'bg-gradient-to-r from-[#9D174D] to-[#DB2777] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>👤</span>
                <span>{lang === 'hi' ? 'अकाउंट' : 'Account'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pt-3.5 sm:px-5 lg:max-w-[1380px] lg:px-8">
        {activeSubTab === 'account' ? (
          <CartAccountPanel
            profile={accountProfile}
            orders={orders}
            location={location}
            detectedLocation={detectedLocation}
            lang={lang}
            onSaveProfile={saveAccountProfile}
            onOpenOrders={onOpenOrders}
            onOpenSupport={onOpenSupport}
            onBrowseBuy={onBrowseBuy}
            onDetectedLocation={onDetectedLocation}
            onTriggerToast={onTriggerToast}
          />
        ) : cartItems.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-4xl">
              🛒
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              {lang === 'hi' ? 'आपका कार्ट खाली है' : 'Your Cart is empty'}
            </h3>
            <p className="mx-auto mt-1 max-w-xs text-xs font-medium text-slate-500">
              Browse certified phones, laptops & earbuds with 6-month warranty and fast delivery.
            </p>
            <button
              type="button"
              onClick={onBrowseBuy || onBackHome}
              className="mt-5 cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] to-[#DB2777] px-6 py-3 text-sm font-extrabold text-white shadow-md active:scale-95"
            >
              Browse Certified Phones →
            </button>
          </div>
        ) : step === 'cart' ? (
          <div className="space-y-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
            {/* Left Column on Desktop: Deliver To + Spacious Cart Item Cards */}
            <div className="space-y-3 lg:col-span-8 lg:space-y-4">
            {/* Top Auto-Fetched Delivery Location Bar (Flipkart style!) */}
            <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-pink-100 bg-white px-3.5 py-2.5 shadow-xs lg:px-5 lg:py-3.5">
              <div className="flex min-w-0 items-center gap-2 lg:gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-50 text-sm lg:h-10 lg:w-10 lg:text-base">
                  📍
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase">
                    Deliver to
                  </p>
                  <p className="truncate text-[13px] font-extrabold text-slate-900 lg:text-[14.5px]">
                    {form.area && form.district
                      ? `${form.area}, ${form.district}${form.pincode ? ` - ${form.pincode}` : ''}`
                      : location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAutoDetect}
                disabled={detecting}
                className="shrink-0 cursor-pointer rounded-full border border-pink-200 bg-pink-50 px-3 py-1.5 text-[11px] font-extrabold text-[#9D174D] transition hover:bg-pink-100 active:scale-95 disabled:opacity-60 lg:px-4 lg:py-2 lg:text-xs"
              >
                {detecting ? 'Fetching...' : 'Auto Detect'}
              </button>
            </div>

            {/* Cart Items List */}
            {cartItems.map((entry) => (
              <div
                key={entry.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition lg:shadow-[0_4px_18px_rgba(15,23,42,0.04)] lg:hover:border-pink-200"
              >
                <div className="flex gap-3 p-3.5 lg:gap-5 lg:p-5">
                  <div
                    onClick={() => onViewItem?.(entry)}
                    className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-pink-50/70 p-1.5 transition hover:scale-105 lg:h-24 lg:w-24 lg:rounded-2xl lg:p-2"
                  >
                    <img
                      src={entry.image}
                      alt={entry.name}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    {entry.type === 'repair' && (
                      <span className="mb-0.5 inline-block rounded-full bg-cyan-100 px-2 py-0.5 text-[9.5px] font-extrabold text-[#0E7490]">
                        🔧 Repair Booking
                      </span>
                    )}
                    {entry.type === 'warranty' && (
                      <span className="mb-0.5 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[9.5px] font-extrabold text-[#065F46]">
                        🛡️ Warranty Plan
                      </span>
                    )}
                    <h3
                      onClick={() => entry.type !== 'repair' && entry.type !== 'warranty' && onViewItem?.(entry)}
                      className={`truncate text-[14.5px] font-extrabold text-slate-900 lg:text-[17px] ${
                        entry.type !== 'repair' && entry.type !== 'warranty' ? 'cursor-pointer hover:text-[#9D174D]' : ''
                      }`}
                    >
                      {entry.name}
                    </h3>
                    <p className="text-[11.5px] font-medium text-slate-500 lg:text-[13px]">
                      {entry.type === 'repair' || entry.type === 'warranty'
                        ? `${entry.color} • ${entry.variant}`
                        : `${entry.color} • ${entry.variant}`}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-emerald-700 lg:mt-1 lg:text-[12px]">
                      ✓ {entry.warranty || '6-Mo Warranty'} •{' '}
                      {entry.type === 'repair'
                        ? 'Includes ₹150 Visit Fee'
                        : entry.type === 'warranty'
                          ? 'Instant PC-WAR Code after pay'
                          : 'Free Delivery'}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 lg:mt-3">
                      <p className="text-[15px] font-black text-slate-900 lg:text-[19px] lg:tabular-nums">
                        {formatINR(entry.price * (entry.qty || 1))}
                      </p>
                      <div className="flex items-center gap-2 lg:gap-3">
                        <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty?.(entry.id, -1)}
                            className="cursor-pointer px-2.5 py-1 text-xs font-black text-slate-700 hover:bg-slate-200 lg:px-3 lg:py-1.5"
                          >
                            −
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-extrabold text-slate-900 lg:min-w-[28px]">
                            {entry.qty || 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty?.(entry.id, 1)}
                            className="cursor-pointer px-2.5 py-1 text-xs font-black text-slate-700 hover:bg-slate-200 lg:px-3 lg:py-1.5"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem?.(entry.id)}
                          className="cursor-pointer text-[11px] font-bold text-rose-600 hover:underline lg:text-xs"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Row: View Details & Buy Now */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2.5 lg:flex lg:items-center lg:justify-end lg:gap-3 lg:px-5 lg:py-3">
                  <button
                    type="button"
                    onClick={() => onViewItem?.(entry)}
                    className="cursor-pointer rounded-xl border border-slate-300 bg-white py-2 text-[12px] font-extrabold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] lg:px-5 lg:py-2 lg:text-[12.5px]"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCheckoutId(entry.id)
                      setFormError('')
                      setMissingKeys([])
                      setStep('checkout')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] to-[#DB2777] py-2 text-[12px] font-extrabold text-white shadow-xs transition hover:brightness-105 active:scale-[0.98] lg:px-6 lg:py-2 lg:text-[12.5px]"
                  >
                    ⚡ Buy Now
                  </button>
                </div>
              </div>
            ))}
            </div>

            {/* Right Sticky Column on Desktop: Flipkart-Style Price Details + Checkout CTA */}
            <aside className="lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-5 lg:shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
                <h4 className="border-b border-slate-100 pb-2.5 text-[13px] font-extrabold tracking-wide text-slate-800 uppercase">
                  Price Details
                </h4>
                <div className="mt-3 space-y-2.5 text-[13px] lg:text-[13.5px]">
                  <div className="flex justify-between text-slate-600">
                    <span>Price ({totalCount} item{totalCount === 1 ? '' : 's'})</span>
                    <span className="font-bold text-slate-900 tabular-nums">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charges</span>
                    <span className="font-extrabold text-emerald-700">FREE</span>
                  </div>
                  <div className="flex justify-between rounded-xl bg-emerald-50/70 px-3 py-2 text-[12.5px] text-emerald-800">
                    <span className="font-semibold">UPI Extra Instant Offer</span>
                    <span className="font-extrabold">−₹1,500</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200/80 pt-3 text-[16px] font-black text-slate-900">
                    <span>Total Amount</span>
                    <span className="tabular-nums">{formatINR(subtotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCheckoutId(null)
                    setFormError('')
                    setMissingKeys([])
                    setStep('checkout')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="mt-4 hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9D174D] via-[#BE185D] to-[#DB2777] py-3.5 text-[14px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98] lg:flex"
                >
                  <span>Proceed to Checkout</span>
                  <span aria-hidden="true">→</span>
                </button>

                <div className="mt-4 hidden space-y-1.5 border-t border-slate-100 pt-3.5 text-[11.5px] font-semibold text-slate-500 lg:block">
                  <p>✓ Safe & encrypted UPI / Card / COD checkout</p>
                  <p>✓ 32-point quality verified before dispatch</p>
                  <p>✓ 7-day easy doorstep replacement</p>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="space-y-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
            {/* Compact Order Summary Header (Mobile/Tablet Only — Desktop uses sticky right summary card!) */}
            <div className="flex items-center gap-3 rounded-2xl border border-pink-100 bg-white p-3 shadow-xs lg:hidden">
              <img
                src={checkoutItems[0].image}
                alt={checkoutItems[0].name}
                className="h-12 w-12 shrink-0 rounded-xl bg-pink-50 object-contain p-1 mix-blend-multiply"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-extrabold text-slate-900">
                  {checkoutItems[0].name}
                  {checkoutItems.length > 1 ? ` + ${checkoutItems.length - 1} more` : ''}
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500">
                  {checkoutItems[0].color} • {checkoutItems[0].variant} • Qty {checkoutCount}
                </p>
              </div>
              <p className="shrink-0 text-[15px] font-black text-[#9D174D]">
                {formatINR(finalPayable)}
              </p>
            </div>

            {/* LEFT COLUMN (Desktop): Customer Details + Delivery Location + Payment Mode */}
            <div className="space-y-3 lg:col-span-8 lg:space-y-4">
            {/* Customer Details Card — All 4 Fields in ONE Clean Desktop Row! */}
            <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-5 lg:shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
              <h3 className="text-[14px] font-extrabold text-slate-900 lg:text-[15.5px]">Customer Details</h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
              <div data-c-key="name">
                <div className="flex justify-between">
                  <label className="text-[12px] font-bold text-slate-700">Full Name *</label>
                  {hasErr('name') && <span className="text-[11px] font-extrabold text-rose-600">Required</span>}
                </div>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setField({ name: e.target.value })}
                  placeholder="Enter your full name"
                  className={inputCls('name')}
                />
              </div>

              <div data-c-key="email">
                <div className="flex justify-between">
                  <label className="text-[12px] font-bold text-slate-700">Gmail / Email *</label>
                  {hasErr('email') && <span className="text-[11px] font-extrabold text-rose-600">Valid email</span>}
                </div>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField({ email: e.target.value })}
                  placeholder="example@gmail.com"
                  className={inputCls('email')}
                />
              </div>

                <div data-c-key="mobile">
                  <div className="flex justify-between">
                    <label className="text-[12px] font-bold text-slate-700">Mobile Number *</label>
                    {hasErr('mobile') && <span className="text-[11px] font-extrabold text-rose-600">10 digits</span>}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.mobile}
                    onChange={(e) => setField({ mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="10-digit mobile"
                    className={inputCls('mobile')}
                  />
                </div>
                <div>
                  <label className="text-[12px] font-bold text-slate-700">Alt Mobile (Optional)</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.altMobile}
                    onChange={(e) => setField({ altMobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="Alternate number"
                    className={inputCls('altMobile')}
                  />
                </div>
              </div>
            </section>

            {/* Delivery Location Card — All 4 Fields in ONE Clean Desktop Row! */}
            <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-5 lg:shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-extrabold text-slate-900 lg:text-[15.5px]">Delivery Location</h3>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  disabled={detecting}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-pink-50 px-2.5 py-1 text-[11px] font-extrabold text-[#9D174D] hover:bg-pink-100 disabled:opacity-60"
                >
                  <span>{detecting ? '⏳' : '📍'}</span>
                  <span>{detecting ? 'Fetching...' : 'Auto Detect'}</span>
                </button>
              </div>
              {detectMsg && (
                <p className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700">
                  {detectMsg}
                </p>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.45fr_0.8fr] lg:gap-3">
                <div data-c-key="state">
                  <div className="flex justify-between">
                    <label className="text-[12px] font-bold text-slate-700">1. State *</label>
                    {hasErr('state') && <span className="text-[11px] font-extrabold text-rose-600">Required</span>}
                  </div>
                  <select
                    value={form.state}
                    onChange={(e) => setField({ state: e.target.value, district: '', area: '', pincode: '' })}
                    className={inputCls('state', 'cursor-pointer')}
                  >
                    <option value="">-- Select State --</option>
                    {STATE_NAMES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div data-c-key="district">
                  <div className="flex justify-between">
                    <label className={`text-[12px] font-bold ${form.state ? 'text-slate-700' : 'text-slate-400'}`}>
                      2. District *
                    </label>
                    {hasErr('district') && <span className="text-[11px] font-extrabold text-rose-600">Required</span>}
                  </div>
                  <select
                    disabled={!form.state}
                    value={form.district}
                    onChange={(e) => setField({ district: e.target.value, area: '', pincode: '' })}
                    className={inputCls('district', 'cursor-pointer')}
                  >
                    <option value="">-- Select District --</option>
                    {hasCustomDistrict && <option value={form.district}>{form.district}</option>}
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

              <div data-c-key="area">
                <div className="flex justify-between">
                  <label className={`truncate text-[12px] font-bold ${form.district ? 'text-slate-700' : 'text-slate-400'}`}>
                    3. Area / Block / Village *
                  </label>
                  {hasErr('area') && <span className="text-[11px] font-extrabold text-rose-600">Required</span>}
                </div>
                <input
                  type="text"
                  disabled={!form.district}
                  value={form.area}
                  onChange={(e) => setField({ area: e.target.value })}
                  placeholder={form.district ? 'House no, area, block or village' : 'Select District first'}
                  className={inputCls('area')}
                />
              </div>

              <div data-c-key="pincode">
                <div className="flex justify-between">
                  <label className={`truncate text-[12px] font-bold ${form.area.trim() ? 'text-slate-700' : 'text-slate-400'}`}>
                    4. Pincode *
                  </label>
                  {hasErr('pincode') && <span className="text-[11px] font-extrabold text-rose-600">6 digits</span>}
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  disabled={!form.area.trim()}
                  value={form.pincode}
                  onChange={(e) => setField({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  placeholder="6-digit pincode"
                  className={inputCls('pincode', 'tracking-wider')}
                />
              </div>
              </div>

              {deliveryEta && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                  <span className="font-bold text-emerald-800">
                    🚚 Free Delivery • {deliveryEta.dateText.replace('Pickup', 'Arrives')}
                  </span>
                </div>
              )}
            </section>

            {/* Payment Mode Card */}
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-5 lg:shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
              <h3 className="text-[14px] font-extrabold text-slate-900 lg:text-[15.5px]">Payment Mode</h3>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'upi', label: '⚡ UPI', sub: '₹1,500 OFF' },
                  { id: 'card', label: '💳 Card', sub: 'Debit/Credit' },
                  { id: 'cod', label: '💵 COD', sub: 'Pay on Delivery' },
                  { id: 'emi', label: '📅 EMI', sub: 'No-Cost' },
                ].map((pm) => {
                  const active = form.paymentMode === pm.id
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setField({ paymentMode: pm.id })}
                      className={`flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition active:scale-95 ${
                        active
                          ? 'border-[#BE185D] bg-pink-50/85 ring-1 ring-pink-300'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[12.5px] font-extrabold text-slate-900">{pm.label}</span>
                      <span className={`text-[10px] font-bold ${pm.id === 'upi' ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {pm.sub}
                      </span>
                    </button>
                  )
                })}
              </div>

              {form.paymentMode === 'upi' && (
                <div className="space-y-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                  <p className="text-[12px] font-bold text-slate-700">Choose your UPI app:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'gpay', label: 'GPay' },
                      { id: 'phonepe', label: 'PhonePe' },
                      { id: 'paytm', label: 'Paytm' },
                      { id: 'bhim', label: 'BHIM' },
                    ].map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setField({ upiApp: app.id })}
                        className={`flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl border text-[12px] font-extrabold transition active:scale-95 ${
                          form.upiApp === app.id
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                            : 'border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'
                        }`}
                      >
                        {app.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11.5px] font-semibold text-slate-600">
                    Next step will redirect directly to your <strong className="uppercase text-emerald-700">{form.upiApp}</strong> app — no UPI ID typing needed.
                  </p>
                  {upiDiscount > 0 && (
                    <p className="text-[11.5px] font-extrabold text-emerald-700">
                      ✓ Extra ₹1,500 UPI Instant Discount Applied!
                    </p>
                  )}
                </div>
              )}

              {form.paymentMode === 'card' && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div data-c-key="cardNumber">
                    <label className="text-[12px] font-bold text-slate-700">Card Number *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={form.cardNumber}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
                        setField({ cardNumber: raw.replace(/(.{4})/g, '$1 ').trim() })
                      }}
                      placeholder="1234 5678 9012 3456"
                      className={inputCls('cardNumber', 'bg-white tracking-wider')}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div data-c-key="cardExpiry">
                      <label className="text-[12px] font-bold text-slate-700">Expiry (MM/YY) *</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={form.cardExpiry}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, '').slice(0, 4)
                          setField({ cardExpiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v })
                        }}
                        placeholder="08/28"
                        className={inputCls('cardExpiry', 'bg-white')}
                      />
                    </div>
                    <div data-c-key="cardCvv">
                      <label className="text-[12px] font-bold text-slate-700">CVV *</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={3}
                        value={form.cardCvv}
                        onChange={(e) => setField({ cardCvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                        placeholder="123"
                        className={inputCls('cardCvv', 'bg-white')}
                      />
                    </div>
                  </div>
                </div>
              )}

              {form.paymentMode === 'cod' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs font-bold text-amber-900">
                  💵 Pay {formatINR(finalPayable)} in Cash or UPI right when your device is delivered. Open-box inspection allowed!
                </div>
              )}

              {form.paymentMode === 'emi' && (
                <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50/60 p-3">
                  <p className="text-xs font-bold text-[#4C1D95]">Choose No-Cost EMI Tenure:</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[3, 6, 9, 12].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setField({ emiMonths: m })}
                        className={`cursor-pointer rounded-lg border py-2 text-center text-[11px] font-extrabold ${
                          form.emiMonths === m
                            ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                            : 'border-purple-200 bg-white text-[#4C1D95]'
                        }`}
                      >
                        {m} Mo
                      </button>
                    ))}
                  </div>
                  <p className="text-xs font-extrabold text-[#5B21B6]">
                    {formatINR(emiPerMonth)}/month × {form.emiMonths} months • 0% Interest
                  </p>
                </div>
              )}

              {/* Mobile Inline Terms & Submit (Desktop uses right sticky Order Summary card!) */}
              <div className="space-y-3 lg:hidden">
              {/* Mandatory Terms & Conditions Checkbox */}
              <div data-c-key="terms">
                <button
                  type="button"
                  onClick={() => {
                    setAcceptedTerms((v) => !v)
                    clearKey('terms')
                  }}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[12px] font-semibold transition ${
                    acceptedTerms
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : hasErr('terms')
                        ? 'border-2 border-rose-500 bg-rose-50/75 text-rose-800 ring-2 ring-rose-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[10px] font-black ${
                      acceptedTerms
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : hasErr('terms')
                          ? 'border-rose-500 bg-white text-transparent'
                          : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <span className="leading-snug">
                    I agree to Phone City <strong>Terms & Conditions</strong>, 7-day replacement policy & open-box delivery check.
                    {form.paymentMode === 'cod' && (
                      <span className="block mt-0.5 text-[11px] font-bold text-amber-800">
                        Cash on Delivery selected — no online payment required now.
                      </span>
                    )}
                  </span>
                </button>
              </div>

              {formError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-xs font-bold text-rose-700">
                  {formError}
                </p>
              )}

              {/* Prominent Inline Submit Button right inside the form */}
              <button
                type="button"
                disabled={processing}
                onClick={handlePlaceOrder}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] py-3.5 text-[14px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98] disabled:opacity-75"
              >
                {processing
                  ? 'Confirming Order...'
                  : form.paymentMode === 'cod'
                    ? `✓ Confirm COD Order • ${formatINR(finalPayable)}`
                    : `🔒 Proceed to Pay • ${formatINR(finalPayable)}`}
              </button>
              </div>
            </section>
            </div>

            {/* RIGHT STICKY COLUMN (Desktop): Professional Order Summary + Terms + Pay CTA */}
            <aside className="hidden lg:sticky lg:top-20 lg:col-span-4 lg:block lg:self-start">
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_26px_rgba(15,23,42,0.06)]">
                <h4 className="border-b border-slate-100 pb-2.5 text-[13px] font-extrabold tracking-wide text-slate-800 uppercase">
                  Order Summary
                </h4>

                {/* Selected Item(s) Mini Preview */}
                <div className="space-y-2.5">
                  {checkoutItems.map((ci) => (
                    <div key={ci.id} className="flex items-center gap-3">
                      <img
                        src={ci.image}
                        alt={ci.name}
                        className="h-14 w-14 shrink-0 rounded-xl bg-pink-50/70 object-contain p-1.5 mix-blend-multiply ring-1 ring-pink-100"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-extrabold text-slate-900">{ci.name}</p>
                        <p className="truncate text-[11px] font-medium text-slate-500">
                          {ci.color} • {ci.variant} • Qty {ci.qty || 1}
                        </p>
                      </div>
                      <span className="shrink-0 text-[13px] font-black text-slate-900 tabular-nums">
                        {formatINR(ci.price * (ci.qty || 1))}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 border-t border-slate-100 pt-3 text-[13px]">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({checkoutCount} item{checkoutCount === 1 ? '' : 's'})</span>
                    <span className="font-bold text-slate-900 tabular-nums">{formatINR(checkoutSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charges</span>
                    <span className="font-extrabold text-emerald-700">FREE</span>
                  </div>
                  {upiDiscount > 0 && (
                    <div className="flex justify-between rounded-xl bg-emerald-50/80 px-3 py-1.5 text-[12px] text-emerald-800">
                      <span className="font-semibold">UPI Instant Discount</span>
                      <span className="font-extrabold">−{formatINR(upiDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200/80 pt-3 text-[16px] font-black text-slate-900">
                    <span>Total Payable</span>
                    <span className="text-[#9D174D] tabular-nums">{formatINR(finalPayable)}</span>
                  </div>
                </div>

                {/* Desktop Terms Checkbox */}
                <button
                  type="button"
                  onClick={() => {
                    setAcceptedTerms((v) => !v)
                    clearKey('terms')
                  }}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[11.5px] font-semibold transition ${
                    acceptedTerms
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : hasErr('terms')
                        ? 'border-2 border-rose-500 bg-rose-50/75 text-rose-800 ring-2 ring-rose-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[9.5px] font-black ${
                      acceptedTerms
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : hasErr('terms')
                          ? 'border-rose-500 bg-white text-transparent'
                          : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <span className="leading-snug">
                    I agree to Phone City <strong>Terms & Conditions</strong>, 7-day replacement & open-box check.
                    {form.paymentMode === 'cod' && (
                      <span className="mt-0.5 block text-[10.5px] font-bold text-amber-800">
                        Cash on Delivery — pay at doorstep.
                      </span>
                    )}
                  </span>
                </button>

                {formError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-xs font-bold text-rose-700">
                    {formError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePlaceOrder}
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] py-3.5 text-[14px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98] disabled:opacity-75"
                >
                  {processing
                    ? 'Confirming Order...'
                    : form.paymentMode === 'cod'
                      ? `✓ Confirm COD Order • ${formatINR(finalPayable)}`
                      : `🔒 Proceed to Pay • ${formatINR(finalPayable)}`}
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Sticky Bottom Action Bar — ONLY on Cart list (no duplicate Pay button on Checkout or Account!) */}
      {activeSubTab === 'cart' && cartItems.length > 0 && step === 'cart' && !confirmedOrder && (
        <div className="fixed inset-x-0 bottom-[60px] z-40 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-[0_-4px_18px_rgba(15,23,42,0.1)] backdrop-blur md:bottom-0 lg:hidden">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">Total Payable</p>
              <p className="text-lg leading-tight font-black text-slate-900">
                {formatINR(subtotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCheckoutId(null)
                setStep('checkout')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex-1 max-w-[240px] cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] via-[#BE185D] to-[#DB2777] py-3 text-sm font-extrabold text-white shadow-md transition active:scale-[0.98]"
            >
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}

      {/* Secure Online Payment Sheet rendered at document.body so it never clips! */}
      {showPaymentSheet && !confirmedOrder && createPortal(
        <div
          className="fixed inset-0 z-[90] flex h-[100dvh] items-end justify-center bg-slate-950/60 backdrop-blur-[2px] md:items-center md:p-4"
          onClick={() => !payingNow && setShowPaymentSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl md:rounded-3xl"
          >
            {/* Gateway Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#5E22B8] via-[#7C3AED] to-[#BE185D] px-5 py-4 text-white">
              <div>
                <p className="text-[10.5px] font-bold tracking-widest text-amber-200 uppercase">
                  🔒 Secure Payment Gateway
                </p>
                <p className="mt-0.5 text-sm font-extrabold">Phone City Certified</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-white/80 uppercase">Payable</p>
                <p className="text-xl font-black tabular-nums">{formatINR(finalPayable)}</p>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {form.paymentMode === 'upi' && (
                <div className="space-y-3 text-center">
                  <div className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 p-3">
                    <div className="grid grid-cols-5 gap-1">
                      {[1,1,1,0,1, 1,0,1,1,0, 1,1,1,0,1, 0,1,0,1,1, 1,0,1,1,1].map((bit, i) => (
                        <span
                          key={i}
                          className={`h-3 w-3 rounded-[2px] ${bit ? 'bg-slate-900' : 'bg-white'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-extrabold text-slate-800">
                    Redirecting to <span className="uppercase text-emerald-700">{form.upiApp}</span> for {formatINR(finalPayable)}
                  </p>
                  <a
                    href={`upi://pay?pa=phonecity@upi&pn=Phone%20City&am=${finalPayable}&cu=INR&tn=PhoneCity%20Order`}
                    onClick={() => onTriggerToast?.(`Opening ${form.upiApp.toUpperCase()} app...`)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 py-2.5 text-[13px] font-extrabold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98]"
                  >
                    <span>↗</span>
                    <span>Open {form.upiApp.toUpperCase()} App Now</span>
                  </a>
                  <p className="text-[11px] font-medium text-slate-500">
                    After completing payment in app, tap Confirm below.
                  </p>
                </div>
              )}

              {form.paymentMode === 'card' && (
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-500">Card Ending In</p>
                    <p className="mt-0.5 font-mono text-sm font-black text-slate-900">
                      •••• •••• •••• {form.cardNumber.replace(/\s/g, '').slice(-4) || '0000'}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700">Enter 4-digit Bank OTP</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardOtp}
                      onChange={(e) => setCardOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="1234"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center font-mono text-lg font-black tracking-[0.4em] focus:border-[#BE185D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {form.paymentMode === 'emi' && (
                <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-4 text-center">
                  <p className="text-xs font-bold text-[#4C1D95] uppercase">No-Cost EMI Authorization</p>
                  <p className="mt-1 text-2xl font-black text-[#5B21B6]">
                    {formatINR(emiPerMonth)}<span className="text-sm font-bold"> / mo</span>
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    For {form.emiMonths} months • 0% Interest • Instant Approval
                  </p>
                </div>
              )}

              <button
                type="button"
                disabled={payingNow}
                onClick={handleCompleteOnlinePayment}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] py-3.5 text-sm font-extrabold text-white shadow-lg transition active:scale-[0.98] disabled:opacity-80"
              >
                {payingNow ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    <span>Verifying Payment...</span>
                  </>
                ) : (
                  <span>
                    {form.paymentMode === 'emi'
                      ? `Authorize EMI & Confirm Order`
                      : `Pay ${formatINR(finalPayable)} & Confirm`}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={payingNow}
                onClick={() => setShowPaymentSheet(false)}
                className="w-full cursor-pointer rounded-xl py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel & Change Payment Mode
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Celebratory Centered Order Confirmed Popup (Portal -> ALWAYS centered on mobile + 2s auto-redirect!) */}
      {confirmedOrder && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] w-full items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div
            className={`relative max-h-[88dvh] w-full max-w-[335px] overflow-hidden rounded-3xl bg-white p-5 text-center shadow-2xl transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              popReady ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-5 scale-90 opacity-0'
            }`}
          >
            {/* Confetti burst dots */}
            {CONFETTI_DOTS.map((cls, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`absolute h-2 w-2 animate-bounce rounded-full opacity-90 ${cls}`}
                style={{ animationDelay: `${i * 75}ms` }}
              />
            ))}

            {/* Animated Success Check Ring */}
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/35" />
              <span className="absolute inset-1 rounded-full bg-emerald-100" />
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-2xl font-black text-white shadow-lg">
                ✓
              </div>
            </div>

            <p className="mt-2.5 text-[10.5px] font-extrabold tracking-widest text-emerald-700 uppercase">
              {confirmedOrder.refId} • Order Confirmed!
            </p>
            <h3 className="mt-0.5 text-xl font-black text-slate-900">
              Thank You, {confirmedOrder.customer.name.split(' ')[0]}! 🎉
            </h3>
            <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">
              Your order is placed successfully.
            </p>

            {/* Ordered Item Card */}
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-2.5 text-left">
              <img
                src={confirmedOrder.image}
                alt={confirmedOrder.itemName}
                className="h-11 w-11 shrink-0 rounded-xl bg-white p-1 object-contain mix-blend-multiply shadow-xs"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-extrabold text-slate-900">
                  {confirmedOrder.itemName}
                </p>
                <p className="truncate text-[10.5px] font-semibold text-slate-500">
                  {confirmedOrder.variantLabel}
                </p>
              </div>
              <p className="shrink-0 text-[13px] font-black text-emerald-700">
                {formatINR(confirmedOrder.finalPrice)}
              </p>
            </div>

            <div className="mt-2.5 space-y-1 rounded-2xl bg-emerald-50/70 px-3 py-2.5 text-left text-[11px] font-semibold text-emerald-900">
              <div className="flex justify-between gap-2">
                <span>Payment</span>
                <span className="font-extrabold uppercase">{confirmedOrder.payoutMethod}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Delivery</span>
                <span className="font-extrabold">{confirmedOrder.pickupDateText}</span>
              </div>
            </div>

            {/* 2-second auto-redirect progress bar */}
            <div className="mt-3.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#6D28D9] transition-all duration-[2000ms] ease-linear"
                  style={{ width: popReady ? '100%' : '0%' }}
                />
              </div>
              <p className="mt-1.5 text-[11px] font-bold text-[#5B21B6]">
                Opening My Orders in {redirectSec}s...
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (redirectedRef.current) return
                redirectedRef.current = true
                const rec = confirmedOrder
                setConfirmedOrder(null)
                onOrderConfirmed?.(rec, 'orders')
                onTriggerToast?.(`Order ${rec.refId} added to My Orders!`)
              }}
              className="mt-2.5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#5E22B8] to-[#7C3AED] py-2.5 text-[13px] font-extrabold text-white shadow-md active:scale-95"
            >
              View My Orders Now →
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
