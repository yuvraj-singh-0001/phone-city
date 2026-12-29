import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ALL_CATALOG_ITEMS } from '../../data/catalogData'
import {
  REPAIR_PART_ICONS,
  SERVICE_CHARGE,
  getModelAllRepairBreakdown,
  getModelPartPrice,
} from '../../data/repairCatalogData'
import {
  INDIA_STATES_DISTRICTS,
  STATE_NAMES,
  detectCurrentLocation,
} from '../../data/indiaLocations'

const PHOTO_SLOTS = [
  { id: 'front', icon: '📱', labelEn: 'Front (Screen)', labelHi: 'फ्रंट (स्क्रीन)', hint: 'Screen ON or crack' },
  { id: 'back', icon: '🔄', labelEn: 'Back Panel', labelHi: 'बैक पैनल', hint: 'Camera & back glass' },
  { id: 'side', icon: '📐', labelEn: 'Side Frame', labelHi: 'साइड फ्रेम', hint: 'Buttons & edges' },
  { id: 'damage', icon: '🔍', labelEn: 'Damage Area', labelHi: 'डैमेज हिस्सा', hint: 'Close-up of issue' },
]

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

function playSuccessSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const now = ctx.currentTime
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.28, gain: 0.16 },
      { freq: 659.25, time: 0.09, dur: 0.3, gain: 0.16 },
      { freq: 783.99, time: 0.18, dur: 0.36, gain: 0.17 },
      { freq: 1046.5, time: 0.28, dur: 0.56, gain: 0.19 },
    ]
    notes.forEach((n) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(n.freq, now + n.time)
      g.gain.setValueAtTime(0.0001, now + n.time)
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.time + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(now + n.time)
      osc.stop(now + n.time + n.dur + 0.04)
    })
    setTimeout(() => ctx.close().catch(() => {}), 1400)
  } catch {
    // ignore blocked audio
  }
}

const REPAIR_SLOTS = [
  { id: 'today-eve', label: 'Today, 4 PM – 7 PM', sub: 'Express 60-Min Fix' },
  { id: 'tom-morn', label: 'Tomorrow, 10 AM – 1 PM', sub: 'Morning Slot' },
  { id: 'tom-eve', label: 'Tomorrow, 4 PM – 7 PM', sub: 'Evening Slot' },
  { id: 'day2', label: 'In 2 Days, 11 AM – 3 PM', sub: 'Standard Slot' },
]

const CONFETTI_DOTS = [
  'top-3 left-6 bg-cyan-400',
  'top-5 right-8 bg-amber-400',
  'top-12 left-3 bg-emerald-400',
  'top-10 right-3 bg-purple-500',
  'top-2 left-1/3 bg-sky-400',
  'top-3 right-1/3 bg-teal-400',
  'top-20 left-8 bg-yellow-400',
  'top-20 right-9 bg-emerald-500',
]

