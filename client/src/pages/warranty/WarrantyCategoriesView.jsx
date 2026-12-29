import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'
import quoteBoxImg from '../../assets/quote/quote-box.png'
import simpleIphoneOn from '../../assets/quote/simple-iphone-on.png'
import iconRepairImg from '../../assets/icon-repair.png'
import iconRepairScreen from '../../assets/repair/icon-repair-screen.png'
import iconRepairBattery from '../../assets/repair/icon-repair-battery.png'
import iconRepairCharging from '../../assets/repair/icon-repair-charging.png'
import iconRepairWater from '../../assets/repair/icon-repair-water.png'
import iconRepairSpeaker from '../../assets/repair/icon-repair-speaker.png'
import laptopMacbook from '../../assets/laptop-macbook.webp'
import audioAirpods from '../../assets/audio-airpods.webp'
import logoMascotImg from '../../assets/logo-mascot.png'

const PLANS_KEY = 'phonecity_warranty_plans'
const CLAIMS_KEY = 'phonecity_warranty_claims'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

function formatDate(d) {
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

function generateCode() {
  const seg = () => Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X')
  return `PC-WAR-${seg()}-${Math.floor(1000 + Math.random() * 9000)}`
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const now = ctx.currentTime
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.085)
      g.gain.setValueAtTime(0.0001, now + i * 0.085)
      g.gain.exponentialRampToValueAtTime(0.15, now + i * 0.085 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.35)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(now + i * 0.085)
      osc.stop(now + i * 0.085 + 0.4)
    })
    setTimeout(() => ctx.close().catch(() => {}), 1200)
  } catch {
    // ignore
  }
}

const TOP_MODES = [
  { id: 'check', icon: '✅', labelEn: 'Check Warranty', labelHi: 'वारंटी जांचें' },
  { id: 'claim', icon: '📄', labelEn: 'Claim Warranty', labelHi: 'वारंटी क्लेम' },
  { id: 'take', icon: '✨', labelEn: 'Take Warranty', labelHi: 'नई वारंटी लें' },
]

const CHECK_RAIL = [
  { id: 'lookup', labelEn: 'Code / IMEI', labelHi: 'कोड / IMEI', img: simpleIphoneOn },
  { id: 'codes', labelEn: 'Active Codes', labelHi: 'मेरे कोड', img: quoteShieldImg },
]

const CLAIM_STATUS_META = {
  pending: {
    label: 'Pending',
    pill: 'bg-amber-100 text-amber-800 ring-amber-300',
    msg: 'Claim submitted! Verification team will review within 24 hrs.',
    step: 1,
  },
  checking: {
    label: 'Checking',
    pill: 'bg-sky-100 text-sky-800 ring-sky-300',
    msg: 'Our team is checking your warranty code, IMEI & reported issue.',
    step: 2,
  },
  approved: {
    label: 'Approved',
    pill: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
    msg: 'Great news! Your warranty claim is approved.',
    step: 3,
  },
  confirmed: {
    label: 'Confirmed',
    pill: 'bg-teal-600 text-white ring-teal-700',
    msg: 'Claim confirmed & completed successfully!',
    step: 4,
  },
  rejected: {
    label: 'Rejected',
    pill: 'bg-rose-100 text-rose-800 ring-rose-300',
    msg: 'Claim rejected (not covered under active plan or expired code).',
    step: 0,
  },
}

const TRACK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'checking', label: 'Checking' },
  { id: 'approved', label: 'Approved' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'rejected', label: 'Rejected' },
]

const CLAIM_RAIL = [
  { id: 'new', labelEn: 'New Claim', labelHi: 'नया क्लेम', img: quoteBoxImg, issueId: '' },
  { id: 'screen', labelEn: 'Display Fix', labelHi: 'डिस्प्ले', img: iconRepairScreen, issueId: 'display' },
  { id: 'battery', labelEn: 'Battery', labelHi: 'बैटरी', img: iconRepairBattery, issueId: 'battery' },
  { id: 'charging', labelEn: 'Charging', labelHi: 'चार्जिंग', img: iconRepairCharging, issueId: 'charging' },
  { id: 'track', labelEn: 'Track Claims', labelHi: 'स्टेटस देखें', img: iconRepairImg, issueId: '' },
]

const TAKE_RAIL = [
  { id: 'all', labelEn: 'All Plans', labelHi: 'सभी प्लान', img: quoteShieldImg },
  { id: 'all-in-one', labelEn: 'All-in-One', labelHi: 'सब कवर', img: quoteShieldImg },
  { id: 'display', labelEn: 'Display Only', labelHi: 'डिस्प्ले कवर', img: iconRepairScreen },
  { id: 'battery', labelEn: 'Battery Care', labelHi: 'बैटरी कवर', img: iconRepairBattery },
  { id: 'physical', labelEn: 'Drop & Water', labelHi: 'टूटन / पानी', img: iconRepairWater },
  { id: 'hardware', labelEn: 'Internal Parts', labelHi: 'हार्डवेयर', img: iconRepairSpeaker },
  { id: 'laptop', labelEn: 'Laptop Care', labelHi: 'लैपटॉप केयर', img: laptopMacbook },
  { id: 'audio', labelEn: 'Earbuds Care', labelHi: 'ईयरबड्स', img: audioAirpods },
]

