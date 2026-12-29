import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'
import quoteBoxImg from '../../assets/quote/quote-box.png'
import simpleIphoneOn from '../../assets/quote/simple-iphone-on.png'
import iconRepairImg from '../../assets/icon-repair.png'
import iconRepairScreen from '../../assets/repair/icon-repair-screen.png'
import iconRepairWater from '../../assets/repair/icon-repair-water.png'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  detectCurrentLocation,
} from '../../data/indiaLocations'

const CLAIMS_STORAGE_KEY = 'phonecity_warranty_claims'
const PLANS_STORAGE_KEY = 'phonecity_warranty_plans'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

function formatDate(isoOrMs) {
  try {
    return new Date(isoOrMs).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

function generateWarrantyCode() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X')
  return `PC-WAR-${part()}-${Math.floor(1000 + Math.random() * 9000)}`
}

function playWarrantyChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const now = ctx.currentTime
    const notes = [
      { freq: 523.25, t: 0.0, d: 0.28 },
      { freq: 659.25, t: 0.09, d: 0.3 },
      { freq: 783.99, t: 0.18, d: 0.34 },
      { freq: 1046.5, t: 0.28, d: 0.52 },
    ]
    notes.forEach((n) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(n.freq, now + n.t)
      g.gain.setValueAtTime(0.0001, now + n.t)
      g.gain.exponentialRampToValueAtTime(0.16, now + n.t + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(now + n.t)
      osc.stop(now + n.t + n.d + 0.04)
    })
    setTimeout(() => ctx.close().catch(() => {}), 1400)
  } catch {
    // ignore audio block
  }
}

const FILTER_PILLS = [
  { id: 'all', icon: '🛡️', labelEn: 'Overview', labelHi: 'होम' },
  { id: 'plans', icon: '✨', labelEn: 'Buy Warranty', labelHi: 'नई वारंटी लें' },
  { id: 'check', icon: '✅', labelEn: 'Check Code / IMEI', labelHi: 'कोड / IMEI जांचें' },
  { id: 'claim', icon: '📄', labelEn: 'Claim Warranty', labelHi: 'वारंटी क्लेम' },
  { id: 'track', icon: '🕒', labelEn: 'Track Claims', labelHi: 'क्लेम स्टेटस' },
]

const HERO_SLIDES = [
  {
    id: 0,
    badgeEn: '🛡️ 100% PEACE OF MIND',
    badgeHi: '🛡️ 100% भरोसेमंद सुरक्षा',
    titleEn: 'Claim Your Warranty',
    titleHi: 'अपनी वारंटी क्लेम करें',
    subEn: 'Free Pickup & Zero Repair Cost',
    subHi: 'फ्री पिकअप • जीरो रिपेयर चार्ज',
    descEn: 'Use your Warranty Code or IMEI • Genuine parts',
    descHi: 'वारंटी कोड या IMEI से तुरंत क्लेम करें',
    ctaEn: 'Start Warranty Claim →',
    ctaHi: 'वारंटी क्लेम शुरू करें →',
    action: 'claim',
    image: quoteShieldImg,
    bgCls: 'from-[#064E3B] via-[#065F46] to-[#0D9488]',
  },
  {
    id: 1,
    badgeEn: '✨ INSTANT WARRANTY CODE',
    badgeHi: '✨ तुरंत वारंटी कोड',
    titleEn: 'Buy New Warranty Plan',
    titleHi: 'नई वारंटी खरीदें',
    subEn: 'Get Unique Code from ₹499',
    subHi: 'सिर्फ ₹499 से अपना कोड पाएं',
    descEn: 'Enter IMEI • Pick plan • Instant digital certificate',
    descHi: 'IMEI डालें • प्लान चुनें • तुरंत सर्टिफिकेट',
    ctaEn: 'Buy Warranty Now →',
    ctaHi: 'अभी वारंटी लें →',
    action: 'plans',
    image: iconRepairScreen,
    bgCls: 'from-[#065F46] via-[#0F766E] to-[#0369A1]',
  },
  {
    id: 2,
    badgeEn: '⚡ CHECK VALIDITY',
    badgeHi: '⚡ वैलिडिटी चेक करें',
    titleEn: 'Verify Code or IMEI',
    titleHi: 'कोड / IMEI वैलिडिटी जांचें',
    subEn: 'Check Exact Expiry Date Live',
    subHi: 'कब तक वैलिड है तुरंत देखें',
    descEn: 'Supports PC-WAR Codes, 15-digit IMEI & Order IDs',
    descHi: 'PC-WAR कोड, 15-अंकों का IMEI और ऑर्डर ID',
    ctaEn: 'Check Validity →',
    ctaHi: 'अभी जांचें →',
    action: 'check',
    image: iconRepairWater,
    bgCls: 'from-[#0C4A6E] via-[#065F46] to-[#047857]',
  },
]

const LOOP_SLIDES = [...HERO_SLIDES, { ...HERO_SLIDES[0], id: 'clone-0' }]

const CLAIM_ISSUES = [
  { id: 'display', label: 'Display / Touch Issue', icon: '📱' },
  { id: 'battery', label: 'Battery Drain (<80%)', icon: '🔋' },
  { id: 'charging', label: 'Charging Port Fault', icon: '🔌' },
  { id: 'speaker', label: 'Speaker / Mic Issue', icon: '🔊' },
  { id: 'camera', label: 'Camera / Focus Fault', icon: '📷' },
  { id: 'network', label: 'Wi-Fi / 5G Network', icon: '📶' },
  { id: 'buttons', label: 'Power / Volume Button', icon: '🔘' },
  { id: 'other', label: 'Other Hardware Fault', icon: '⚙️' },
]

const PROTECTION_PLANS = [
  {
    id: 'ext-6m',
    name: '+6 Months Extended',
    days: 180,
    price: 499,
    tag: 'POPULAR',
    accent: 'border-emerald-300 bg-emerald-50/50',
    features: [
      '180 days hardware fault cover',
      'Battery health <80% free swap',
      'Free doorstep pickup & drop',
      'Unique PC-WAR warranty code',
    ],
  },
  {
    id: 'ext-12m',
    name: '+12 Months Total Cover',
    days: 365,
    price: 899,
    tag: 'BEST VALUE',
    accent: 'border-amber-300 bg-amber-50/50',
    features: [
      '365 days full hardware cover',
      'Display touch & speaker cover',
      '48-hour priority repair / swap',
      'Transferable if you sell later',
    ],
  },
  {
    id: 'adld-12m',
    name: 'Accidental & Liquid Shield',
    days: 365,
    price: 1299,
    tag: 'ULTIMATE',
    accent: 'border-teal-400 bg-teal-50/55',
    features: [
      'Cracked screen & back glass',
      'Accidental water / spill cover',
      'Up to 2 claims per year',
      'Instant digital certificate',
    ],
  },
]