function SearchableDropdown({
  label,
  valueLabel,
  valueImage,
  placeholder,
  searchPlaceholder,
  options,
  selectedId,
  onSelect,
  emptyText = 'No matches found',
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const boxRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  const filtered = useMemo(() => {
    const clean = q.trim().toLowerCase()
    if (!clean) return options
    return options.filter((o) => o.label.toLowerCase().includes(clean) || (o.sub || '').toLowerCase().includes(clean))
  }, [options, q])

  return (
    <div ref={boxRef} className="relative">
      <label className="text-[11.5px] font-extrabold tracking-wide text-slate-600 uppercase">
        {label}
      </label>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setQ('')
        }}
        className={`mt-1 flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border bg-white px-3.5 py-2 text-left transition ${
          open ? 'border-[#0891B2] ring-2 ring-cyan-100' : 'border-slate-200 hover:border-cyan-300'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {valueImage && (
            <img
              src={valueImage}
              alt=""
              className="h-7 w-7 shrink-0 rounded-lg bg-slate-50 object-contain p-0.5 mix-blend-multiply"
            />
          )}
          <span className={`truncate text-[13.5px] font-extrabold ${valueLabel ? 'text-slate-900' : 'text-slate-400'}`}>
            {valueLabel || placeholder}
          </span>
        </div>
        <svg
          viewBox="0 0 24 24"
          className={`h-4.5 w-4.5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180 text-[#0891B2]' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-2xl border border-cyan-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 bg-slate-50 p-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 focus-within:border-[#0891B2]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-[12.5px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  className="cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="py-5 text-center text-xs font-semibold text-slate-400">{emptyText}</p>
            ) : (
              filtered.map((opt) => {
                const active = opt.id === selectedId
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onSelect(opt)
                      setOpen(false)
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                      active ? 'bg-cyan-50 text-[#0E7490]' : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {opt.image && (
                        <img
                          src={opt.image}
                          alt=""
                          className="h-8 w-8 shrink-0 rounded-lg bg-slate-50 object-contain p-0.5 mix-blend-multiply"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-extrabold">{opt.label}</p>
                        {opt.sub && (
                          <p className="truncate text-[10.5px] font-semibold text-slate-500">{opt.sub}</p>
                        )}
                      </div>
                    </div>
                    {active && <span className="shrink-0 text-xs font-black text-[#0891B2]">✓</span>}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function guessBrandId(item) {
  if (!item) return 'apple'
  if (item.brandId) return item.brandId
  const text = `${item.name || ''} ${item.brandNote || ''}`.toLowerCase()
  if (text.includes('iphone') || text.includes('apple')) return 'apple'
  if (text.includes('samsung') || text.includes('s24') || text.includes('s23') || text.includes('s25')) return 'samsung'
  if (text.includes('oneplus')) return 'oneplus'
  if (text.includes('vivo')) return 'vivo'
  if (text.includes('oppo')) return 'oppo'
  if (text.includes('poco')) return 'poco'
  if (text.includes('moto')) return 'motorola'
  if (text.includes('realme')) return 'realme'
  if (text.includes('nothing')) return 'nothing'
  if (text.includes('xiaomi') || text.includes('redmi')) return 'xiaomi'
  if (text.includes('iqoo')) return 'iqoo'
  if (text.includes('pixel') || text.includes('google')) return 'google'
  return 'apple'
}

export function RepairBookingPage({
  initialItem,
  lang = 'en',
  location = 'Delhi NCR',
  detectedLocation,
  cartCount = 0,
  onClose,
  onAddToCart,
  onOpenCart,
  onConfirmOrder,
  onTriggerToast,
}) {
  const phoneModels = useMemo(
    () => ALL_CATALOG_ITEMS.filter((i) => i.category === 'phones'),
    [],
  )

  const brandOptions = useMemo(() => {
    const map = new Map()
    phoneModels.forEach((m) => {
      const id = m.brandId || guessBrandId(m)
      if (!map.has(id)) {
        map.set(id, {
          id,
          label: m.brandName || id.charAt(0).toUpperCase() + id.slice(1),
          image: m.image,
          count: 0,
        })
      }
      map.get(id).count += 1
    })
    return Array.from(map.values()).map((b) => ({
      ...b,
      sub: `${b.count} models available`,
    }))
  }, [phoneModels])

  const defaultBrandId = useMemo(() => guessBrandId(initialItem), [initialItem])
  const [selectedBrandId, setSelectedBrandId] = useState(defaultBrandId)

  const modelsForBrand = useMemo(
    () => phoneModels.filter((m) => (m.brandId || guessBrandId(m)) === selectedBrandId),
    [phoneModels, selectedBrandId],
  )

  const [selectedModelId, setSelectedModelId] = useState(() => {
    const direct = phoneModels.find((m) => m.id === initialItem?.id)
    if (direct) return direct.id
    const first = phoneModels.find((m) => (m.brandId || guessBrandId(m)) === defaultBrandId)
    return first?.id || phoneModels[0]?.id || ''
  })

  const selectedModel = useMemo(
    () =>
      phoneModels.find((m) => m.id === selectedModelId) ||
      modelsForBrand[0] ||
      phoneModels[0],
    [phoneModels, selectedModelId, modelsForBrand],
  )

  const initialPartId = useMemo(() => {
    const cat = initialItem?.category || initialItem?.repairPartType
    const allowed = ['screen', 'battery', 'charging', 'cable', 'speaker', 'mic', 'camera', 'back-glass', 'buttons', 'water-os']
    if (allowed.includes(cat)) return cat
    return ''
  }, [initialItem])

  const [selectedPartIds, setSelectedPartIds] = useState(() => (initialPartId ? [initialPartId] : []))
  const [step, setStep] = useState(1) // 1 | 2
  const [stepAnim, setStepAnim] = useState(true)
  const [photos, setPhotos] = useState({ front: '', back: '', side: '', damage: '' })
  const [flyingItem, setFlyingItem] = useState(null)
  const [cartBump, setCartBump] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const [missingKeys, setMissingKeys] = useState([])
  const [formError, setFormError] = useState('')
  const [detecting, setDetecting] = useState(false)
  const [showGateway, setShowGateway] = useState(false)
  const [payingNow, setPayingNow] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [cardOtp, setCardOtp] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [popReady, setPopReady] = useState(false)
  const [redirectSec, setRedirectSec] = useState(2)
  const redirectedRef = useRef(false)
  const bodyRef = useRef(null)
  const galleryRef = useRef(null)
  const cartBtnRef = useRef(null)
  const flyTimersRef = useRef([])

  useEffect(() => {
    return () => {
      flyTimersRef.current.forEach(clearTimeout)
    }
  }, [])

  const uploadedPhotoList = useMemo(
    () => PHOTO_SLOTS.map((s) => photos[s.id]).filter(Boolean),
    [photos],
  )
  const uploadedPhotosCount = uploadedPhotoList.length

  const handlePhotoUpload = (slotId, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotos((prev) => ({ ...prev, [slotId]: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = (slotId) => {
    setPhotos((prev) => ({ ...prev, [slotId]: '' }))
  }

  const [form, setForm] = useState(() => {
    let saved = {}
    try {
      saved = JSON.parse(localStorage.getItem('phonecity_account') || '{}') || {}
    } catch {
      saved = {}
    }
    return {
      name: saved.name || '',
      email: saved.email || '',
      mobile: saved.mobile || '',
      state: saved.state || detectedLocation?.state || '',
      district: saved.district || detectedLocation?.district || '',
      area: saved.area || detectedLocation?.area || '',
      pincode: saved.pincode || detectedLocation?.pincode || '',
      slot: REPAIR_SLOTS[0].label,
      paymentMode: 'doorstep', // 'doorstep' | 'upi' | 'card'
      upiApp: saved.upiApp || 'gpay',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }
  })

  const [checks, setChecks] = useState({
    simRemoved: false,
    dataBackedUp: false,
    termsAgreed: false,
  })

  // Auto-detect real location silently if empty
  useEffect(() => {
    if (form.state && form.district) return
    let active = true
    setDetecting(true)
    detectCurrentLocation()
      .then((loc) => {
        if (!active || !loc) return
        setForm((p) => ({
          ...p,
          state: p.state || loc.state || '',
          district: p.district || loc.district || '',
          area: p.area || loc.area || '',
          pincode: p.pincode || loc.pincode || '',
        }))
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDetecting(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Auto-redirect to My Orders 2 seconds after confirmation popup
  const onConfirmRef = useRef(onConfirmOrder)
  useEffect(() => {
    onConfirmRef.current = onConfirmOrder
  }, [onConfirmOrder])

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
      onConfirmRef.current?.(rec)
    }, 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(tGo)
    }
  }, [confirmedOrder])

  const repairOptions = useMemo(() => {
    if (!selectedModel) return []
    const base = getModelAllRepairBreakdown(selectedModel)
    const water = {
      id: 'water-os',
      labelEn: 'Water & OS Fix',
      labelHi: 'वाटर / OS',
      icon: REPAIR_PART_ICONS['water-os'],
      ...getModelPartPrice(selectedModel, 'water-os'),
    }
    return [...base, water]
  }, [selectedModel])

  const selectedRepairs = useMemo(
    () => repairOptions.filter((r) => selectedPartIds.includes(r.id)),
    [repairOptions, selectedPartIds],
  )

  const partsTotal = useMemo(
    () => selectedRepairs.reduce((sum, r) => sum + r.partPrice, 0),
    [selectedRepairs],
  )
  const grandTotal = selectedRepairs.length > 0 ? partsTotal + SERVICE_CHARGE : 0

  const togglePart = (id) => {
    setSelectedPartIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
    setMissingKeys((prev) => prev.filter((k) => k !== 'repairs'))
    setFormError('')
  }

  const switchStep = (next) => {
    setStepAnim(false)
    setStep(next)
    setFormError('')
    setMissingKeys([])
    requestAnimationFrame(() => {
      bodyRef.current?.scrollTo({ top: 0, behavior: 'instant' })
      requestAnimationFrame(() => setStepAnim(true))
    })
  }

  const handleGoStep2 = () => {
    if (selectedRepairs.length === 0) {
      setMissingKeys(['repairs'])
      setFormError('Please select at least 1 repair issue to continue.')
      const el = document.querySelector('[data-r-key="repairs"]')
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    switchStep(2)
  }

  const handleAddRepairToCart = () => {
    if (selectedRepairs.length === 0) {
      setMissingKeys(['repairs'])
      setFormError('Select at least 1 repair issue before adding to Cart.')
      document.querySelector('[data-r-key="repairs"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const repairNames = selectedRepairs.map((r) => (lang === 'hi' ? r.labelHi : r.labelEn)).join(', ')
    const entry = {
      id: `repair-${selectedModel.id}-${selectedPartIds.slice().sort().join('-')}`,
      itemId: selectedModel.id,
      type: 'repair',
      name: `${selectedModel.name} Repair`,
      color: 'Doorstep Fix',
      variant: repairNames,
      repairs: selectedRepairs.map((r) => ({ id: r.id, label: r.labelEn, partPrice: r.partPrice })),
      partTotal: partsTotal,
      serviceCharge: SERVICE_CHARGE,
      photosCount: uploadedPhotosCount,
      price: grandTotal,
      image: selectedModel.image,
      warranty: '6-Mo Repair Warranty',
    }

    const galRect = galleryRef.current?.getBoundingClientRect()
    const cartRect = cartBtnRef.current?.getBoundingClientRect()

    // Silky fly-to-cart thumbnail animation straight into the top-right Cart icon
    if (galRect && cartRect) {
      const startSize = Math.min(108, Math.max(76, galRect.height * 0.45))
      const startX = galRect.left + galRect.width / 2 - startSize / 2
      const startY =
        Math.max(72, Math.min(window.innerHeight - 160, galRect.top + galRect.height / 2)) -
        startSize / 2
      const endX = cartRect.left + cartRect.width / 2 - startSize / 2
      const endY = cartRect.top + cartRect.height / 2 - startSize / 2
      const flyId = Date.now()
      const currentSrc = uploadedPhotoList[0] || selectedModel.image

      setFlyingItem({
        id: flyId,
        src: currentSrc,
        size: startSize,
        startX,
        startY,
        endX,
        endY,
        go: false,
      })

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlyingItem((cur) => (cur && cur.id === flyId ? { ...cur, go: true } : cur))
        })
      })

      const tAdd = setTimeout(() => {
        onAddToCart?.(entry)
        setCartBump(true)
        setJustAdded(true)
      }, 540)
      const tEndFly = setTimeout(() => {
        setFlyingItem((cur) => (cur && cur.id === flyId ? null : cur))
      }, 680)
      const tBumpOff = setTimeout(() => setCartBump(false), 960)
      const tResetLabel = setTimeout(() => setJustAdded(false), 1800)
      flyTimersRef.current = [tAdd, tEndFly, tBumpOff, tResetLabel]
    } else {
      onAddToCart?.(entry)
      setJustAdded(true)
      const tReset = setTimeout(() => setJustAdded(false), 1600)
      flyTimersRef.current = [tReset]
    }
  }

  const handleAutoDetect = async () => {
    setDetecting(true)
    try {
      const loc = await detectCurrentLocation()
      if (!loc) return
      setForm((p) => ({
        ...p,
        state: loc.state || p.state,
        district: loc.district || p.district,
        area: loc.area || p.area,
        pincode: loc.pincode || p.pincode,
      }))
      setMissingKeys((prev) => prev.filter((k) => !['state', 'district', 'area', 'pincode'].includes(k)))
      onTriggerToast?.(`Location set: ${loc.displayCity || loc.district || loc.state}`)
    } catch {
      onTriggerToast?.('Could not auto-detect — pick manually.')
    } finally {
      setDetecting(false)
    }
  }

  const hasErr = (k) => missingKeys.includes(k)
  const clearKey = (...keys) => {
    setMissingKeys((prev) => prev.filter((k) => !keys.includes(k)))
    if (formError) setFormError('')
  }

  const inputCls = (k) =>
    `mt-1 min-h-[44px] w-full rounded-xl border px-3 py-2 text-[13px] font-semibold text-slate-900 transition focus:bg-white focus:outline-none disabled:opacity-50 ${
      hasErr(k)
        ? 'border-rose-500 bg-rose-50/75 ring-2 ring-rose-200'
        : 'border-slate-200 bg-slate-50 focus:border-[#0891B2]'
    }`

  const finalizeOrder = () => {
    const refId = `PC-R${Math.floor(1000 + Math.random() * 9000)}`
    const repairSummary = selectedRepairs.map((r) => r.labelEn).join(', ')
    const record = {
      refId,
      orderType: 'repair',
      itemName: `${selectedModel.name} Repair`,
      variantLabel: repairSummary,
      repairs: selectedRepairs.map((r) => ({ id: r.id, label: r.labelEn, partPrice: r.partPrice })),
      serviceCharge: SERVICE_CHARGE,
      photosCount: uploadedPhotosCount,
      image: selectedModel.image,
      finalPrice: grandTotal,
      payoutMethod: form.paymentMode === 'doorstep' ? 'cod' : form.paymentMode,
      pickupBadge: form.paymentMode === 'doorstep' ? 'Pay After Repair' : 'Paid & Booked',
      pickupDateText: form.slot,
      simRemoved: checks.simRemoved,
      dataBackedUp: checks.dataBackedUp,
      customer: {
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile,
        state: form.state,
        district: form.district,
        area: form.area.trim(),
        pincode: form.pincode,
      },
      createdAt: new Date().toISOString(),
    }

    // Save customer info back to phonecity_account for convenience
    try {
      const prev = JSON.parse(localStorage.getItem('phonecity_account') || '{}') || {}
      localStorage.setItem(
        'phonecity_account',
        JSON.stringify({
          ...prev,
          name: form.name.trim(),
          email: form.email.trim() || prev.email || '',
          mobile: form.mobile,
          state: form.state,
          district: form.district,
          area: form.area.trim(),
          pincode: form.pincode,
        }),
      )
    } catch {
      // ignore storage error
    }

    setProcessing(false)
    setPayingNow(false)
    setShowGateway(false)
    setConfirmedOrder(record)
    setPopReady(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setPopReady(true)))
    playSuccessSound()
  }

  const handleConfirmSubmit = () => {
    const missing = []
    if (!form.name.trim()) missing.push('name')
    if (form.mobile.length !== 10) missing.push('mobile')
    if (form.email.trim() && !form.email.includes('@')) missing.push('email')
    if (!form.state) missing.push('state')
    if (!form.district) missing.push('district')
    if (!form.area.trim()) missing.push('area')
    if (form.pincode.length !== 6) missing.push('pincode')
    if (form.paymentMode === 'card') {
      if (form.cardNumber.replace(/\s/g, '').length < 12) missing.push('cardNumber')
      if (!form.cardExpiry.includes('/')) missing.push('cardExpiry')
      if (form.cardCvv.length < 3) missing.push('cardCvv')
    }
    if (!checks.simRemoved) missing.push('simRemoved')
    if (!checks.dataBackedUp) missing.push('dataBackedUp')
    if (!checks.termsAgreed) missing.push('termsAgreed')

    if (missing.length > 0) {
      setMissingKeys(missing)
      setFormError(
        missing.includes('simRemoved') || missing.includes('dataBackedUp') || missing.includes('termsAgreed')
          ? 'Please tick all highlighted safety & terms checkboxes to confirm your booking.'
          : 'Please complete the highlighted red field(s).',
      )
      requestAnimationFrame(() => {
        const el = document.querySelector(`[data-r-key="${missing[0]}"]`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }

    setFormError('')
    setMissingKeys([])

    if (form.paymentMode === 'doorstep') {
      setProcessing(true)
      setTimeout(() => finalizeOrder(), 650)
      return
    }

    setCardOtp('')
    setShowGateway(true)
  }

  const districtOptions = form.state ? INDIA_STATES_DISTRICTS[form.state] || [] : []
  const hasCustomDistrict = form.district && !districtOptions.includes(form.district)
  const selectedBrandObj = brandOptions.find((b) => b.id === selectedBrandId)

  return createPortal(
    <div className="fixed inset-0 z-[75] flex h-[100dvh] w-full flex-col bg-slate-100">
      {/* Top Cyan Repair Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0C2D57] via-[#0E5A78] to-[#0D9488] px-3 py-3 text-white shadow-md sm:px-5 lg:py-2.5">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 lg:max-w-[1380px] lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => (step === 2 ? switchStep(1) : onClose?.())}
              aria-label="Back"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-[16.5px] font-black tracking-tight">
                {step === 1
                  ? lang === 'hi' ? 'रिपेयर बुक करें' : 'Book Doorstep Repair'
                  : lang === 'hi' ? 'डिटेल्स और पेमेंट' : 'Details & Payment'}
              </h2>
              <p className="truncate text-[11px] font-semibold text-cyan-100">
                Step {step} of 2 • Genuine Parts + ₹{SERVICE_CHARGE} Visit Fee
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              ref={cartBtnRef}
              type="button"
              onClick={() => onOpenCart?.()}
              aria-label="Open Cart"
              className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95 ${
                cartBump ? 'scale-125 bg-white text-[#0C2D57] shadow-lg' : ''
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="19" r="1.4" fill="currentColor" />
                <circle cx="17" cy="19" r="1.4" fill="currentColor" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9.5px] font-black text-white ring-2 ring-[#0E5A78]">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white hover:bg-white/25"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 2-Step Animated Progress Bar */}
        <div className="mx-auto mt-2.5 grid w-full max-w-3xl grid-cols-2 gap-2 lg:mt-2 lg:max-w-[1380px] lg:px-6">
          <div className="space-y-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
              <div className="h-full w-full rounded-full bg-amber-300 transition-all duration-300" />
            </div>
            <p className="text-[10px] font-bold text-amber-200">1. Brand, Model & Issues</p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
              <div
                className={`h-full rounded-full bg-amber-300 transition-all duration-500 ${
                  step === 2 ? 'w-full' : 'w-0'
                }`}
              />
            </div>
            <p className={`text-[10px] font-bold ${step === 2 ? 'text-amber-200' : 'text-white/70'}`}>
              2. Safety, Address & Pay
            </p>
          </div>
        </div>
      </header>

      {/* Scrollable Body with Smooth Slide Transition */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto px-3 py-4 pb-28 sm:px-5 lg:px-8 lg:py-4 lg:pb-8">
        <div
          className={`mx-auto w-full max-w-3xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:max-w-[1380px] ${
            stepAnim ? 'translate-x-0 opacity-100' : step === 2 ? 'translate-x-6 opacity-0' : '-translate-x-6 opacity-0'
          }`}
        >
          {step === 1 ? (
            <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5 lg:space-y-0">
              {/* Left Column on Desktop: Brand/Model + Compact Multi-Select Problems + Compact Photos */}
              <div className="space-y-4 lg:space-y-3">
              {/* Brand & Model Searchable Dropdowns Card */}
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14.5px] font-extrabold text-slate-900">
                    📱 Select Your Phone Brand & Model
                  </h3>
                  <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-extrabold text-[#0E7490]">
                    Live Search
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SearchableDropdown
                    label="Company / Brand"
                    valueLabel={selectedBrandObj?.label}
                    valueImage={selectedBrandObj?.image}
                    placeholder="Choose Brand"
                    searchPlaceholder="Search Apple, Samsung, vivo..."
                    options={brandOptions}
                    selectedId={selectedBrandId}
                    onSelect={(opt) => {
                      setSelectedBrandId(opt.id)
                      const first = phoneModels.find((m) => (m.brandId || guessBrandId(m)) === opt.id)
                      if (first) setSelectedModelId(first.id)
                    }}
                  />

                  <SearchableDropdown
                    label="Phone Model"
                    valueLabel={selectedModel?.name}
                    valueImage={selectedModel?.image}
                    placeholder="Choose Model"
                    searchPlaceholder="Search iPhone 15, S24, X90..."
                    options={modelsForBrand.map((m) => ({
                      id: m.id,
                      label: m.name,
                      sub: m.popular || m.storage,
                      image: m.image,
                    }))}
                    selectedId={selectedModel?.id}
                    onSelect={(opt) => setSelectedModelId(opt.id)}
                  />
                </div>
              </section>

              {/* Multi-Select Repair Issues Grid */}
              <section
                data-r-key="repairs"
                className={`space-y-3 rounded-2xl border bg-white p-4 shadow-xs transition lg:space-y-2.5 lg:p-3.5 ${
                  hasErr('repairs') ? 'border-rose-500 ring-2 ring-rose-200' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14.5px] font-extrabold text-slate-900">
                      🔧 Select Problem(s) to Fix
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Multiple issues pick kar sakte hain — ₹{SERVICE_CHARGE} visit fee sirf ek baar lagegi!
                    </p>
                  </div>
                  {selectedRepairs.length > 0 && (
                    <span className="rounded-full bg-cyan-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      {selectedRepairs.length} Selected
                    </span>
                  )}
                </div>

                {formError && hasErr('repairs') && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-bold text-rose-700 ring-1 ring-rose-200">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-2 xl:grid-cols-5">
                  {repairOptions.map((rep) => {
                    const checked = selectedPartIds.includes(rep.id)
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => togglePart(rep.id)}
                        className={`relative flex min-h-[108px] cursor-pointer flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition active:scale-[0.97] lg:min-h-[84px] lg:rounded-xl lg:p-2 ${
                          checked
                            ? 'border-[#0891B2] bg-cyan-50/80 ring-2 ring-cyan-200'
                            : 'border-slate-200 bg-slate-50/40 hover:border-cyan-300 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black transition lg:top-1.5 lg:right-1.5 lg:h-4 lg:w-4 lg:text-[9px] ${
                            checked
                              ? 'bg-[#0891B2] text-white scale-100'
                              : 'border border-slate-300 bg-white text-transparent scale-90'
                          }`}
                        >
                          ✓
                        </span>

                        <img
                          src={rep.icon}
                          alt={rep.labelEn}
                          className="h-11 w-11 object-contain mix-blend-multiply lg:h-8 lg:w-8"
                        />
                        <p className="mt-1 line-clamp-1 text-[12px] font-extrabold text-slate-900 lg:mt-0.5 lg:text-[11.5px]">
                          {lang === 'hi' ? rep.labelHi : rep.labelEn}
                        </p>
                        <p className="text-[12.5px] font-black text-[#0E7490] tabular-nums lg:text-[12px]">
                          {formatINR(rep.partPrice)}
                        </p>
                      </button>
                    )
                  })}
                </div>

                {/* Transparent Price Strip (Mobile/Tablet Only — Desktop shows full summary on right!) */}
                {selectedRepairs.length > 0 && (
                  <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-3 text-[12.5px] lg:hidden">
                    <div className="flex justify-between text-slate-700">
                      <span>Parts Total ({selectedRepairs.length} item{selectedRepairs.length === 1 ? '' : 's'})</span>
                      <span className="font-extrabold">{formatINR(partsTotal)}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-slate-700">
                      <span>Doorstep Visit & Fitting Fee (Once)</span>
                      <span className="font-extrabold">+ {formatINR(SERVICE_CHARGE)}</span>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-cyan-200 pt-2 text-[14.5px] font-black text-slate-900">
                      <span>Estimated Total</span>
                      <span className="text-[#0E7490]">{formatINR(grandTotal)}</span>
                    </div>
                  </div>
                )}
              </section>

              {/* Customer 4-Side Phone Photo Upload Card (Last in Step 1) */}
              <section ref={galleryRef} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:space-y-2 lg:p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14.5px] font-extrabold text-slate-900">
                      📷 {lang === 'hi' ? 'अपने फ़ोन की 4 साइड फ़ोटो अपलोड करें' : 'Upload Your Phone Photos (4 Sides)'}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {lang === 'hi'
                        ? 'टेक्नीशियन को पहले से डैमेज समझने में मदद मिलती है (कैमरा या गैलरी से)'
                        : 'Upload Front, Back, Side & Damage close-up so our technician arrives prepared'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                      uploadedPhotosCount === 4
                        ? 'bg-emerald-100 text-emerald-700'
                        : uploadedPhotosCount > 0
                          ? 'bg-cyan-100 text-[#0E7490]'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {uploadedPhotosCount} / 4 Added
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PHOTO_SLOTS.map((slot) => {
                    const preview = photos[slot.id]
                    return (
                      <div key={slot.id} className="relative">
                        {preview ? (
                          <div className="group relative flex h-32 flex-col overflow-hidden rounded-2xl border-2 border-[#0891B2] bg-slate-900/5 shadow-2xs lg:h-20 lg:rounded-xl">
                            <img
                              src={preview}
                              alt={slot.labelEn}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`Remove ${slot.labelEn}`}
                              onClick={() => removePhoto(slot.id)}
                              className="absolute top-1.5 right-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-[11px] font-black text-white shadow-md hover:bg-rose-700 active:scale-90"
                            >
                              ✕
                            </button>
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent px-2 py-1.5 text-center">
                              <p className="truncate text-[10px] font-extrabold text-white">
                                ✓ {lang === 'hi' ? slot.labelHi : slot.labelEn}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-cyan-200 bg-cyan-50/35 px-2 text-center transition hover:border-[#0891B2] hover:bg-cyan-50 active:scale-[0.98] lg:h-20 lg:gap-0.5 lg:rounded-xl">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                handlePhotoUpload(slot.id, e.target.files?.[0])
                                e.target.value = ''
                              }}
                            />
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-2xs ring-1 ring-cyan-100">
                              {slot.icon}
                            </span>
                            <span className="text-[11.5px] font-extrabold text-slate-900 leading-tight">
                              {lang === 'hi' ? slot.labelHi : slot.labelEn}
                            </span>
                            <span className="text-[9.5px] font-semibold text-slate-500">
                              {slot.hint}
                            </span>
                            <span className="mt-0.5 rounded-full bg-[#0891B2]/10 px-2 py-0.5 text-[9.5px] font-extrabold text-[#0E7490]">
                              + Upload Photo
                            </span>
                          </label>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
              </div>

              {/* Right Sticky Repair Summary Card (Desktop Only — All Actions Right Here!) */}
              <aside className="hidden lg:sticky lg:top-0 lg:block">
                <div className="space-y-3.5 rounded-2xl border border-cyan-200/80 bg-white p-4 shadow-[0_6px_24px_rgba(14,116,144,0.08)]">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                    <img
                      src={selectedModel?.image}
                      alt={selectedModel?.name}
                      className="h-14 w-14 shrink-0 rounded-xl bg-cyan-50/70 object-contain p-1 mix-blend-multiply ring-1 ring-cyan-100"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold tracking-wide text-[#0E7490] uppercase">
                        {selectedBrandObj?.label || 'Selected Phone'}
                      </p>
                      <p className="truncate text-[15px] font-black text-slate-900">
                        {selectedModel?.name}
                      </p>
                    </div>
                  </div>

                  {selectedRepairs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-[12px] font-semibold text-slate-500">
                      Select one or more problems on the left to see instant quote.
                    </p>
                  ) : (
                    <div className="space-y-1.5 text-[12.5px]">
                      {selectedRepairs.map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-2 text-slate-700">
                          <span className="truncate font-semibold">{lang === 'hi' ? r.labelHi : r.labelEn}</span>
                          <span className="shrink-0 font-bold text-slate-900 tabular-nums">{formatINR(r.partPrice)}</span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Visit & Fitting Fee (Once)</span>
                        <span className="font-bold text-slate-900 tabular-nums">+ {formatINR(SERVICE_CHARGE)}</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-cyan-100 pt-2.5 text-[16px] font-black text-slate-900">
                        <span>Total</span>
                        <span className="text-[#0E7490] tabular-nums">{formatINR(grandTotal)}</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={handleGoStep2}
                      className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#0C2D57] via-[#0E7490] to-[#0D9488] py-3 text-[13.5px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
                    >
                      Next: Details & Pay →
                    </button>
                    <button
                      type="button"
                      onClick={handleAddRepairToCart}
                      className={`w-full cursor-pointer rounded-xl border py-2.5 text-[13px] font-extrabold transition active:scale-[0.98] ${
                        justAdded
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-[#0891B2] bg-cyan-50 text-[#0E7490] hover:bg-cyan-100'
                      }`}
                    >
                      {justAdded ? '✓ Added to Cart!' : '🛒 Add to Cart'}
                    </button>
                  </div>

                  <p className="text-center text-[11px] font-semibold text-slate-500">
                    ✓ Genuine parts • ✓ Pay after repair option
                  </p>
                </div>
              </aside>
            </div>
          ) : (
            <div className="space-y-3.5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-4 lg:space-y-0">
              {/* Compact Repair Summary Card */}
              <section className="rounded-2xl border border-cyan-200 bg-white p-3.5 shadow-xs lg:col-start-1 lg:p-3">
                <div className="flex items-center gap-3">
                  <img
                    src={uploadedPhotoList[0] || selectedModel?.image}
                    alt={selectedModel?.name}
                    className="h-14 w-14 shrink-0 rounded-xl bg-cyan-50 object-cover p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-extrabold text-slate-900">
                      {selectedModel?.name} Repair
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {selectedRepairs.map((r) => (lang === 'hi' ? r.labelHi : r.labelEn)).join(' • ')}
                    </p>
                    {uploadedPhotosCount > 0 && (
                      <p className="mt-0.5 text-[10.5px] font-extrabold text-emerald-700">
                        📷 {uploadedPhotosCount}/4 phone photo{uploadedPhotosCount === 1 ? '' : 's'} attached
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[16px] font-black text-[#0E7490]">{formatINR(grandTotal)}</p>
                    <button
                      type="button"
                      onClick={() => switchStep(1)}
                      className="cursor-pointer text-[10.5px] font-extrabold text-[#0891B2] hover:underline"
                    >
                      Edit Issues
                    </button>
                  </div>
                </div>
              </section>

              {formError && (
                <div className="rounded-2xl bg-rose-50 px-4 py-2.5 text-[12px] font-bold text-rose-700 ring-1 ring-rose-200 lg:col-start-1">
                  {formError}
                </div>
              )}

              {/* Customer Details — All 3 Fields in ONE Clean Desktop Row! */}
              <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-start-1 lg:space-y-2 lg:p-3.5">
                <h3 className="text-[14px] font-extrabold text-slate-900">👤 Customer Details</h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-2.5">
                  <div data-r-key="name">
                    <div className="flex justify-between">
                      <label className="text-[11.5px] font-bold text-slate-700">Full Name *</label>
                      {hasErr('name') && <span className="text-[10.5px] font-extrabold text-rose-600">Required</span>}
                    </div>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, name: e.target.value }))
                        clearKey('name')
                      }}
                      placeholder="Your full name"
                      className={inputCls('name')}
                    />
                  </div>
                  <div data-r-key="mobile">
                    <div className="flex justify-between">
                      <label className="text-[11.5px] font-bold text-slate-700">Mobile Number *</label>
                      {hasErr('mobile') && <span className="text-[10.5px] font-extrabold text-rose-600">10 digits</span>}
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.mobile}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                        clearKey('mobile')
                      }}
                      placeholder="10-digit mobile"
                      className={inputCls('mobile')}
                    />
                  </div>
                  <div data-r-key="email" className="sm:col-span-2 lg:col-span-1">
                    <label className="text-[11.5px] font-bold text-slate-700">Email / Gmail (Optional)</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, email: e.target.value }))
                        clearKey('email')
                      }}
                      placeholder="For GST bill & warranty"
                      className={inputCls('email')}
                    />
                  </div>
                </div>
              </section>

              {/* Doorstep Address & Slot — Compact 4-Field Row on Desktop! */}
              <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-start-1 lg:space-y-2 lg:p-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-extrabold text-slate-900">📍 Doorstep Repair Address</h3>
                  <button
                    type="button"
                    onClick={handleAutoDetect}
                    disabled={detecting}
                    className="cursor-pointer rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[10.5px] font-extrabold text-[#0E7490] hover:bg-cyan-100 disabled:opacity-60"
                  >
                    {detecting ? 'Fetching...' : 'Auto Detect'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_0.75fr] lg:gap-2.5">
                  <div data-r-key="state">
                    <label className="text-[11.5px] font-bold text-slate-700">State *</label>
                    <select
                      value={form.state}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, state: e.target.value, district: '' }))
                        clearKey('state', 'district')
                      }}
                      className={inputCls('state')}
                    >
                      <option value="">Select State</option>
                      {STATE_NAMES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div data-r-key="district">
                    <label className="text-[11.5px] font-bold text-slate-700">District *</label>
                    <select
                      value={form.district}
                      disabled={!form.state}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, district: e.target.value }))
                        clearKey('district')
                      }}
                      className={inputCls('district')}
                    >
                      <option value="">Select District</option>
                      {hasCustomDistrict && <option value={form.district}>{form.district}</option>}
                      {districtOptions.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div data-r-key="area">
                    <label className="text-[11.5px] font-bold text-slate-700">Area / Block / Village *</label>
                    <input
                      type="text"
                      value={form.area}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, area: e.target.value }))
                        clearKey('area')
                      }}
                      placeholder={`House no., Street, ${location}`}
                      className={inputCls('area')}
                    />
                  </div>
                  <div data-r-key="pincode">
                    <label className="text-[11.5px] font-bold text-slate-700">Pincode *</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                        clearKey('pincode')
                      }}
                      placeholder="110001"
                      className={inputCls('pincode')}
                    />
                  </div>
                </div>

                <div className="pt-0.5">
                  <label className="text-[11.5px] font-bold text-slate-700">Preferred Time Slot</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 lg:grid-cols-4">
                    {REPAIR_SLOTS.map((slot) => {
                      const active = form.slot === slot.label
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, slot: slot.label }))}
                          className={`cursor-pointer rounded-xl border p-2 text-left transition active:scale-[0.98] ${
                            active
                              ? 'border-[#0891B2] bg-cyan-50 ring-1 ring-cyan-200'
                              : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                          }`}
                        >
                          <p className="text-[11.5px] font-extrabold text-slate-900">{slot.label}</p>
                          <p className="text-[10px] font-semibold text-[#0E7490]">{slot.sub}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              {/* Mandatory Safety Checkboxes (SIM / Memory Card Removal!) — Single Row on Desktop! */}
              <section className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/45 p-4 shadow-xs lg:col-start-1 lg:p-3.5">
                <h3 className="text-[13.5px] font-extrabold text-slate-900">
                  ✅ Safety & Pre-Repair Checklist
                </h3>
                <div className="space-y-2 lg:grid lg:grid-cols-3 lg:gap-2 lg:space-y-0">
                {[
                  {
                    key: 'simRemoved',
                    text: 'I have removed my SIM card & Memory card (or will remove before technician arrives).',
                  },
                  {
                    key: 'dataBackedUp',
                    text: 'I have backed up my important photos, contacts & WhatsApp data.',
                  },
                  {
                    key: 'termsAgreed',
                    text: `I agree to Phone City Repair terms, 6-month part warranty & flat ₹${SERVICE_CHARGE} visit charge.`,
                  },
                ].map((c) => {
                  const err = hasErr(c.key)
                  const checked = checks[c.key]
                  return (
                    <label
                      key={c.key}
                      data-r-key={c.key}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition ${
                        err
                          ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-200'
                          : checked
                            ? 'border-emerald-300 bg-emerald-50/80'
                            : 'border-slate-200 bg-white hover:border-cyan-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setChecks((p) => ({ ...p, [c.key]: e.target.checked }))
                          clearKey(c.key)
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#0891B2]"
                      />
                      <span className="text-[12px] font-semibold leading-snug text-slate-800 lg:text-[11px]">
                        {c.text}
                      </span>
                    </label>
                  )
                })}
                </div>
              </section>

              {/* Payment Mode — Sticky Right Column on Desktop (Zero Scrolling!) */}
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:sticky lg:top-0 lg:col-start-2 lg:row-start-1 lg:row-span-5 lg:border-cyan-200/80 lg:p-4 lg:shadow-[0_6px_24px_rgba(14,116,144,0.08)]">
                <h3 className="text-[14px] font-extrabold text-slate-900">💳 Payment Mode</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'doorstep', label: '💵 After Fix', sub: 'Cash / UPI' },
                    { id: 'upi', label: '⚡ UPI Now', sub: 'GPay/PhonePe' },
                    { id: 'card', label: '💳 Card', sub: 'Debit/Credit' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, paymentMode: pm.id }))}
                      className={`flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition active:scale-95 ${
                        form.paymentMode === pm.id
                          ? 'border-[#0891B2] bg-cyan-50 ring-1 ring-cyan-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[12px] font-extrabold text-slate-900">{pm.label}</span>
                      <span className="text-[10px] font-semibold text-slate-500">{pm.sub}</span>
                    </button>
                  ))}
                </div>

                {form.paymentMode === 'upi' && (
                  <div className="grid grid-cols-4 gap-2 rounded-xl bg-emerald-50/70 p-2.5">
                    {[
                      { id: 'gpay', label: 'GPay' },
                      { id: 'phonepe', label: 'PhonePe' },
                      { id: 'paytm', label: 'Paytm' },
                      { id: 'bhim', label: 'BHIM' },
                    ].map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, upiApp: app.id }))}
                        className={`min-h-[38px] cursor-pointer rounded-lg border text-[11.5px] font-extrabold transition ${
                          form.upiApp === app.id
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-emerald-200 bg-white text-emerald-800'
                        }`}
                      >
                        {app.label}
                      </button>
                    ))}
                  </div>
                )}

                {form.paymentMode === 'card' && (
                  <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                    <div data-r-key="cardNumber">
                      <label className="text-[11px] font-bold text-slate-700">Card Number *</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        value={form.cardNumber}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
                          setForm((p) => ({ ...p, cardNumber: raw.replace(/(.{4})/g, '$1 ').trim() }))
                          clearKey('cardNumber')
                        }}
                        placeholder="1234 5678 9012 3456"
                        className={inputCls('cardNumber')}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div data-r-key="cardExpiry">
                        <label className="text-[11px] font-bold text-slate-700">Expiry *</label>
                        <input
                          type="text"
                          maxLength={5}
                          value={form.cardExpiry}
                          onChange={(e) => {
                            const v = e.target.value.replace(/\D/g, '').slice(0, 4)
                            setForm((p) => ({ ...p, cardExpiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v }))
                            clearKey('cardExpiry')
                          }}
                          placeholder="08/28"
                          className={inputCls('cardExpiry')}
                        />
                      </div>
                      <div data-r-key="cardCvv">
                        <label className="text-[11px] font-bold text-slate-700">CVV *</label>
                        <input
                          type="password"
                          maxLength={3}
                          value={form.cardCvv}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 3) }))
                            clearKey('cardCvv')
                          }}
                          placeholder="123"
                          className={inputCls('cardCvv')}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={processing}
                  onClick={handleConfirmSubmit}
                  className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#0C2D57] via-[#0E7490] to-[#0D9488] py-3.5 text-[14.5px] font-black text-white shadow-md transition active:scale-[0.98] disabled:opacity-60"
                >
                  {processing
                    ? 'Confirming Booking...'
                    : form.paymentMode === 'doorstep'
                      ? `✓ Confirm Repair Order • ${formatINR(grandTotal)}`
                      : `🔒 Pay & Confirm Repair • ${formatINR(grandTotal)}`}
                </button>
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Step 1 Sticky Bottom Action Bar (Mobile/Tablet Only — Desktop uses right sticky Repair Summary!) */}
      {step === 1 && !confirmedOrder && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
            <div className="min-w-[82px]">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
              <p className="text-[17px] leading-tight font-black text-[#0E7490] tabular-nums">
                {grandTotal > 0 ? formatINR(grandTotal) : '₹0'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddRepairToCart}
              className={`flex-1 cursor-pointer rounded-xl border py-3 text-[12.5px] font-extrabold transition active:scale-[0.98] ${
                justAdded
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-[#0891B2] bg-cyan-50 text-[#0E7490] hover:bg-cyan-100'
              }`}
            >
              {justAdded ? '✓ Added to Cart!' : '🛒 Add to Cart'}
            </button>
            <button
              type="button"
              onClick={handleGoStep2}
              className="flex-[1.35] cursor-pointer rounded-xl bg-gradient-to-r from-[#0C2D57] via-[#0E7490] to-[#0D9488] py-3 text-[12.5px] font-extrabold text-white shadow-md transition active:scale-[0.98]"
            >
              Next: Details →
            </button>
          </div>
        </div>
      )}

      {/* Online Payment Gateway Sheet (UPI / Card) */}
      {showGateway && !confirmedOrder && createPortal(
        <div
          className="fixed inset-0 z-[90] flex h-[100dvh] items-end justify-center bg-slate-950/60 backdrop-blur-[2px] md:items-center md:p-4"
          onClick={() => !payingNow && setShowGateway(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl md:rounded-3xl"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#0C2D57] to-[#0D9488] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-amber-200 uppercase">
                  🔒 Secure Repair Payment
                </p>
                <p className="text-sm font-extrabold">{selectedModel?.name}</p>
              </div>
              <p className="text-xl font-black tabular-nums">{formatINR(grandTotal)}</p>
            </div>
            <div className="space-y-4 p-5">
              {form.paymentMode === 'upi' ? (
                <div className="space-y-3 text-center">
                  <p className="text-xs font-extrabold text-slate-800">
                    Open <span className="uppercase text-emerald-700">{form.upiApp}</span> to pay {formatINR(grandTotal)}
                  </p>
                  <a
                    href={`upi://pay?pa=phonecity@upi&pn=Phone%20City%20Repair&am=${grandTotal}&cu=INR&tn=Repair%20Booking`}
                    onClick={() => onTriggerToast?.(`Opening ${form.upiApp.toUpperCase()}...`)}
                    className="block w-full rounded-xl border border-emerald-300 bg-emerald-50 py-2.5 text-xs font-extrabold text-emerald-800"
                  >
                    ↗ Open {form.upiApp.toUpperCase()} App
                  </a>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-slate-700">Enter Bank OTP (Demo: 123456)</label>
                  <input
                    type="tel"
                    maxLength={6}
                    value={cardOtp}
                    onChange={(e) => setCardOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-center text-base font-black tracking-[0.4em]"
                  />
                </div>
              )}
              <button
                type="button"
                disabled={payingNow}
                onClick={() => {
                  setPayingNow(true)
                  setTimeout(() => finalizeOrder(), 900)
                }}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-md active:scale-[0.98] disabled:opacity-60"
              >
                {payingNow ? 'Verifying Payment...' : `✓ Complete Payment • ${formatINR(grandTotal)}`}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Silky Flying Thumbnail Animation straight into top-right Cart icon */}
      {flyingItem && (
        <div
          style={{
            position: 'fixed',
            left: flyingItem.startX,
            top: flyingItem.startY,
            width: flyingItem.size,
            height: flyingItem.size,
            zIndex: 110,
            pointerEvents: 'none',
            transform: flyingItem.go
              ? `translate(${flyingItem.endX - flyingItem.startX}px, ${flyingItem.endY - flyingItem.startY}px) scale(0.22) rotate(14deg)`
              : 'translate(0px, 0px) scale(1) rotate(0deg)',
            opacity: flyingItem.go ? 0.35 : 1,
            transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease-in',
          }}
          className="flex items-center justify-center rounded-2xl border-2 border-[#0891B2] bg-white p-2 shadow-2xl"
        >
          <img src={flyingItem.src} alt="" className="h-full w-full object-contain mix-blend-multiply" />
        </div>
      )}

      {/* Celebratory Confirmation Popup + 2s Auto-Redirect */}
      {confirmedOrder && createPortal(
        <div className="fixed inset-0 z-[100] flex h-[100dvh] items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
          <div
            className={`relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl transition-all duration-300 ${
              popReady ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
            }`}
          >
            {CONFETTI_DOTS.map((cls, i) => (
              <span
                key={i}
                className={`pointer-events-none absolute h-2 w-2 rounded-full opacity-80 ${cls}`}
              />
            ))}
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-600 ring-8 ring-emerald-50">
              ✓
            </div>
            <h3 className="mt-4 text-xl font-black text-slate-900">Repair Booked!</h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Order ID: <strong className="text-slate-900">{confirmedOrder.refId}</strong>
            </p>
            <div className="mt-3 rounded-2xl bg-cyan-50/80 p-3 text-xs font-bold text-[#0C2D57]">
              <p className="truncate text-sm font-black">{confirmedOrder.itemName}</p>
              <p className="mt-0.5 text-[11px] text-[#0E7490]">{confirmedOrder.pickupDateText}</p>
              <p className="mt-1 text-base font-black text-emerald-700">
                {formatINR(confirmedOrder.finalPrice)}
              </p>
            </div>
            <p className="mt-3 text-[11px] font-bold text-slate-500">
              Redirecting to My Orders in {redirectSec}s...
            </p>
            <button
              type="button"
              onClick={() => {
                if (redirectedRef.current) return
                redirectedRef.current = true
                const rec = confirmedOrder
                setConfirmedOrder(null)
                onConfirmRef.current?.(rec)
              }}
              className="mt-2.5 w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white active:scale-95"
            >
              View in My Orders →
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>,
    document.body,
  )
}