const ALL_PLANS = [
  {
    id: 'all-in-one-12m',
    cat: 'all-in-one',
    name: 'All-in-One Total Shield',
    deviceType: 'Smartphone',
    durationLabel: '12 Months',
    days: 365,
    price: 1699,
    tag: '★ EVERYTHING COVERED',
    bestFor: 'Full peace of mind for expensive & daily-use phones',
    img: quoteShieldImg,
    covered: [
      'Display crack, touch & dead lines',
      'Physical drops & broken back glass',
      'Water / liquid spill damage',
      'Battery (<80%), charging & motherboard',
      'Speaker, mic, camera & Wi-Fi',
    ],
    notCovered: ['Lost / stolen phone', 'Unauthorized third-party repair'],
    claimsLimit: 'Up to 3 claims / year',
  },
  {
    id: 'display-12m',
    cat: 'display',
    name: 'Display & Screen Guard Plan',
    deviceType: 'Smartphone',
    durationLabel: '12 Months',
    days: 365,
    price: 599,
    tag: 'SCREEN ONLY',
    bestFor: 'Customers who mainly want cracked screen & touch safety',
    img: iconRepairScreen,
    covered: [
      'Cracked / shattered front glass',
      'Green/white lines & dead pixels',
      'Unresponsive or ghost touch',
      'OEM-grade free screen fitting',
    ],
    notCovered: ['Back glass / camera', 'Water damage & battery'],
    claimsLimit: '1 free screen swap / year',
  },
  {
    id: 'display-6m',
    cat: 'display',
    name: 'Quick Screen Care (6 Mo)',
    deviceType: 'Smartphone',
    durationLabel: '6 Months',
    days: 180,
    price: 349,
    tag: 'BUDGET SCREEN',
    bestFor: 'Short-term affordable front screen protection',
    img: iconRepairScreen,
    covered: [
      'Front screen touch & display failure',
      'Single accidental screen crack',
      'Free doorstep replacement',
    ],
    notCovered: ['Water / liquid damage', 'Back panel & internal parts'],
    claimsLimit: '1 claim in 6 months',
  },
  {
    id: 'battery-12m',
    cat: 'battery',
    name: 'Battery & Power Care',
    deviceType: 'Smartphone',
    durationLabel: '12 Months',
    days: 365,
    price: 299,
    tag: 'BATTERY CARE',
    bestFor: 'Heavy gamers, travellers & older phones with fast drain',
    img: iconRepairBattery,
    covered: [
      'Battery health drop below 80%',
      'Fast drain, heating or swollen cell',
      'Loose / dead charging port flex',
    ],
    notCovered: ['Physical drop or screen crack', 'Liquid / water damage'],
    claimsLimit: '1 free battery swap / year',
  },
  {
    id: 'physical-12m',
    cat: 'physical',
    name: 'Accidental & Water Shield',
    deviceType: 'Smartphone',
    durationLabel: '12 Months',
    days: 365,
    price: 1299,
    tag: 'DROP + LIQUID',
    bestFor: 'Protection against falls, broken glass & monsoon spills',
    img: iconRepairWater,
    covered: [
      'Accidental drops & bent frame',
      'Cracked screen & back glass',
      'Water, tea & rain liquid spills',
      'Doorstep pickup & priority fix',
    ],
    notCovered: ['Theft / lost device', 'Cosmetic paint scratches'],
    claimsLimit: 'Up to 2 claims / year',
  },
  {
    id: 'hardware-6m',
    cat: 'hardware',
    name: '+6 Mo Internal Hardware',
    deviceType: 'Smartphone',
    durationLabel: '6 Months',
    days: 180,
    price: 499,
    tag: 'POPULAR',
    bestFor: 'Extend standard warranty for all internal faults',
    img: simpleIphoneOn,
    covered: [
      'Motherboard & IC malfunctions',
      'Speaker, mic & earpiece faults',
      'Camera, Wi-Fi & 5G network chip',
      'Power & volume buttons',
    ],
    notCovered: ['Physical crack / drop', 'Water / liquid damage'],
    claimsLimit: 'Unlimited internal fixes',
  },
  {
    id: 'hardware-12m',
    cat: 'hardware',
    name: '+12 Mo Extended Hardware',
    deviceType: 'Smartphone',
    durationLabel: '12 Months',
    days: 365,
    price: 899,
    tag: 'BEST VALUE',
    bestFor: 'Full year worry-free protection for certified phones',
    img: iconRepairSpeaker,
    covered: [
      'All internal hardware & motherboard',
      'Battery health <80% included',
      'Camera, speaker, mic & buttons',
      'Transferable if you sell later',
    ],
    notCovered: ['Cracked glass / physical break', 'Liquid / water damage'],
    claimsLimit: 'Unlimited internal fixes',
  },
  {
    id: 'laptop-12m',
    cat: 'laptop',
    name: 'Laptop 12-Mo Total Care',
    deviceType: 'Laptop',
    durationLabel: '12 Months',
    days: 365,
    price: 1799,
    tag: 'LAPTOP CARE',
    bestFor: 'Students & professionals using MacBook, Dell, HP, Lenovo',
    img: laptopMacbook,
    covered: [
      'Motherboard, RAM & SSD faults',
      'Keyboard, trackpad & charging port',
      'Battery backup drop & fan noise',
      'Free home technician visit',
    ],
    notCovered: ['Liquid spill on keyboard', 'Physical hinge / screen break'],
    claimsLimit: 'Up to 2 claims / year',
  },
  {
    id: 'audio-12m',
    cat: 'audio',
    name: 'Earbuds 12-Mo Swap Cover',
    deviceType: 'Earbuds',
    durationLabel: '12 Months',
    days: 365,
    price: 299,
    tag: 'EARBUDS CARE',
    bestFor: 'AirPods, Sony, JBL, Galaxy Buds & OnePlus Buds',
    img: audioAirpods,
    covered: [
      'One-side sound drop or low volume',
      'Mic voice cut during calls',
      'Charging case battery failure',
    ],
    notCovered: ['Lost single earbud / case', 'Water immersion'],
    claimsLimit: '1 easy swap / year',
  },
]