const PICKUP_SLOTS = [
  'Today, 4 PM – 7 PM',
  'Tomorrow, 10 AM – 1 PM',
  'Tomorrow, 4 PM – 7 PM',
  'In 2 Days, 11 AM – 3 PM',
]

export function WarrantyPage({
  lang = 'en',
  orders = [],
  location = 'Delhi NCR',
  detectedLocation,
  entered = true,
  headingGlow = false,
  onTriggerToast,
  onAddPlanToCart,
  onSaveOrder,
}) {
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'plans' | 'check' | 'claim' | 'track'
  const [slideIdx, setSlideIdx] = useState(0)
  const [noAnim, setNoAnim] = useState(false)
  const [checkedResult, setCheckedResult] = useState(null)

  const [purchasedPlans, setPurchasedPlans] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PLANS_STORAGE_KEY) || '[]') || []
    } catch {
      return []
    }
  })

  const [claims, setClaims] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CLAIMS_STORAGE_KEY) || '[]') || []
    } catch {
      return []
    }
  })

  // Buy New Warranty form state
  const [buyForm, setBuyForm] = useState(() => {
    let saved = {}
    try {
      saved = JSON.parse(localStorage.getItem('phonecity_account') || '{}') || {}
    } catch {
      saved = {}
    }
    return {
      planId: PROTECTION_PLANS[1].id,
      deviceName: '',
      imei: '',
      name: saved.name || '',
      mobile: saved.mobile || '',
    }
  })
  const [buyMissing, setBuyMissing] = useState([])
  const [activatedCert, setActivatedCert] = useState(null)

  // File Claim form state
  const [issuePhoto, setIssuePhoto] = useState('')
  const [claimMissing, setClaimMissing] = useState([])
  const [detecting, setDetecting] = useState(false)
  const [popupClaim, setPopupClaim] = useState(null)
  const [popReady, setPopReady] = useState(false)
  const bodyTopRef = useRef(null)

  const [claimForm, setClaimForm] = useState(() => {
    let saved = {}
    try {
      saved = JSON.parse(localStorage.getItem('phonecity_account') || '{}') || {}
    } catch {
      saved = {}
    }
    return {
      codeOrRef: '',
      deviceName: '',
      imei: '',
      issueIds: [],
      description: '',
      name: saved.name || '',
      mobile: saved.mobile || '',
      state: saved.state || detectedLocation?.state || '',
      district: saved.district || detectedLocation?.district || '',
      area: saved.area || detectedLocation?.area || '',
      pincode: saved.pincode || detectedLocation?.pincode || '',
      slot: PICKUP_SLOTS[1],
    }
  })

  // Seamless infinite forward looping hero carousel
  useEffect(() => {
    const id = setInterval(() => {
      setNoAnim(false)
      setSlideIdx((prev) => prev + 1)
    }, 4200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (slideIdx !== HERO_SLIDES.length) return
    const t = setTimeout(() => {
      setNoAnim(true)
      setSlideIdx(0)
    }, 680)
    return () => clearTimeout(t)
  }, [slideIdx])

  const activeDot = slideIdx % HERO_SLIDES.length

  const eligibleOrders = useMemo(
    () => orders.filter((o) => o.orderType === 'buy' || o.orderType === 'repair'),
    [orders],
  )

  const persistPlans = (next) => {
    setPurchasedPlans(next)
    try {
      localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota
    }
  }

  const persistClaims = (next) => {
    setClaims(next)
    try {
      localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota
    }
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      onTriggerToast?.(`Copied Warranty Code: ${code}`)
    } catch {
      onTriggerToast?.(`Warranty Code: ${code}`)
    }
  }

  const switchCategory = (tabId) => {
    setActiveTab(tabId)
    setBuyMissing([])
    setClaimMissing([])
    requestAnimationFrame(() => {
      bodyTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const runWarrantyCheck = (rawQuery) => {
    const q = String(rawQuery ?? search).trim()
    if (!q) {
      onTriggerToast?.('Enter Warranty Code (PC-WAR-...), 15-digit IMEI, or Order ID')
      return
    }
    const qLower = q.toLowerCase()

    // 1. Check purchased warranty plans by Code, IMEI, or Device
    const matchPlan = purchasedPlans.find(
      (p) =>
        p.code.toLowerCase() === qLower ||
        p.code.toLowerCase().includes(qLower) ||
        p.imei === q ||
        p.deviceName.toLowerCase().includes(qLower),
    )
    if (matchPlan) {
      const now = Date.now()
      const expiryMs = new Date(matchPlan.expiryDate).getTime()
      const startMs = new Date(matchPlan.startDate).getTime()
      const totalDays = Math.max(1, Math.round((expiryMs - startMs) / 86400000))
      const daysLeft = Math.max(0, Math.ceil((expiryMs - now) / 86400000))
      const isValid = expiryMs > now
      setCheckedResult({
        found: true,
        isValid,
        code: matchPlan.code,
        deviceName: matchPlan.deviceName,
        imei: matchPlan.imei,
        planName: matchPlan.planName,
        validFrom: formatDate(matchPlan.startDate),
        validTill: formatDate(matchPlan.expiryDate),
        daysLeft,
        totalDays,
        holder: matchPlan.customerName,
      })
      setActiveTab('check')
      return
    }

    // 2. Check Buy/Repair Orders (built-in 6-month warranty)
    const matchOrder = eligibleOrders.find(
      (o) =>
        o.refId.toLowerCase().includes(qLower) ||
        (o.itemName || '').toLowerCase().includes(qLower),
    )
    if (matchOrder) {
      const startMs = new Date(matchOrder.createdAt || Date.now()).getTime()
      const expiryMs = startMs + 180 * 86400000
      const daysLeft = Math.max(0, Math.ceil((expiryMs - Date.now()) / 86400000))
      const isValid = expiryMs > Date.now()
      setCheckedResult({
        found: true,
        isValid,
        code: matchOrder.refId,
        deviceName: matchOrder.itemName,
        imei: /^\d{15}$/.test(q) ? q : 'Verified via Order ID',
        planName: matchOrder.orderType === 'repair' ? '6-Mo Repair Warranty' : '6-Mo Certified Warranty',
        validFrom: formatDate(startMs),
        validTill: formatDate(expiryMs),
        daysLeft,
        totalDays: 180,
        holder: matchOrder.customer?.name || 'Phone City Customer',
      })
      setActiveTab('check')
      return
    }

    setCheckedResult({
      found: false,
      query: q,
    })
    setActiveTab('check')
  }

  const handleActivateNewWarranty = (e) => {
    e?.preventDefault()
    const missing = []
    if (!buyForm.deviceName.trim()) missing.push('deviceName')
    if (buyForm.imei.length !== 15) missing.push('imei')
    if (!buyForm.name.trim()) missing.push('name')
    if (buyForm.mobile.length !== 10) missing.push('mobile')

    if (missing.length > 0) {
      setBuyMissing(missing)
      document.querySelector(`[data-wb-key="${missing[0]}"]`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      return
    }

    const plan = PROTECTION_PLANS.find((p) => p.id === buyForm.planId) || PROTECTION_PLANS[0]
    const now = new Date()
    const expiry = new Date(now.getTime() + plan.days * 86400000)
    const record = {
      code: generateWarrantyCode(),
      planId: plan.id,
      planName: plan.name,
      price: plan.price,
      days: plan.days,
      deviceName: buyForm.deviceName.trim(),
      imei: buyForm.imei,
      customerName: buyForm.name.trim(),
      mobile: buyForm.mobile,
      startDate: now.toISOString(),
      expiryDate: expiry.toISOString(),
    }

    persistPlans([record, ...purchasedPlans])
    onSaveOrder?.({
      refId: record.code,
      orderType: 'warranty',
      itemName: `${record.deviceName} — ${record.planName}`,
      variantLabel: `IMEI: ${record.imei} • Code: ${record.code}`,
      warrantyCode: record.code,
      image: quoteShieldImg,
      finalPrice: record.price,
      payoutMethod: 'upi',
      pickupBadge: 'Active Plan',
      pickupDateText: `Valid till ${formatDate(record.expiryDate)}`,
      customer: {
        name: record.customerName,
        mobile: record.mobile,
        state: claimForm.state || detectedLocation?.state || '',
        district: claimForm.district || detectedLocation?.district || '',
        area: claimForm.area || detectedLocation?.area || '',
        pincode: claimForm.pincode || detectedLocation?.pincode || '',
      },
      createdAt: record.startDate,
    })
    setBuyMissing([])
    setBuyForm((p) => ({ ...p, deviceName: '', imei: '' }))
    setActivatedCert(record)
    setPopReady(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setPopReady(true)))
    playWarrantyChime()
  }

  const openClaimWithData = (prefill = {}) => {
    setClaimForm((p) => ({
      ...p,
      codeOrRef: prefill.code || p.codeOrRef,
      deviceName: prefill.deviceName || p.deviceName,
      imei: prefill.imei && /^\d{15}$/.test(prefill.imei) ? prefill.imei : p.imei,
    }))
    switchCategory('claim')
  }

  const handleAutoDetect = async () => {
    setDetecting(true)
    try {
      const loc = await detectCurrentLocation()
      if (!loc) return
      setClaimForm((p) => ({
        ...p,
        state: loc.state || p.state,
        district: loc.district || p.district,
        area: loc.area || p.area,
        pincode: loc.pincode || p.pincode,
      }))
      setClaimMissing((prev) => prev.filter((k) => !['state', 'district', 'area', 'pincode'].includes(k)))
      onTriggerToast?.(`Location set: ${loc.displayCity || loc.district || loc.state}`)
    } catch {
      onTriggerToast?.('Could not auto-detect — pick manually.')
    } finally {
      setDetecting(false)
    }
  }

  const handleSubmitClaim = (e) => {
    e?.preventDefault()
    const missing = []
    if (!claimForm.deviceName.trim()) missing.push('deviceName')
    if (claimForm.issueIds.length === 0) missing.push('issueIds')
    if (!claimForm.name.trim()) missing.push('name')
    if (claimForm.mobile.length !== 10) missing.push('mobile')
    if (!claimForm.state) missing.push('state')
    if (!claimForm.district) missing.push('district')
    if (!claimForm.area.trim()) missing.push('area')
    if (claimForm.pincode.length !== 6) missing.push('pincode')

    if (missing.length > 0) {
      setClaimMissing(missing)
      document.querySelector(`[data-wc-key="${missing[0]}"]`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      return
    }

    const claimId = `PC-CLM-${Math.floor(1000 + Math.random() * 9000)}`
    const issueNames = CLAIM_ISSUES.filter((i) => claimForm.issueIds.includes(i.id))
      .map((i) => i.label)
      .join(', ')

    const newClaim = {
      claimId,
      codeOrRef: claimForm.codeOrRef.trim() || 'Direct Verification',
      deviceName: claimForm.deviceName.trim(),
      imei: claimForm.imei.trim() || 'Pending Verification',
      issues: issueNames,
      hasPhoto: Boolean(issuePhoto),
      status: 'Approved • Pickup Assigned',
      slot: claimForm.slot,
      address: `${claimForm.area.trim()}, ${claimForm.district}, ${claimForm.state} - ${claimForm.pincode}`,
      customerName: claimForm.name.trim(),
      mobile: claimForm.mobile,
      createdAt: new Date().toISOString(),
    }

    persistClaims([newClaim, ...claims])
    setClaimMissing([])
    setIssuePhoto('')
    setClaimForm((p) => ({ ...p, issueIds: [], description: '' }))
    setActiveTab('track')
    setPopupClaim(newClaim)
    setPopReady(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setPopReady(true)))
    playWarrantyChime()
  }

  const districtOptions = claimForm.state ? INDIA_STATES_DISTRICTS[claimForm.state] || [] : []
  const hasCustomDistrict = claimForm.district && !districtOptions.includes(claimForm.district)
  const selectedBuyPlan = PROTECTION_PLANS.find((p) => p.id === buyForm.planId) || PROTECTION_PLANS[1]

  const inputCls = (err) =>
    `mt-1 min-h-[43px] w-full rounded-xl border px-3 text-[13px] font-semibold text-slate-900 focus:bg-white focus:outline-none disabled:opacity-50 ${
      err
        ? 'border-rose-500 bg-rose-50/75 ring-2 ring-rose-200'
        : 'border-slate-200 bg-slate-50 focus:border-emerald-600'
    }`

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-3 pt-3 pb-24 sm:px-6 md:max-w-none md:px-4 md:pt-5 lg:px-8 xl:px-12">
      {/* Unified Single-Row Warranty Toolbar on Desktop (Tabs + Check Search Together!) | Stacked on Mobile */}
      <div className="space-y-3 lg:flex lg:flex-row-reverse lg:items-center lg:justify-between lg:gap-4 lg:space-y-0 lg:rounded-2xl lg:border lg:border-emerald-200/70 lg:bg-white lg:px-3.5 lg:py-2.5 lg:shadow-[0_4px_18px_rgba(6,78,59,0.06)]">
      {/* Search Bar (Warranty Code / IMEI / Order ID) */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          runWarrantyCheck()
        }}
        className={`flex items-center gap-2 rounded-2xl border border-emerald-200/80 bg-white px-3 py-2 shadow-[0_4px_16px_rgba(6,78,59,0.08)] transition-all duration-300 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 lg:w-[min(36vw,430px)] lg:shrink-0 lg:rounded-xl lg:bg-slate-50/70 lg:px-3 lg:py-1.5 lg:shadow-none ${
          entered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-emerald-700" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            lang === 'hi'
              ? 'वारंटी कोड (PC-WAR-...), IMEI या ऑर्डर ID लिखें...'
              : 'Enter Warranty Code (PC-WAR-...), IMEI, or Order ID...'
          }
          className="w-full bg-transparent text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-[#064E3B] to-[#0D9488] px-3.5 py-1.5 text-[11.5px] font-extrabold text-white shadow-xs transition active:scale-95"
        >
          {lang === 'hi' ? 'चेक करें' : 'Check'}
        </button>
      </form>

      {/* Separate Warranty Category Tabs */}
      <div
        ref={bodyTopRef}
        className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] lg:min-w-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {FILTER_PILLS.map((pill) => {
          const active = activeTab === pill.id
          const badge =
            pill.id === 'plans'
              ? purchasedPlans.length
              : pill.id === 'track'
                ? claims.length
                : 0
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => switchCategory(pill.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-extrabold transition active:scale-95 ${
                active
                  ? 'border-[#047857] bg-[#047857] text-white shadow-xs'
                  : 'border-emerald-200/80 bg-emerald-50/60 text-[#065F46] hover:bg-emerald-100/70'
              }`}
            >
              <span className="text-[12.5px] leading-none">{pill.icon}</span>
              <span>{lang === 'hi' ? pill.labelHi : pill.labelEn}</span>
              {badge > 0 && (
                <span className={`rounded-full px-1.5 text-[10px] font-black ${active ? 'bg-amber-300 text-slate-950' : 'bg-white text-emerald-700'}`}>
                  {badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
      </div>

      {/* ===== CATEGORY 1: OVERVIEW ===== */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="pt-0.5">
            <h2
              data-brand-heading
              className={`text-[19px] font-black tracking-tight text-slate-900 transition-all duration-300 md:text-2xl ${
                headingGlow ? 'scale-[1.03] text-emerald-700' : ''
              }`}
            >
              {lang === 'hi' ? 'आसान वारंटी केयर' : 'Hassle-Free Warranty Care'}
            </h2>
            <p className="text-[12.5px] font-medium text-slate-500">
              {lang === 'hi'
                ? 'नई वारंटी खरीदें • कोड/IMEI वैलिडिटी चेक करें • फ्री क्लेम'
                : 'Buy warranty plans • Check code / IMEI validity • Free claim'}
            </p>
          </div>

          {/* Seamless Infinite Emerald-Gold Hero Carousel — Full-Bleed on Desktop */}
          <div className="relative overflow-hidden rounded-3xl shadow-[0_12px_28px_rgba(6,78,59,0.24)] md:-mx-4 md:rounded-none md:shadow-none lg:-mx-8 xl:-mx-12">
            <button
              type="button"
              onClick={() => {
                setNoAnim(false)
                setSlideIdx((prev) => (prev <= 0 ? HERO_SLIDES.length - 1 : prev - 1))
              }}
              aria-label="Previous slide"
              className="absolute top-1/2 left-4 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/85 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95 md:flex lg:left-6"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m14.5 6.5-5.5 5.5 5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                setNoAnim(false)
                setSlideIdx((prev) => prev + 1)
              }}
              aria-label="Next slide"
              className="absolute top-1/2 right-4 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/85 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95 md:flex lg:right-6"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m9.5 6.5 5.5 5.5-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div
              className={`flex ${noAnim ? '' : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'}`}
              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
            >
              {LOOP_SLIDES.map((slide) => (
                <div
                  key={slide.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => switchCategory(slide.action)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && switchCategory(slide.action)}
                  className={`relative flex min-w-full cursor-pointer items-center justify-between gap-3 overflow-hidden bg-gradient-to-br px-4 py-5 text-white sm:px-7 sm:py-7 md:min-h-[330px] md:px-16 lg:min-h-[370px] lg:px-24 xl:px-28 ${slide.bgCls}`}
                >
                  <div className="pointer-events-none absolute -right-8 -bottom-10 h-44 w-44 rounded-full bg-amber-300/20 blur-2xl md:h-80 md:w-80" />
                  <div className="relative z-10 min-w-0 flex-1 space-y-1.5 pr-1 md:space-y-3">
                    <span className="inline-flex items-center rounded-full border border-amber-300/45 bg-amber-400/20 px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-amber-200 uppercase md:px-3 md:py-1 md:text-xs">
                      {lang === 'hi' ? slide.badgeHi : slide.badgeEn}
                    </span>
                    <h3 className="text-[19px] leading-tight font-black text-white sm:text-3xl md:text-5xl lg:text-[54px]">
                      {lang === 'hi' ? slide.titleHi : slide.titleEn}
                    </h3>
                    <p className="text-[12px] font-bold text-amber-200 sm:text-base md:text-2xl">
                      {lang === 'hi' ? slide.subHi : slide.subEn}
                    </p>
                    <div className="hidden flex-wrap items-center gap-2 pt-1 md:flex">
                      {[
                        lang === 'hi' ? '✓ तुरंत PC-WAR कोड' : '✓ Instant PC-WAR Code',
                        lang === 'hi' ? '✓ कोई छुपा शुल्क नहीं' : '✓ Zero Hidden Fees',
                        lang === 'hi' ? '✓ लाइव क्लेम ट्रैकिंग' : '✓ Live Claim Tracking',
                      ].map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[11.5px] font-bold text-white/95"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] px-3.5 py-2 text-[11.5px] font-black text-slate-950 shadow-md sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-[15px]">
                      {lang === 'hi' ? slide.ctaHi : slide.ctaEn}
                    </span>
                  </div>
                  <div className="relative z-10 flex h-22 w-22 shrink-0 items-center justify-center rounded-2xl bg-white/14 p-2.5 ring-2 ring-amber-300/45 shadow-lg sm:h-36 sm:w-36 sm:rounded-3xl md:h-48 md:w-48 md:p-5 lg:h-56 lg:w-56">
                    <img src={slide.image} alt={slide.titleEn} className="h-full w-full object-contain drop-shadow-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => {
                  setNoAnim(false)
                  setSlideIdx(idx)
                }}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  activeDot === idx ? 'w-6 bg-[#047857]' : 'w-1.5 bg-slate-300'
                }`}
              />
            ))}
          </div>

          {/* 4 Separate Warranty Service Cards */}
          <section className="space-y-2.5">
            <h3 className="text-[15.5px] font-extrabold text-slate-900">
              {lang === 'hi' ? 'वारंटी कैटेगरी चुनें' : 'Warranty Services'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: 'plans', img: quoteShieldImg, title: 'Buy New Warranty', sub: 'Get PC-WAR Code', cls: 'border-amber-200 bg-amber-50/50' },
                { id: 'check', img: simpleIphoneOn, title: 'Check Validity', sub: 'Code / IMEI lookup', cls: 'border-emerald-200 bg-emerald-50/50' },
                { id: 'claim', img: quoteBoxImg, title: 'Claim Warranty', sub: 'Free doorstep pickup', cls: 'border-teal-200 bg-teal-50/50' },
                { id: 'track', img: iconRepairImg, title: 'Track Claims', sub: `${claims.length} active record(s)`, cls: 'border-slate-200 bg-white' },
              ].map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => switchCategory(card.id)}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border p-3.5 text-center shadow-xs transition hover:shadow-md active:scale-[0.97] ${card.cls}`}
                >
                  <img src={card.img} alt={card.title} className="h-12 w-12 object-contain mix-blend-multiply" />
                  <p className="mt-2 text-[12.5px] font-extrabold text-slate-900">{card.title}</p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-slate-500">{card.sub}</p>
                </button>
              ))}
            </div>
          </section>

          {/* How Warranty Claim Works */}
          <section className="space-y-2.5">
            <h3 className="text-[15.5px] font-extrabold text-slate-900">
              {lang === 'hi' ? 'वारंटी क्लेम कैसे काम करता है' : 'How Warranty Claim Works'}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { num: '1', img: simpleIphoneOn, title: 'Verify Code', sub: 'Code or IMEI' },
                { num: '2', img: quoteBoxImg, title: 'Free Pickup', sub: 'From doorstep' },
                { num: '3', img: iconRepairImg, title: 'Fix / Replace', sub: 'Within 48 hrs' },
              ].map((st) => (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => switchCategory(st.num === '1' ? 'check' : 'claim')}
                  className="flex cursor-pointer flex-col items-center rounded-2xl border border-emerald-100 bg-white p-3 text-center shadow-xs active:scale-95"
                >
                  <img src={st.img} alt={st.title} className="h-10 w-10 object-contain mix-blend-multiply" />
                  <p className="mt-1.5 text-[11.5px] font-extrabold text-slate-900">{st.num}. {st.title}</p>
                  <p className="text-[10px] font-medium text-slate-500">{st.sub}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ===== CATEGORY 2: BUY NEW WARRANTY (IMEI -> Plan -> Instant PC-WAR Code!) ===== */}
      {activeTab === 'plans' && (
        <div className="space-y-4">
          <section className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-black text-slate-900">
                  ✨ {lang === 'hi' ? 'नई वारंटी खरीदें और कोड पाएं' : 'Buy New Warranty & Get Code'}
                </h3>
                <p className="text-[11.5px] font-medium text-slate-500">
                  Enter your IMEI, select a plan & activate your instant unique **PC-WAR** code
                </p>
              </div>
              <img src={quoteShieldImg} alt="" className="h-10 w-10 shrink-0 object-contain" />
            </div>

            {/* Step A: Pick Plan */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PROTECTION_PLANS.map((plan) => {
                const active = buyForm.planId === plan.id
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setBuyForm((p) => ({ ...p, planId: plan.id }))}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                      active
                        ? 'border-[#047857] bg-emerald-50 ring-2 ring-emerald-200'
                        : `${plan.accent} hover:border-emerald-300`
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-black text-amber-300">
                          {plan.tag}
                        </span>
                        <span className="text-[16px] font-black text-[#064E3B]">{formatINR(plan.price)}</span>
                      </div>
                      <h4 className="mt-2 text-[13.5px] font-black text-slate-900">{plan.name}</h4>
                      <ul className="mt-1.5 space-y-1">
                        {plan.features.map((f) => (
                          <li key={f} className="text-[11px] font-semibold text-slate-700">
                            <span className="mr-1 text-emerald-600">✓</span>{f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className={`mt-2.5 text-center text-[11px] font-extrabold ${active ? 'text-[#047857]' : 'text-slate-400'}`}>
                      {active ? '✓ Selected Plan' : 'Tap to Select'}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Step B: Device, IMEI & Customer Form */}
            <form onSubmit={handleActivateNewWarranty} className="space-y-3 border-t border-slate-100 pt-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div data-wb-key="deviceName">
                  <label className="text-[11.5px] font-bold text-slate-700">Phone / Laptop Model *</label>
                  <input
                    type="text"
                    value={buyForm.deviceName}
                    onChange={(e) => {
                      setBuyForm((p) => ({ ...p, deviceName: e.target.value }))
                      setBuyMissing((m) => m.filter((k) => k !== 'deviceName'))
                    }}
                    placeholder="e.g. iPhone 15 Pro / Galaxy S24"
                    className={inputCls(buyMissing.includes('deviceName'))}
                  />
                </div>
                <div data-wb-key="imei">
                  <div className="flex justify-between">
                    <label className="text-[11.5px] font-bold text-slate-700">15-Digit IMEI (*#06#) *</label>
                    <span className={`text-[10.5px] font-extrabold ${buyForm.imei.length === 15 ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {buyForm.imei.length} / 15
                    </span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={buyForm.imei}
                    onChange={(e) => {
                      setBuyForm((p) => ({ ...p, imei: e.target.value.replace(/\D/g, '').slice(0, 15) }))
                      setBuyMissing((m) => m.filter((k) => k !== 'imei'))
                    }}
                    placeholder="Enter 15-digit IMEI number"
                    className={inputCls(buyMissing.includes('imei'))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div data-wb-key="name">
                  <label className="text-[11.5px] font-bold text-slate-700">Your Full Name *</label>
                  <input
                    type="text"
                    value={buyForm.name}
                    onChange={(e) => {
                      setBuyForm((p) => ({ ...p, name: e.target.value }))
                      setBuyMissing((m) => m.filter((k) => k !== 'name'))
                    }}
                    placeholder="Owner name"
                    className={inputCls(buyMissing.includes('name'))}
                  />
                </div>
                <div data-wb-key="mobile">
                  <label className="text-[11.5px] font-bold text-slate-700">Mobile Number *</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={buyForm.mobile}
                    onChange={(e) => {
                      setBuyForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                      setBuyMissing((m) => m.filter((k) => k !== 'mobile'))
                    }}
                    placeholder="10-digit mobile"
                    className={inputCls(buyMissing.includes('mobile'))}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="submit"
                  className="flex-1 cursor-pointer rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#0D9488] py-3 text-[13.5px] font-black text-white shadow-md active:scale-[0.98]"
                >
                  ✨ Activate Warranty & Get Code • {formatINR(selectedBuyPlan.price)}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddPlanToCart?.({
                      id: `warranty-plan-${selectedBuyPlan.id}-${Date.now()}`,
                      itemId: selectedBuyPlan.id,
                      type: 'warranty',
                      name: `Warranty: ${selectedBuyPlan.name}`,
                      color: buyForm.deviceName || 'Protection Plan',
                      variant: buyForm.imei ? `IMEI: ${buyForm.imei}` : 'Digital Certificate',
                      deviceName: buyForm.deviceName || 'Smartphone',
                      imei: buyForm.imei || '',
                      days: selectedBuyPlan.days,
                      planName: selectedBuyPlan.name,
                      price: selectedBuyPlan.price,
                      image: quoteShieldImg,
                      warranty: selectedBuyPlan.name,
                    })
                  }
                  className="cursor-pointer rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3 text-[12.5px] font-extrabold text-[#065F46] active:scale-[0.98]"
                >
                  🛒 Add to Cart
                </button>
              </div>
            </form>
          </section>

          {/* My Active Purchased Warranty Codes */}
          {purchasedPlans.length > 0 && (
            <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h4 className="text-[14px] font-extrabold text-slate-900">
                🎫 My Active Warranty Codes ({purchasedPlans.length})
              </h4>
              <div className="space-y-2.5">
                {purchasedPlans.map((p) => (
                  <div
                    key={p.code}
                    className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 to-amber-50/40 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => copyCode(p.code)}
                        className="cursor-pointer rounded-full bg-slate-900 px-3 py-1 text-[11px] font-black tracking-wider text-amber-300"
                      >
                        {p.code} 📋
                      </button>
                      <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                        Valid till {formatDate(p.expiryDate)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] font-black text-slate-900">
                      {p.deviceName} • <span className="text-emerald-700">{p.planName}</span>
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600">
                      IMEI: <strong>{p.imei}</strong> • Activated {formatDate(p.startDate)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ===== CATEGORY 3: CHECK VALIDITY BY CODE / IMEI / ORDER ID ===== */}
      {activeTab === 'check' && (
        <section className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs">
          <div>
            <h3 className="text-[16px] font-black text-slate-900">
              ✅ Check Warranty Code / IMEI Validity
            </h3>
            <p className="text-[11.5px] font-medium text-slate-500">
              Enter your **PC-WAR** code, **15-digit IMEI**, or **Order ID** in the search bar above to check exact expiry date.
            </p>
          </div>

          {checkedResult && (
            checkedResult.found ? (
              <div
                className={`rounded-2xl border p-4 ${
                  checkedResult.isValid
                    ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-amber-50/50'
                    : 'border-rose-300 bg-rose-50/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black text-white ${
                        checkedResult.isValid ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    >
                      {checkedResult.isValid ? '✓ VALID & ACTIVE' : '✕ EXPIRED'}
                    </span>
                    <h4 className="mt-1.5 text-[16px] font-black text-slate-900">
                      {checkedResult.deviceName}
                    </h4>
                    <p className="text-[12px] font-bold text-[#065F46]">{checkedResult.planName}</p>
                  </div>
                  <img src={quoteShieldImg} alt="" className="h-12 w-12 shrink-0 object-contain" />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px]">
                  <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-slate-200/70">
                    <p className="text-[9.5px] font-bold text-slate-400 uppercase">Warranty Code</p>
                    <button
                      type="button"
                      onClick={() => copyCode(checkedResult.code)}
                      className="cursor-pointer font-black text-slate-900"
                    >
                      {checkedResult.code} 📋
                    </button>
                  </div>
                  <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-slate-200/70">
                    <p className="text-[9.5px] font-bold text-slate-400 uppercase">IMEI</p>
                    <p className="truncate font-extrabold text-slate-900">{checkedResult.imei}</p>
                  </div>
                  <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-slate-200/70">
                    <p className="text-[9.5px] font-bold text-slate-400 uppercase">Valid From</p>
                    <p className="font-extrabold text-slate-900">{checkedResult.validFrom}</p>
                  </div>
                  <div className="rounded-xl bg-white/90 px-3 py-2 ring-1 ring-slate-200/70">
                    <p className="text-[9.5px] font-bold text-slate-400 uppercase">Valid Till</p>
                    <p className={`font-black ${checkedResult.isValid ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {checkedResult.validTill}
                    </p>
                  </div>
                </div>

                {checkedResult.isValid && (
                  <>
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[11px] font-bold text-slate-600">
                        <span>Remaining Validity</span>
                        <span className="text-emerald-700">
                          {checkedResult.daysLeft} / {checkedResult.totalDays} days left
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                          style={{
                            width: `${Math.min(100, Math.max(4, Math.round((checkedResult.daysLeft / checkedResult.totalDays) * 100)))}%`,
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openClaimWithData(checkedResult)}
                      className="mt-3.5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#064E3B] to-[#0D9488] py-2.5 text-[12.5px] font-extrabold text-white active:scale-[0.98]"
                    >
                      File Warranty Claim with This Code →
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 text-xs">
                <p className="font-extrabold text-amber-900">
                  No warranty found for “{checkedResult.query}”.
                </p>
                <p className="mt-0.5 font-medium text-amber-800">
                  Want protection for this device? Tap <strong>Buy Warranty</strong> to activate a plan and get your instant **PC-WAR** code!
                </p>
              </div>
            )
          )}

          {/* Quick-tap chips for all Purchased Codes + Orders */}
          {(purchasedPlans.length > 0 || eligibleOrders.length > 0) && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-[10.5px] font-extrabold tracking-wide text-slate-400 uppercase">
                Quick check your saved codes & orders:
              </p>
              <div className="flex flex-wrap gap-2">
                {purchasedPlans.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => {
                      setSearch(p.code)
                      runWarrantyCheck(p.code)
                    }}
                    className="cursor-pointer rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11.5px] font-extrabold text-amber-900 hover:bg-amber-100"
                  >
                    🎫 {p.code}
                  </button>
                ))}
                {eligibleOrders.slice(0, 4).map((o) => (
                  <button
                    key={o.refId}
                    type="button"
                    onClick={() => {
                      setSearch(o.refId)
                      runWarrantyCheck(o.refId)
                    }}
                    className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-[11.5px] font-extrabold text-[#065F46] hover:bg-emerald-100"
                  >
                    #{o.refId} • {o.itemName}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===== CATEGORY 4: CLAIM WARRANTY ===== */}
      {activeTab === 'claim' && (
        <form
          onSubmit={handleSubmitClaim}
          className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs"
        >
          <div>
            <h3 className="text-[16px] font-black text-slate-900">
              📄 Claim Free Warranty
            </h3>
            <p className="text-[11.5px] font-medium text-slate-500">
              Enter your Warranty Code / IMEI & issue details — free doorstep pickup & repair
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="text-[11.5px] font-bold text-slate-700">Warranty Code / Order ID</label>
              <input
                type="text"
                value={claimForm.codeOrRef}
                onChange={(e) => setClaimForm((p) => ({ ...p, codeOrRef: e.target.value }))}
                placeholder="PC-WAR-... or PC-B..."
                className={inputCls(false)}
              />
            </div>
            <div data-wc-key="deviceName">
              <label className="text-[11.5px] font-bold text-slate-700">Device Model *</label>
              <input
                type="text"
                value={claimForm.deviceName}
                onChange={(e) => {
                  setClaimForm((p) => ({ ...p, deviceName: e.target.value }))
                  setClaimMissing((m) => m.filter((k) => k !== 'deviceName'))
                }}
                placeholder="e.g. iPhone 14 Pro"
                className={inputCls(claimMissing.includes('deviceName'))}
              />
            </div>
            <div>
              <label className="text-[11.5px] font-bold text-slate-700">15-Digit IMEI (Optional)</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={claimForm.imei}
                onChange={(e) => setClaimForm((p) => ({ ...p, imei: e.target.value.replace(/\D/g, '').slice(0, 15) }))}
                placeholder="Dial *#06#"
                className={inputCls(false)}
              />
            </div>
          </div>

          <div data-wc-key="issueIds">
            <div className="flex justify-between">
              <label className="text-[11.5px] font-bold text-slate-700">Select Issue(s) *</label>
              {claimMissing.includes('issueIds') && (
                <span className="text-[10.5px] font-extrabold text-rose-600">Select at least 1</span>
              )}
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {CLAIM_ISSUES.map((iss) => {
                const active = claimForm.issueIds.includes(iss.id)
                return (
                  <button
                    key={iss.id}
                    type="button"
                    onClick={() => {
                      setClaimForm((p) => ({
                        ...p,
                        issueIds: active
                          ? p.issueIds.filter((x) => x !== iss.id)
                          : [...p.issueIds, iss.id],
                      }))
                      setClaimMissing((m) => m.filter((k) => k !== 'issueIds'))
                    }}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11.5px] font-bold transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                    }`}
                  >
                    <span>{iss.icon}</span>
                    <span className="truncate">{iss.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-slate-700">Attach Issue Photo (Optional)</label>
            <div className="mt-1 flex items-center gap-2.5">
              <label className="cursor-pointer rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-3.5 py-2 text-[11.5px] font-extrabold text-emerald-800 hover:bg-emerald-50">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const reader = new FileReader()
                    reader.onload = () => typeof reader.result === 'string' && setIssuePhoto(reader.result)
                    reader.readAsDataURL(file)
                  }}
                />
                📷 {issuePhoto ? 'Change Photo' : 'Upload Photo'}
              </label>
              {issuePhoto && (
                <img src={issuePhoto} alt="" className="h-10 w-10 rounded-lg border border-emerald-300 object-cover" />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div data-wc-key="name">
              <label className="text-[11.5px] font-bold text-slate-700">Full Name *</label>
              <input
                type="text"
                value={claimForm.name}
                onChange={(e) => {
                  setClaimForm((p) => ({ ...p, name: e.target.value }))
                  setClaimMissing((m) => m.filter((k) => k !== 'name'))
                }}
                placeholder="Your name"
                className={inputCls(claimMissing.includes('name'))}
              />
            </div>
            <div data-wc-key="mobile">
              <label className="text-[11.5px] font-bold text-slate-700">Mobile *</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={claimForm.mobile}
                onChange={(e) => {
                  setClaimForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                  setClaimMissing((m) => m.filter((k) => k !== 'mobile'))
                }}
                placeholder="10-digit mobile"
                className={inputCls(claimMissing.includes('mobile'))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="text-[11.5px] font-bold text-slate-700">Pickup Address *</label>
            <button
              type="button"
              onClick={handleAutoDetect}
              disabled={detecting}
              className="cursor-pointer rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700"
            >
              {detecting ? 'Fetching...' : 'Auto Detect GPS'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              data-wc-key="state"
              value={claimForm.state}
              onChange={(e) => {
                setClaimForm((p) => ({ ...p, state: e.target.value, district: '' }))
                setClaimMissing((m) => m.filter((k) => k !== 'state' && k !== 'district'))
              }}
              className={inputCls(claimMissing.includes('state'))}
            >
              <option value="">State</option>
              {STATE_NAMES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              data-wc-key="district"
              value={claimForm.district}
              disabled={!claimForm.state}
              onChange={(e) => {
                setClaimForm((p) => ({ ...p, district: e.target.value }))
                setClaimMissing((m) => m.filter((k) => k !== 'district'))
              }}
              className={inputCls(claimMissing.includes('district'))}
            >
              <option value="">District</option>
              {hasCustomDistrict && <option value={claimForm.district}>{claimForm.district}</option>}
              {districtOptions.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              data-wc-key="area"
              type="text"
              value={claimForm.area}
              onChange={(e) => {
                setClaimForm((p) => ({ ...p, area: e.target.value }))
                setClaimMissing((m) => m.filter((k) => k !== 'area'))
              }}
              placeholder={`Area, ${location}`}
              className={`${inputCls(claimMissing.includes('area'))} col-span-2`}
            />
            <input
              data-wc-key="pincode"
              type="tel"
              inputMode="numeric"
              maxLength={6}
              value={claimForm.pincode}
              onChange={(e) => {
                setClaimForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                setClaimMissing((m) => m.filter((k) => k !== 'pincode'))
              }}
              placeholder="Pincode"
              className={inputCls(claimMissing.includes('pincode'))}
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#0D9488] py-3 text-sm font-black text-white shadow-md active:scale-[0.98]"
          >
            🛡️ Submit Free Warranty Claim
          </button>
        </form>
      )}

      {/* ===== CATEGORY 5: TRACK FILED CLAIMS ===== */}
      {activeTab === 'track' && (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-[15.5px] font-black text-slate-900">
              🕒 {lang === 'hi' ? 'मेरा वारंटी क्लेम स्टेटस' : 'Warranty Claims Tracker'}
            </h3>
            <button
              type="button"
              onClick={() => switchCategory('claim')}
              className="cursor-pointer rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white active:scale-95"
            >
              + File Claim
            </button>
          </div>

          {claims.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 px-4 py-8 text-center">
              <p className="text-sm font-extrabold text-slate-700">No warranty claims filed yet</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Tap <strong>+ File Claim</strong> to start a free pickup & repair request.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {claims.map((cl) => (
                <div key={cl.claimId} className="rounded-2xl border border-emerald-200 bg-emerald-50/35 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900">{cl.claimId}</span>
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {cl.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] font-black text-slate-900">{cl.deviceName}</p>
                  <p className="text-[11.5px] font-semibold text-slate-600">
                    Code: <strong>{cl.codeOrRef}</strong> • {cl.issues}
                  </p>
                  <p className="mt-1 text-[11px] font-bold text-[#065F46]">
                    🚚 {cl.slot} • {cl.address}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Gold Trust Banner Footer */}
      <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] px-4 py-3 text-center shadow-xs">
        <p className="text-[11px] font-black tracking-wide text-[#78350F] uppercase sm:text-xs">
          ⚡ INSTANT CLAIM APPROVAL • Dedicated Priority Support ⚡
        </p>
        <p className="mt-0.5 text-[10.5px] font-semibold text-[#92400E]">
          No hidden charges • Doorstep pickup & drop • 24/7 Claim helpline
        </p>
      </div>

      {/* Activated New Warranty Certificate Popup (Copyable PC-WAR Code!) */}
      {activatedCert && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div
            className={`w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl transition-all duration-300 ${
              popReady ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
            }`}
          >
            <div className="bg-gradient-to-r from-[#064E3B] to-[#0D9488] px-5 py-5 text-white">
              <img src={quoteShieldImg} alt="" className="mx-auto h-14 w-14 object-contain" />
              <h3 className="mt-2 text-lg font-black">Warranty Activated!</h3>
              <p className="text-[11px] font-semibold text-emerald-100">{activatedCert.planName}</p>
            </div>
            <div className="space-y-3 p-5">
              <div className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-3">
                <p className="text-[10px] font-extrabold tracking-widest text-amber-800 uppercase">
                  Your Unique Warranty Code
                </p>
                <p className="mt-1 text-lg font-black tracking-wider text-slate-900">
                  {activatedCert.code}
                </p>
                <button
                  type="button"
                  onClick={() => copyCode(activatedCert.code)}
                  className="mt-1.5 cursor-pointer rounded-full bg-slate-900 px-3 py-1 text-[10.5px] font-extrabold text-amber-300"
                >
                  📋 Copy Code
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-left text-[11px]">
                <div className="rounded-xl bg-slate-50 p-2">
                  <p className="text-slate-400">Device</p>
                  <p className="truncate font-extrabold text-slate-900">{activatedCert.deviceName}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2">
                  <p className="text-slate-400">Valid Till</p>
                  <p className="font-extrabold text-emerald-700">{formatDate(activatedCert.expiryDate)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const code = activatedCert.code
                  setActivatedCert(null)
                  setSearch(code)
                  runWarrantyCheck(code)
                }}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white active:scale-95"
              >
                Check Certificate Validity →
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Claim Submitted Popup */}
      {popupClaim && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div
            className={`w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl transition-all duration-300 ${
              popReady ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
            }`}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600 ring-8 ring-emerald-50">
              🛡️
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Claim Submitted!</h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Claim ID: <strong className="text-slate-900">{popupClaim.claimId}</strong>
            </p>
            <div className="mt-3 rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-[#064E3B]">
              <p className="text-sm font-black">{popupClaim.deviceName}</p>
              <p className="mt-0.5 text-[11px]">{popupClaim.issues}</p>
              <p className="mt-1 text-[11px] text-emerald-700">🚚 {popupClaim.slot}</p>
            </div>
            <button
              type="button"
              onClick={() => setPopupClaim(null)}
              className="mt-4 w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white active:scale-95"
            >
              View in Track Claims →
            </button>
          </div>
        </div>,
        document.body,
      )}
    </main>
  )
}