const CLAIM_ISSUES = [
  { id: 'display', label: 'Display / Touch' },
  { id: 'battery', label: 'Battery (<80%)' },
  { id: 'charging', label: 'Charging Port' },
  { id: 'speaker', label: 'Speaker / Mic' },
  { id: 'camera', label: 'Camera / Lens' },
  { id: 'network', label: 'Wi-Fi / 5G' },
]

export function WarrantyCategoriesView({
  lang = 'en',
  cartCount = 0,
  onBackHome,
  onSelectService,
  onOpenCart,
  onAddPlanToCart,
  onSaveOrder,
  onTriggerToast,
}) {
  const [topMode, setTopMode] = useState('take') // 'check' | 'claim' | 'take'
  const [railId, setRailId] = useState('all')
  const [trackFilter, setTrackFilter] = useState('all')
  const [lookup, setLookup] = useState('')
  const [checkedResult, setCheckedResult] = useState(null)
  const [activePlan, setActivePlan] = useState(ALL_PLANS[0])
  const [certPopup, setCertPopup] = useState(null)
  const [claimPopup, setClaimPopup] = useState(null)

  const [plans, setPlans] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PLANS_KEY) || '[]') || []
    } catch {
      return []
    }
  })

  const [claims, setClaims] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CLAIMS_KEY) || '[]') || []
    } catch {
      return []
    }
  })

  const [takeForm, setTakeForm] = useState(() => {
    let saved = {}
    try {
      saved = JSON.parse(localStorage.getItem('phonecity_account') || '{}') || {}
    } catch {
      saved = {}
    }
    return {
      deviceName: '',
      imei: '',
      name: saved.name || '',
      mobile: saved.mobile || '',
    }
  })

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
      issueIds: [],
      note: '',
      name: saved.name || '',
      mobile: saved.mobile || '',
    }
  })

  const railItems = topMode === 'check' ? CHECK_RAIL : topMode === 'claim' ? CLAIM_RAIL : TAKE_RAIL

  const switchTopMode = (next) => {
    setTopMode(next)
    if (next === 'check') setRailId('lookup')
    else if (next === 'claim') setRailId('new')
    else setRailId('all')
  }

  const handleRailClick = (item) => {
    setRailId(item.id)
    if (topMode === 'claim' && item.issueId) {
      setClaimForm((p) => ({
        ...p,
        issueIds: p.issueIds.includes(item.issueId) ? p.issueIds : [...p.issueIds, item.issueId],
      }))
    }
    if (topMode === 'take' && item.id !== 'all') {
      const found = ALL_PLANS.find((pl) => pl.cat === item.id)
      if (found) setActivePlan(found)
    }
  }

  const filteredPlans = useMemo(() => {
    if (railId === 'all') return ALL_PLANS
    return ALL_PLANS.filter((p) => p.cat === railId)
  }, [railId])

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      onTriggerToast?.(`Copied: ${code}`)
    } catch {
      onTriggerToast?.(`Code: ${code}`)
    }
  }

  const runCheck = (raw) => {
    const q = String(raw ?? lookup).trim()
    if (!q) {
      onTriggerToast?.('Enter PC-WAR code, 15-digit IMEI, or Order ID')
      return
    }
    const qL = q.toLowerCase()
    const mp = plans.find((p) => p.code.toLowerCase().includes(qL) || p.imei === q || p.deviceName.toLowerCase().includes(qL))
    if (mp) {
      const now = Date.now()
      const exp = new Date(mp.expiryDate).getTime()
      const st = new Date(mp.startDate).getTime()
      setCheckedResult({
        found: true,
        isValid: exp > now,
        code: mp.code,
        deviceName: mp.deviceName,
        imei: mp.imei,
        planName: mp.planName,
        validFrom: formatDate(st),
        validTill: formatDate(exp),
        daysLeft: Math.max(0, Math.ceil((exp - now) / 86400000)),
        totalDays: Math.max(1, Math.round((exp - st) / 86400000)),
      })
      setRailId('lookup')
      return
    }
    setCheckedResult({ found: false, query: q })
    setRailId('lookup')
  }

  const handleActivatePlan = (e) => {
    e?.preventDefault()
    if (!takeForm.deviceName.trim() || takeForm.imei.length !== 15 || !takeForm.name.trim() || takeForm.mobile.length !== 10) {
      onTriggerToast?.('Fill Device Model, 15-digit IMEI, Name & 10-digit Mobile')
      return
    }
    const now = new Date()
    const expiry = new Date(now.getTime() + activePlan.days * 86400000)
    const rec = {
      code: generateCode(),
      planId: activePlan.id,
      planName: activePlan.name,
      price: activePlan.price,
      days: activePlan.days,
      deviceName: takeForm.deviceName.trim(),
      imei: takeForm.imei,
      customerName: takeForm.name.trim(),
      mobile: takeForm.mobile,
      startDate: now.toISOString(),
      expiryDate: expiry.toISOString(),
    }
    const updated = [rec, ...plans]
    setPlans(updated)
    try {
      localStorage.setItem(PLANS_KEY, JSON.stringify(updated))
    } catch {
      // ignore
    }
    setTakeForm((p) => ({ ...p, deviceName: '', imei: '' }))
    onSaveOrder?.({
      refId: rec.code,
      orderType: 'warranty',
      itemName: `${rec.deviceName} — ${rec.planName}`,
      variantLabel: `IMEI: ${rec.imei} • Code: ${rec.code}`,
      warrantyCode: rec.code,
      image: activePlan.img || quoteShieldImg,
      finalPrice: rec.price,
      payoutMethod: 'upi',
      pickupBadge: 'Active Plan',
      pickupDateText: `Valid till ${formatDate(rec.expiryDate)}`,
      customer: {
        name: rec.customerName,
        mobile: rec.mobile,
      },
      createdAt: rec.startDate,
    })
    setCertPopup(rec)
    playChime()
  }

  const handleClaimSubmit = (e) => {
    e?.preventDefault()
    if (!claimForm.deviceName.trim() || claimForm.issueIds.length === 0 || !claimForm.name.trim() || claimForm.mobile.length !== 10) {
      onTriggerToast?.('Fill Device Model, select Issue(s), Name & 10-digit Mobile')
      return
    }
    const cleanCode = claimForm.codeOrRef.trim()
    const matchedPlan = cleanCode
      ? plans.find((p) => p.code.toLowerCase() === cleanCode.toLowerCase() || p.imei === cleanCode)
      : null
    const isExpired = matchedPlan ? new Date(matchedPlan.expiryDate).getTime() <= Date.now() : false
    const statusKey = isExpired ? 'rejected' : 'pending'
    const rec = {
      claimId: `PC-CLM-${Math.floor(1000 + Math.random() * 9000)}`,
      codeOrRef: cleanCode || 'Direct Check',
      deviceName: claimForm.deviceName.trim(),
      issues: CLAIM_ISSUES.filter((i) => claimForm.issueIds.includes(i.id)).map((i) => i.label).join(', '),
      note: claimForm.note.trim(),
      statusKey,
      status: CLAIM_STATUS_META[statusKey].label,
      customerName: claimForm.name.trim(),
      mobile: claimForm.mobile,
      createdAt: new Date().toISOString(),
    }
    const updated = [rec, ...claims]
    setClaims(updated)
    try {
      localStorage.setItem(CLAIMS_KEY, JSON.stringify(updated))
    } catch {
      // ignore
    }
    setClaimForm((p) => ({ ...p, issueIds: [], note: '' }))
    setClaimPopup(rec)
    setTrackFilter('all')
    setRailId('track')
    playChime()
  }

  const getNormalizedStatusKey = (c) => {
    if (c.statusKey && CLAIM_STATUS_META[c.statusKey]) return c.statusKey
    const s = String(c.status || '').toLowerCase()
    if (s.includes('reject')) return 'rejected'
    if (s.includes('confirm')) return 'confirmed'
    if (s.includes('approv')) return 'approved'
    if (s.includes('check')) return 'checking'
    return 'pending'
  }

  const filteredClaims = useMemo(() => {
    if (trackFilter === 'all') return claims
    return claims.filter((c) => getNormalizedStatusKey(c) === trackFilter)
  }, [claims, trackFilter])

  return (
    <div className="flex min-h-[calc(100dvh-60px)] w-full flex-1 flex-col bg-slate-50 pb-16 md:min-h-screen md:pb-6">
      {/* Clean Sticky Header + Top 3 Warranty Tabs */}
      <div className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6 lg:max-w-none lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="hidden shrink-0 cursor-pointer items-center gap-2.5 transition active:scale-95 lg:flex"
                title={lang === 'hi' ? 'होम पर जाएं' : 'Go to Home'}
              >
                <img src={logoMascotImg} alt="Phone City" className="h-9 w-9 object-contain" />
                <div className="text-left leading-none">
                  <span className="block text-[17px] font-black tracking-tight text-slate-900">
                    Phone City
                  </span>
                  <span className="text-[8.5px] font-extrabold tracking-[0.14em] text-slate-500 uppercase">
                    SELL • BUY • REPAIR
                  </span>
                </div>
              </button>
            )}
            <div className="min-w-0 lg:hidden">
              <h2 className="truncate text-[17px] font-black tracking-tight text-[#064E3B]">
                {lang === 'hi' ? 'वारंटी केयर' : 'Warranty Care'}
              </h2>
              <p className="truncate text-[10.5px] font-semibold text-emerald-700">
                Check Validity • Claim Free • Take Extended Plan
              </p>
            </div>
          </div>

          {onSelectService && (
            <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
              {[
                { id: 'sell', labelEn: 'Sell', labelHi: 'बेचें', idleCls: 'border-purple-200/80 bg-purple-50/60 text-[#5B21B6] hover:bg-purple-50' },
                { id: 'buy', labelEn: 'Buy', labelHi: 'खरीदें', idleCls: 'border-pink-200/80 bg-pink-50/60 text-[#9D174D] hover:bg-pink-50' },
                { id: 'repair', labelEn: 'Repair', labelHi: 'रिपेयर', idleCls: 'border-cyan-200/80 bg-cyan-50/60 text-[#0369A1] hover:bg-cyan-50' },
                { id: 'warranty', labelEn: 'Warranty', labelHi: 'वारंटी', activeCls: 'border-[#059669] bg-[#059669] text-white shadow-xs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => tab.id !== 'warranty' && onSelectService(tab.id)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-extrabold transition active:scale-95 ${
                    tab.id === 'warranty' ? tab.activeCls : tab.idleCls
                  }`}
                >
                  {lang === 'hi' ? tab.labelHi : tab.labelEn}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            data-nav-target="cart"
            onClick={onOpenCart}
            aria-label="Open Cart"
            className="relative flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-emerald-50 px-2.5 text-[#064E3B] ring-1 ring-emerald-200 active:scale-95 lg:px-3.5"
          >
            <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="10" cy="19" r="1.4" fill="currentColor" />
              <circle cx="17" cy="19" r="1.4" fill="currentColor" />
            </svg>
            <span className="hidden text-[12.5px] font-extrabold lg:inline">
              {lang === 'hi' ? 'कार्ट' : 'Cart'}
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9.5px] font-black text-white lg:static">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Exact 3 Top Warranty Category Tabs */}
        <div className="mx-auto grid w-full max-w-6xl grid-cols-3 gap-1.5 px-3 pb-2.5 sm:px-6 lg:max-w-none lg:px-10">
          {TOP_MODES.map((m) => {
            const active = topMode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => switchTopMode(m.id)}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center text-[11px] font-extrabold transition active:scale-95 sm:text-xs ${
                  active
                    ? 'border-[#047857] bg-gradient-to-r from-[#064E3B] to-[#0D9488] text-white shadow-sm'
                    : 'border-emerald-200/80 bg-emerald-50/50 text-[#065F46] hover:bg-emerald-50'
                }`}
              >
                <span className="text-[12.5px]">{m.icon}</span>
                <span className="truncate">{lang === 'hi' ? m.labelHi : m.labelEn}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Split-Pane Layout: Left Vertical Rail + Right Dynamic Content */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 lg:max-w-none">
        {/* Left Rail */}
        <aside className="w-[88px] shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white sm:w-28 md:w-36">
          {railItems.map((item) => {
            const active = railId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRailClick(item)}
                className={`relative flex w-full cursor-pointer flex-col items-center gap-1 border-b border-slate-100 px-1.5 py-3 text-center transition ${
                  active ? 'bg-emerald-50/90 text-[#064E3B]' : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {active && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-[#047857]" />}
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl p-1.5 ${active ? 'bg-white shadow-xs ring-1 ring-emerald-300' : 'bg-slate-50'}`}>
                  <img src={item.img} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                </span>
                <span className="text-[10.5px] leading-tight font-extrabold sm:text-[11.5px]">
                  {lang === 'hi' ? item.labelHi : item.labelEn}
                </span>
              </button>
            )
          })}
        </aside>

        {/* Right Panel */}
        <section className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-5">
          {/* ==== CHECK WARRANTY ==== */}
          {topMode === 'check' && railId === 'lookup' && (
            <div className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-xs">
              <h3 className="text-[14.5px] font-black text-slate-900">Check Code / IMEI Validity</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  runCheck()
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  value={lookup}
                  onChange={(e) => setLookup(e.target.value)}
                  placeholder="PC-WAR-..., 15-digit IMEI, or Order ID"
                  className="min-h-[42px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-[#064E3B] to-[#0D9488] px-4 py-2.5 text-xs font-extrabold text-white"
                >
                  Verify
                </button>
              </form>

              {checkedResult && (
                checkedResult.found ? (
                  <div className={`rounded-2xl border p-3.5 ${checkedResult.isValid ? 'border-emerald-300 bg-emerald-50/50' : 'border-rose-300 bg-rose-50/50'}`}>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black text-white ${checkedResult.isValid ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                      {checkedResult.isValid ? '✓ VALID & ACTIVE' : '✕ EXPIRED'}
                    </span>
                    <p className="mt-1.5 text-[14.5px] font-black text-slate-900">{checkedResult.deviceName}</p>
                    <p className="text-[11.5px] font-bold text-[#065F46]">{checkedResult.planName}</p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-600">
                      Code: <strong>{checkedResult.code}</strong> • Valid till <strong>{checkedResult.validTill}</strong> ({checkedResult.daysLeft}d left)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setClaimForm((p) => ({ ...p, codeOrRef: checkedResult.code, deviceName: checkedResult.deviceName }))
                        switchTopMode('claim')
                      }}
                      className="mt-2.5 w-full cursor-pointer rounded-xl bg-emerald-700 py-2 text-xs font-extrabold text-white"
                    >
                      Claim With This Code →
                    </button>
                  </div>
                ) : (
                  <p className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
                    No warranty found for “{checkedResult.query}”.
                  </p>
                )
              )}
            </div>
          )}

          {topMode === 'check' && railId === 'codes' && (
            <div className="space-y-2.5">
              <h3 className="text-[14px] font-black text-slate-900">My Active Warranty Codes ({plans.length})</h3>
              {plans.length === 0 ? (
                <p className="rounded-2xl bg-white p-6 text-center text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                  No purchased codes yet. Go to <strong>Take Warranty</strong> to generate your PC-WAR code!
                </p>
              ) : plans.map((p) => (
                <div key={p.code} className="rounded-2xl border border-emerald-200 bg-white p-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button type="button" onClick={() => copyCode(p.code)} className="cursor-pointer rounded-full bg-slate-900 px-2.5 py-0.5 text-[10.5px] font-black text-amber-300">
                      {p.code} 📋
                    </button>
                    <span className="text-[10.5px] font-extrabold text-emerald-700">Till {formatDate(p.expiryDate)}</span>
                  </div>
                  <p className="mt-1 text-[13px] font-black text-slate-900">{p.deviceName}</p>
                  <p className="text-[11px] font-semibold text-slate-500">{p.planName} • IMEI: {p.imei}</p>
                </div>
              ))}
            </div>
          )}

          {/* ==== CLAIM WARRANTY (Simple Status-Based Form — NO Address/Location!) ==== */}
          {topMode === 'claim' && railId !== 'track' && (
            <form onSubmit={handleClaimSubmit} className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs">
              <div>
                <h3 className="text-[14.5px] font-black text-slate-900">Claim Your Warranty</h3>
                <p className="text-[11px] font-medium text-slate-500">
                  Submit your code & issue — track live status (Pending → Checking → Approved / Rejected / Confirmed)
                </p>
              </div>
              <input
                type="text"
                value={claimForm.codeOrRef}
                onChange={(e) => setClaimForm((p) => ({ ...p, codeOrRef: e.target.value }))}
                placeholder="Warranty Code (PC-WAR-...) or 15-digit IMEI"
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={claimForm.deviceName}
                onChange={(e) => setClaimForm((p) => ({ ...p, deviceName: e.target.value }))}
                placeholder="Device Model *"
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {CLAIM_ISSUES.map((iss) => {
                  const act = claimForm.issueIds.includes(iss.id)
                  return (
                    <button
                      key={iss.id}
                      type="button"
                      onClick={() =>
                        setClaimForm((p) => ({
                          ...p,
                          issueIds: act ? p.issueIds.filter((x) => x !== iss.id) : [...p.issueIds, iss.id],
                        }))
                      }
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        act ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {iss.label}
                    </button>
                  )
                })}
              </div>
              <textarea
                rows={2}
                value={claimForm.note}
                onChange={(e) => setClaimForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="Short problem description (optional)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={claimForm.name}
                  onChange={(e) => setClaimForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Full Name *"
                  className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
                <input
                  type="tel"
                  maxLength={10}
                  value={claimForm.mobile}
                  onChange={(e) => setClaimForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  placeholder="Mobile *"
                  className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-semibold focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <button type="submit" className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#064E3B] to-[#0D9488] py-3 text-xs font-black text-white shadow-sm active:scale-[0.98]">
                🛡️ Submit Claim for Approval
              </button>
            </form>
          )}

          {topMode === 'claim' && railId === 'track' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[14px] font-black text-slate-900">Claim Status ({claims.length})</h3>
              </div>

              {/* Status Filter Pills: All | Pending | Checking | Approved | Confirmed | Rejected */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {TRACK_FILTERS.map((tf) => {
                  const act = trackFilter === tf.id
                  return (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => setTrackFilter(tf.id)}
                      className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition ${
                        act
                          ? 'border-[#047857] bg-[#047857] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {tf.label}
                    </button>
                  )
                })}
              </div>

              {filteredClaims.length === 0 ? (
                <p className="rounded-2xl bg-white p-6 text-center text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                  No {trackFilter === 'all' ? '' : `${trackFilter} `}claims found.
                </p>
              ) : filteredClaims.map((c) => {
                const sKey = getNormalizedStatusKey(c)
                const meta = CLAIM_STATUS_META[sKey]
                const steps = ['Pending', 'Checking', 'Approved', 'Confirmed']
                return (
                  <div key={c.claimId} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-900">{c.claimId}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ring-1 ${meta.pill}`}>
                        {meta.label}
                      </span>
                    </div>
                    <div>
                      <p className="text-[13.5px] font-black text-slate-900">{c.deviceName}</p>
                      <p className="text-[11px] font-semibold text-slate-600">
                        Code: <strong>{c.codeOrRef}</strong> • {c.issues}
                      </p>
                      {c.note && <p className="mt-0.5 text-[10.5px] text-slate-500">“{c.note}”</p>}
                    </div>

                    {/* Visual Progress Bar */}
                    {sKey !== 'rejected' && (
                      <div className="grid grid-cols-4 gap-1 pt-1">
                        {steps.map((st, idx) => {
                          const done = meta.step >= idx + 1
                          return (
                            <div key={st} className="text-center">
                              <div className={`h-1.5 rounded-full ${done ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                              <p className={`mt-1 text-[9px] font-bold ${done ? 'text-emerald-700' : 'text-slate-400'}`}>
                                {st}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    <p className={`rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold ${
                      sKey === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50/70 text-[#065F46]'
                    }`}>
                      {meta.msg}
                    </p>
                  </div>
                )
              })}
            </div>
          )}

          {/* ==== TAKE WARRANTY (LEFT-RAIL FILTERED PLANS + CLEAR COVERED / NOT COVERED + INSTANT CODE) ==== */}
          {topMode === 'take' && (
            <div className="space-y-3">
              {/* Active Category Header Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#064E3B] to-[#0D9488] px-3.5 py-2.5 text-white shadow-xs">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-amber-200 uppercase">
                    {railId === 'all' ? 'Compare & Choose' : 'Filtered Folder'}
                  </p>
                  <h3 className="text-[14.5px] font-black leading-tight">
                    {TAKE_RAIL.find((r) => r.id === railId)?.labelEn || 'All Plans'} ({filteredPlans.length})
                  </h3>
                </div>
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold text-white">
                  Instant PC-WAR Code
                </span>
              </div>

              {/* Zero-Confusion Plan Cards with Clear Covered vs Not Covered Lists */}
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {filteredPlans.map((pl) => {
                  const selected = activePlan.id === pl.id
                  return (
                    <div
                      key={pl.id}
                      onClick={() => setActivePlan(pl)}
                      className={`cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                        selected
                          ? 'border-[#047857] ring-2 ring-emerald-200 shadow-md'
                          : 'border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {/* Plan Top Strip */}
                      <div className={`flex items-start justify-between gap-2 p-3.5 pb-2.5 ${selected ? 'bg-emerald-50/70' : 'bg-slate-50/50'}`}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={pl.img}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-xl bg-white p-1 object-contain shadow-2xs ring-1 ring-slate-200/70 mix-blend-multiply"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[8.5px] font-black tracking-wide text-amber-300">
                                {pl.tag}
                              </span>
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[8.5px] font-extrabold text-emerald-800">
                                {pl.durationLabel}
                              </span>
                            </div>
                            <h4 className="mt-1 truncate text-[13.5px] font-black text-slate-900">
                              {pl.name}
                            </h4>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[17px] leading-none font-black text-[#064E3B]">{formatINR(pl.price)}</p>
                          <p className="mt-1 text-[9.5px] font-bold text-slate-500">{pl.claimsLimit}</p>
                        </div>
                      </div>

                      {/* Best For Line */}
                      <p className="border-y border-slate-100 bg-amber-50/50 px-3.5 py-1.5 text-[10.5px] font-semibold text-amber-900">
                        💡 <strong>Best for:</strong> {pl.bestFor}
                      </p>

                      {/* Crystal-Clear Covered vs Not Covered */}
                      <div className="grid grid-cols-1 gap-2 p-3.5 pt-2.5 sm:grid-cols-2">
                        <div>
                          <p className="mb-1 text-[9.5px] font-black tracking-wide text-emerald-700 uppercase">
                            ✓ What Is Covered
                          </p>
                          <ul className="space-y-1">
                            {pl.covered.map((c) => (
                              <li key={c} className="flex items-start gap-1.5 text-[10.5px] leading-snug font-semibold text-slate-700">
                                <span className="mt-[1px] shrink-0 text-emerald-600">✓</span>
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="mb-1 text-[9.5px] font-black tracking-wide text-rose-600 uppercase">
                            ✕ Not Covered
                          </p>
                          <ul className="space-y-1">
                            {pl.notCovered.map((nc) => (
                              <li key={nc} className="flex items-start gap-1.5 text-[10.5px] leading-snug font-medium text-slate-500">
                                <span className="mt-[1px] shrink-0 text-rose-500">✕</span>
                                <span>{nc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className={`border-t px-3.5 py-2 text-center text-[11px] font-extrabold ${
                        selected ? 'border-emerald-200 bg-emerald-600 text-white' : 'border-slate-100 bg-slate-50 text-[#065F46]'
                      }`}>
                        {selected ? '✓ Selected — Fill IMEI Below to Activate' : 'Tap to Select This Plan'}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Instant Activation & PC-WAR Code Generator */}
              <form onSubmit={handleActivatePlan} className="space-y-2.5 rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-[13.5px] font-black text-slate-900">
                    Activate: <span className="text-emerald-700">{activePlan.name}</span>
                  </h4>
                  <span className="text-sm font-black text-[#064E3B]">{formatINR(activePlan.price)}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={takeForm.deviceName}
                    onChange={(e) => setTakeForm((p) => ({ ...p, deviceName: e.target.value }))}
                    placeholder={`${activePlan.deviceType} Model *`}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={takeForm.imei}
                    onChange={(e) => setTakeForm((p) => ({ ...p, imei: e.target.value.replace(/\D/g, '').slice(0, 15) }))}
                    placeholder={`15-digit IMEI (${takeForm.imei.length}/15) *`}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold"
                  />
                  <input
                    type="text"
                    value={takeForm.name}
                    onChange={(e) => setTakeForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Owner Name *"
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold"
                  />
                  <input
                    type="tel"
                    maxLength={10}
                    value={takeForm.mobile}
                    onChange={(e) => setTakeForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                    placeholder="Mobile Number *"
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#064E3B] to-[#0D9488] py-2.5 text-[12px] font-black text-white">
                    ✨ Get Warranty Code
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddPlanToCart?.({
                        id: `warranty-plan-${activePlan.id}-${Date.now()}`,
                        itemId: activePlan.id,
                        type: 'warranty',
                        name: `Warranty: ${activePlan.name}`,
                        color: takeForm.deviceName || activePlan.deviceType,
                        variant: takeForm.imei ? `IMEI: ${takeForm.imei}` : `${activePlan.durationLabel} Protection`,
                        deviceName: takeForm.deviceName || activePlan.deviceType,
                        imei: takeForm.imei || '',
                        days: activePlan.days,
                        planName: activePlan.name,
                        price: activePlan.price,
                        image: activePlan.img || quoteShieldImg,
                        warranty: activePlan.name,
                      })
                    }
                    className="cursor-pointer rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-[12px] font-extrabold text-[#065F46]"
                  >
                    🛒 Cart
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>

      {/* Certificate Popup */}
      {certPopup && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl">
            <div className="bg-gradient-to-r from-[#064E3B] to-[#0D9488] p-5 text-white">
              <img src={quoteShieldImg} alt="" className="mx-auto h-12 w-12 object-contain" />
              <h3 className="mt-1.5 text-lg font-black">Warranty Activated!</h3>
            </div>
            <div className="space-y-3 p-5">
              <div className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-3">
                <p className="text-[10px] font-extrabold text-amber-800 uppercase">Your Warranty Code</p>
                <p className="mt-1 text-lg font-black tracking-wider text-slate-900">{certPopup.code}</p>
                <button type="button" onClick={() => copyCode(certPopup.code)} className="mt-1.5 cursor-pointer rounded-full bg-slate-900 px-3 py-1 text-[10.5px] font-extrabold text-amber-300">
                  📋 Copy Code
                </button>
              </div>
              <p className="text-xs font-bold text-emerald-700">Valid till {formatDate(certPopup.expiryDate)}</p>
              <button
                type="button"
                onClick={() => {
                  const c = certPopup.code
                  setCertPopup(null)
                  setLookup(c)
                  switchTopMode('check')
                  runCheck(c)
                }}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white"
              >
                Check Validity →
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Claim Popup */}
      {claimPopup && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">🛡️</div>
            <h3 className="mt-2.5 text-lg font-black text-slate-900">Claim Submitted!</h3>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">ID: <strong>{claimPopup.claimId}</strong></p>
            <p className="mt-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-[#065F46]">{claimPopup.deviceName} • {claimPopup.issues}</p>
            <button type="button" onClick={() => setClaimPopup(null)} className="mt-4 w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white">
              Done
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
