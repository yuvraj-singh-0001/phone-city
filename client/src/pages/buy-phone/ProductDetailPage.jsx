import { useEffect, useMemo, useRef, useState } from 'react'
import { getBuyProductDetails } from '../../data/buyProductSpecs'
import simpleIphoneOn from '../../assets/quote/simple-iphone-on.png'
import simpleIphoneBack from '../../assets/quote/simple-iphone-back.png'
import simplePhoneOn from '../../assets/quote/simple-phone-on.png'
import simplePhoneBack from '../../assets/quote/simple-phone-back.png'
import quoteBoxImg from '../../assets/quote/quote-box.png'
import quoteChargerImg from '../../assets/quote/quote-charger.png'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'

function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

export function ProductDetailPage({
  item,
  lang = 'en',
  location = 'Delhi NCR',
  cartCount = 0,
  onClose,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onTriggerToast,
}) {
  const details = useMemo(() => getBuyProductDetails(item), [item])
  const [selectedColorId, setSelectedColorId] = useState(details.defaultColor.id)
  const [selectedVariantId, setSelectedVariantId] = useState(details.variants[0].id)
  const [activeSlide, setActiveSlide] = useState(0)
  const [wishlisted, setWishlisted] = useState(false)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [notifiedColors, setNotifiedColors] = useState([])
  const [priceDropped, setPriceDropped] = useState(false)
  const [animatedPrice, setAnimatedPrice] = useState(0)
  const [flyingItem, setFlyingItem] = useState(null)
  const [cartBump, setCartBump] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const galleryRef = useRef(null)
  const cartBtnRef = useRef(null)
  const flyTimersRef = useRef([])

  useEffect(() => {
    return () => {
      flyTimersRef.current.forEach(clearTimeout)
    }
  }, [])

  useEffect(() => {
    setSelectedColorId(details.defaultColor.id)
    setSelectedVariantId(details.variants[0].id)
    setActiveSlide(0)
    setZoomOpen(false)
    if (galleryRef.current) galleryRef.current.scrollTo({ left: 0, behavior: 'instant' })
  }, [item, details.defaultColor.id, details.variants])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false)
        else onClose?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, zoomOpen])

  const activeColor = details.colors.find((c) => c.id === selectedColorId) || details.defaultColor
  const activeVariant = details.variants.find((v) => v.id === selectedVariantId) || details.variants[0]
  const baseBuy = item?.buyPriceValue || Math.round(((item?.priceValue || 15000) * 1.35) / 100) * 100
  const finalPrice = baseBuy + (activeVariant.delta || 0)
  const mrpPrice = Math.round((finalPrice * 1.42) / 500) * 500
  const priceDropAmt = mrpPrice - finalPrice
  const discountPct = Math.round((priceDropAmt / mrpPrice) * 100)
  const emiMonthly = Math.round(finalPrice / 12)

  // Live real-time price drop: hold original price for 0.3s (300ms), then smoothly roll down to deal price
  useEffect(() => {
    if (!item) return
    setPriceDropped(false)
    setAnimatedPrice(mrpPrice)
    let rafId = 0
    const startTimer = setTimeout(() => {
      setPriceDropped(true)
      const startTime = performance.now()
      const duration = 680
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - progress, 3)
        const val = Math.round(mrpPrice - (mrpPrice - finalPrice) * eased)
        setAnimatedPrice(val)
        if (progress < 1) {
          rafId = requestAnimationFrame(tick)
        } else {
          setAnimatedPrice(finalPrice)
        }
      }
      rafId = requestAnimationFrame(tick)
    }, 300)
    return () => {
      clearTimeout(startTimer)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [item?.id, selectedVariantId, mrpPrice, finalPrice])

  if (!item) return null

  const isAvailable = activeColor.available
  const isIphone = (item.brandId || '').toLowerCase() === 'apple'
  const isPhone = (item.category || 'phones') === 'phones'

  // Multi-angle gallery slides
  const slides = isPhone
    ? [
        {
          id: 'hero',
          label: 'Overview',
          caption: `${activeColor.name} • Real Finish`,
          kind: 'hero',
          src: item.image,
        },
        {
          id: 'front',
          label: 'Front',
          caption: details.specs.display,
          kind: 'cutout',
          src: isIphone ? simpleIphoneOn : simplePhoneOn,
        },
        {
          id: 'back',
          label: 'Back',
          caption: details.specs.rearCamera,
          kind: 'cutout',
          src: isIphone ? simpleIphoneBack : simplePhoneBack,
        },
        {
          id: 'side',
          label: 'Side View',
          caption: details.specs.thickness,
          kind: 'side',
          src: item.image,
        },
        {
          id: 'box',
          label: 'In Box',
          caption: `Phone + ${details.specs.charger}`,
          kind: 'box',
          src: quoteBoxImg,
        },
      ]
    : [
        {
          id: 'hero',
          label: 'Overview',
          caption: `${activeColor.name} • Studio Finish`,
          kind: 'hero',
          src: item.image,
        },
        {
          id: 'zoom',
          label: 'Detail',
          caption: details.specs.display,
          kind: 'zoom',
          src: item.image,
        },
        {
          id: 'angle',
          label: 'Profile',
          caption: details.specs.thickness,
          kind: 'side',
          src: item.image,
        },
        {
          id: 'box',
          label: 'In Box',
          caption: details.specs.charger,
          kind: 'box',
          src: quoteBoxImg,
        },
      ]

  const scrollToSlide = (idx) => {
    setActiveSlide(idx)
    if (galleryRef.current) {
      galleryRef.current.scrollTo({
        left: galleryRef.current.clientWidth * idx,
        behavior: 'smooth',
      })
    }
  }

  const handleGalleryScroll = (e) => {
    const el = e.currentTarget
    if (!el.clientWidth) return
    const next = Math.round(el.scrollLeft / el.clientWidth)
    if (next !== activeSlide && next >= 0 && next < slides.length) {
      setActiveSlide(next)
    }
  }

  const handleShare = async () => {
    const txt = `${item.name} (${activeVariant.label}, ${activeColor.name}) at ${formatINR(finalPrice)} on Phone City`
    try {
      if (navigator.share) {
        await navigator.share({ title: item.name, text: txt })
      } else {
        await navigator.clipboard.writeText(txt)
        onTriggerToast?.('Product link copied!')
      }
    } catch {
      onTriggerToast?.('Ready to share')
    }
  }

  const handleNotify = () => {
    setNotifiedColors((p) => (p.includes(activeColor.id) ? p : [...p, activeColor.id]))
    onTriggerToast?.(`Alert set for ${item.name} (${activeColor.name})`)
  }

  const handleCartAdd = () => {
    const entry = {
      id: `${item.id}-${activeColor.id}-${activeVariant.id}`,
      itemId: item.id,
      name: item.name,
      image: item.image,
      color: activeColor.name,
      variant: activeVariant.label,
      price: finalPrice,
      warranty: details.warranty,
    }

    const galRect = galleryRef.current?.getBoundingClientRect()
    const visibleDesktopCart = Array.from(document.querySelectorAll('[data-nav-target="cart"]')).find((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    })
    const rawMobileRect = cartBtnRef.current?.getBoundingClientRect()
    const cartRect =
      window.innerWidth >= 1024 && visibleDesktopCart
        ? visibleDesktopCart.getBoundingClientRect()
        : rawMobileRect && rawMobileRect.width > 0
          ? rawMobileRect
          : null

    // Launch silky flying thumbnail from the product gallery straight into the visible Cart icon
    if (galRect && cartRect) {
      const startSize = Math.min(116, Math.max(82, galRect.height * 0.45))
      const startX = galRect.left + galRect.width / 2 - startSize / 2
      const startY =
        Math.max(72, Math.min(window.innerHeight - 180, galRect.top + galRect.height / 2)) -
        startSize / 2
      const endX = cartRect.left + cartRect.width / 2 - startSize / 2
      const endY = cartRect.top + cartRect.height / 2 - startSize / 2

      const flyId = Date.now()
      setFlyingItem({
        id: flyId,
        src: slides[activeSlide]?.src || item.image,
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

      const tLand = setTimeout(() => {
        onAddToCart?.(entry)
        setCartBump(true)
        setJustAdded(true)
        setFlyingItem((cur) => (cur && cur.id === flyId ? null : cur))
      }, 650)

      const tBumpOff = setTimeout(() => setCartBump(false), 1100)
      const tAddedOff = setTimeout(() => setJustAdded(false), 1850)
      flyTimersRef.current = [tLand, tBumpOff, tAddedOff]
    } else {
      onAddToCart?.(entry)
      setCartBump(true)
      setJustAdded(true)
      const t1 = setTimeout(() => setCartBump(false), 450)
      const t2 = setTimeout(() => setJustAdded(false), 1300)
      flyTimersRef.current = [t1, t2]
    }
  }

  const specRows = [
    { group: 'General & Variant', rows: [
      ['Model Name', item.name],
      ['Selected Color', `${activeColor.name} (${isAvailable ? 'In Stock' : 'Out of Stock'})`],
      ['RAM & Storage', activeVariant.label],
      ['Condition Grade', item.conditionBadgeEn || 'Certified Superb'],
    ]},
    { group: 'Display & Design', rows: [
      ['Display', details.specs.display],
      ['Frame & Profile', details.specs.thickness],
      ['Battery Health', `Guaranteed ${details.batteryHealth}`],
    ]},
    { group: 'Performance & Camera', rows: [
      ['Processor / Chipset', details.specs.processor],
      ['Rear Camera', details.specs.rearCamera],
      ['Front Camera', details.specs.frontCamera],
      ['Operating System', details.specs.os],
    ]},
    { group: 'Battery, Charger & Network', rows: [
      ['Battery', details.specs.battery],
      ['Charger Included', details.specs.charger],
      ['Connectivity & SIM', details.specs.network],
    ]},
    { group: 'Warranty & Box Contents', rows: [
      ['Warranty', `${details.warranty} + 7-Day Replace`],
      ['In The Box', `Device, ${details.specs.charger}, SIM Ejector, Warranty Card`],
    ]},
  ]

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-100 lg:relative lg:inset-auto lg:z-auto lg:min-h-[calc(100vh-148px)] lg:bg-[#F6F8FC]">
      {/* Sticky Flipkart-style Top Bar (Mobile/Tablet Only — Desktop uses main DesktopHeader + inline breadcrumb!) */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-2.5 py-2.5 shadow-[0_1px_6px_rgba(15,23,42,0.05)] sm:px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p className="truncate text-[14.5px] font-extrabold text-slate-900">
            {item.name}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="18" cy="5" r="2.5" />
              <circle cx="6" cy="12" r="2.5" />
              <circle cx="18" cy="19" r="2.5" />
              <path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" strokeLinecap="round" />
            </svg>
          </button>

          <button
            ref={cartBtnRef}
            type="button"
            onClick={onOpenCart}
            aria-label="Cart"
            className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all duration-300 active:scale-95 ${
              cartBump
                ? 'scale-125 bg-pink-100 text-[#BE185D] ring-2 ring-pink-300'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="10" cy="19" r="1.4" fill="currentColor" />
              <circle cx="17" cy="19" r="1.4" fill="currentColor" />
            </svg>
            {cartCount > 0 && (
              <span
                className={`absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#BE185D] px-1 text-[9.5px] font-black text-white shadow-xs transition-transform duration-300 ${
                  cartBump ? 'scale-125' : 'scale-100'
                }`}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Scrollable Product Body — Full-Width Flipkart 2-Column Layout on Desktop! */}
      <div className="flex-1 overflow-y-auto pb-24 lg:overflow-visible lg:pb-12">
        <div className="mx-auto w-full max-w-4xl space-y-2.5 md:px-4 md:pt-3 lg:grid lg:max-w-[1340px] lg:grid-cols-[minmax(430px,0.44fr)_minmax(0,0.56fr)] lg:items-start lg:gap-6 lg:space-y-0 lg:px-8 lg:pt-4">
          {/* 1. LEFT STICKY COLUMN: Multi-Angle Gallery + Flipkart-Style Add to Cart & Buy Now Buttons (Above the fold!) */}
          <section className="relative bg-white pb-3 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:sticky lg:top-16 lg:col-start-1 lg:row-start-1 lg:row-span-6 lg:self-start lg:rounded-2xl lg:p-3.5 lg:shadow-[0_6px_26px_rgba(15,23,42,0.05)]">
            {/* Floating Wishlist & Condition Badge */}
            <span className="absolute top-3 left-3 z-20 rounded-full bg-gradient-to-r from-[#9D174D] to-[#DB2777] px-2.5 py-0.5 text-[10.5px] font-extrabold text-white shadow-sm">
              {item.conditionBadgeEn || 'Certified Like New'}
            </span>
            <button
              type="button"
              onClick={() => {
                setWishlisted((w) => !w)
                onTriggerToast?.(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist ❤️')
              }}
              aria-label="Wishlist"
              className="absolute top-3 right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-lg shadow-md ring-1 ring-slate-200/80 transition active:scale-90"
            >
              {wishlisted ? '❤️' : '🤍'}
            </button>

            {/* Horizontal Swipe Carousel */}
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {slides.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setZoomOpen(true)}
                  className="relative flex h-[238px] w-full shrink-0 cursor-zoom-in snap-center flex-col items-center justify-center px-6 pt-7 pb-6 sm:h-[320px] lg:h-[285px] lg:rounded-xl lg:pt-5 lg:pb-7 xl:h-[320px]"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${activeColor.hex}22 0%, #FFFFFF 68%)`,
                  }}
                >
                  {s.kind === 'box' ? (
                    <div className="flex items-end justify-center gap-3">
                      <img src={quoteBoxImg} alt="Box" className="h-28 object-contain drop-shadow-xl sm:h-40" />
                      <img src={quoteChargerImg} alt="Charger" className="h-24 object-contain drop-shadow-lg sm:h-32" />
                      <img src={quoteShieldImg} alt="Warranty" className="h-20 object-contain drop-shadow-lg sm:h-26" />
                    </div>
                  ) : s.kind === 'side' ? (
                    <div className="flex items-center justify-center gap-6">
                      {/* Sleek 3D Side Profile Bar matching selected color */}
                      <div className="flex flex-col items-center">
                        <div
                          className="relative h-40 w-4.5 rounded-full border border-white/60 shadow-[8px_12px_24px_rgba(15,23,42,0.28)] sm:h-56 sm:w-5.5"
                          style={{
                            background: `linear-gradient(90deg, #111827 0%, ${activeColor.hex} 42%, #F8FAFC 58%, ${activeColor.hex} 88%, #0F172A 100%)`,
                          }}
                        >
                          <span className="absolute top-8 -left-[3px] h-5 w-[3px] rounded-l bg-slate-500" />
                          <span className="absolute top-16 -left-[3px] h-8 w-[3px] rounded-l bg-slate-500" />
                          <span className="absolute top-26 -left-[3px] h-8 w-[3px] rounded-l bg-slate-500" />
                          <span className="absolute top-14 -right-[3px] h-12 w-[3px] rounded-r bg-slate-600" />
                        </div>
                        <span className="mt-2 rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {details.specs.thickness}
                        </span>
                      </div>
                      <img
                        src={s.src}
                        alt={s.label}
                        className={`h-36 w-36 object-contain mix-blend-multiply transition duration-300 sm:h-48 sm:w-48 ${activeColor.tint} ${!isAvailable ? 'opacity-60' : ''}`}
                      />
                    </div>
                  ) : (
                    <img
                      src={s.src}
                      alt={s.label}
                      className={`max-h-[188px] w-auto object-contain transition duration-300 sm:max-h-[255px] lg:max-h-[235px] xl:max-h-[270px] ${
                        s.kind === 'zoom' ? 'scale-125' : ''
                      } ${s.kind === 'cutout' ? 'drop-shadow-[0_18px_28px_rgba(15,23,42,0.22)]' : 'mix-blend-multiply'} ${activeColor.tint} ${
                        !isAvailable ? 'opacity-60 grayscale-[35%]' : ''
                      }`}
                    />
                  )}

                  {!isAvailable && (
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-slate-900/85 px-4 py-1.5 text-xs font-extrabold tracking-wide text-white shadow-lg">
                      Currently Not Available
                    </span>
                  )}

                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/75 px-3 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-xs">
                    {s.caption}
                  </span>
                </div>
              ))}
            </div>

            {/* Dots + Counter */}
            <div className="mt-2 flex items-center justify-between px-4">
              <div className="w-12" />
              <div className="flex items-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={s.label}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      activeSlide === idx ? 'w-5 bg-[#BE185D]' : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="w-12 text-right text-[11px] font-extrabold text-slate-500">
                {activeSlide + 1} / {slides.length}
              </span>
            </div>

            {/* Clickable Angle Thumbnails Strip */}
            <div className="mt-2.5 flex items-center justify-center gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] lg:mt-2 lg:pb-0 [&::-webkit-scrollbar]:hidden">
              {slides.map((s, idx) => {
                const active = activeSlide === idx
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    className={`flex w-16 shrink-0 cursor-pointer flex-col items-center rounded-xl border p-1 transition ${
                      active
                        ? 'border-[#BE185D] bg-pink-50/70 ring-1 ring-pink-200'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden">
                      {s.kind === 'side' ? (
                        <div
                          className="h-8 w-2 rounded-full"
                          style={{ backgroundColor: activeColor.hex }}
                        />
                      ) : (
                        <img
                          src={s.src}
                          alt={s.label}
                          className={`h-full w-full object-contain ${s.kind === 'cutout' || s.kind === 'box' ? '' : 'mix-blend-multiply'} ${activeColor.tint}`}
                        />
                      )}
                    </div>
                    <span className={`mt-0.5 text-[9.5px] font-bold ${active ? 'text-[#9D174D]' : 'text-slate-500'}`}>
                      {s.label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Desktop Flipkart-Style Action Buttons Right Beneath Product Image */}
            <div className="mt-4 hidden gap-3 border-t border-slate-100 pt-4 lg:mt-3 lg:flex lg:pt-3">
              {isAvailable ? (
                <>
                  <button
                    type="button"
                    onClick={handleCartAdd}
                    disabled={Boolean(flyingItem)}
                    className={`flex-1 cursor-pointer rounded-xl border-2 py-3 text-[13.5px] font-extrabold transition active:scale-[0.98] disabled:opacity-80 ${
                      justAdded
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-[#BE185D] bg-white text-[#9D174D] hover:bg-pink-50'
                    }`}
                  >
                    {justAdded ? '✓ Added to Cart' : '🛒 Add to Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onBuyNow?.({
                        id: `${item.id}-${activeColor.id}-${activeVariant.id}`,
                        itemId: item.id,
                        name: item.name,
                        image: item.image,
                        color: activeColor.name,
                        variant: activeVariant.label,
                        price: finalPrice,
                        warranty: details.warranty,
                      })
                    }
                    className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] via-[#BE185D] to-[#DB2777] py-3 text-[13.5px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
                  >
                    ⚡ Buy Now • {formatINR(finalPrice)}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleNotify}
                  className={`w-full cursor-pointer rounded-xl py-3 text-[13.5px] font-extrabold transition active:scale-[0.98] ${
                    notifiedColors.includes(activeColor.id)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {notifiedColors.includes(activeColor.id)
                    ? `✓ Alert Enabled for ${activeColor.name}`
                    : `🔔 Notify Me When ${activeColor.name} is Available`}
                </button>
              )}
            </div>

            {/* Desktop Trust Badges Strip */}
            <div className="mt-2.5 hidden items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600 lg:flex">
              <span>✓ 32-Pt Certified</span>
              <span>✓ {details.warranty}</span>
              <span>✓ 7-Day Replace</span>
            </div>
          </section>

          {/* 2. Title, Live Price Cut & RAM/Storage on FIRST SCREEN */}
          <section className="bg-white p-3.5 md:rounded-3xl md:border md:border-slate-200 md:p-4 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:p-5 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold tracking-wide text-[#9D174D] uppercase">
                  {item.brandName || item.brandId || 'Phone City Certified'}
                </p>
                <h1 className="mt-0.5 text-[16.5px] leading-snug font-extrabold text-slate-900 sm:text-xl">
                  {item.name} ({activeColor.name}, {activeVariant.label})
                </h1>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                {details.rating} ★
              </span>
            </div>

            <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">
              {details.reviewCount.toLocaleString('en-IN')} ratings • {details.warranty}
            </p>

            {/* Real-Time Animated Price Drop (drops after 0.3s!) */}
            <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
              <span
                className={`text-[24px] font-black tabular-nums transition-colors duration-300 sm:text-[28px] ${
                  priceDropped ? 'text-emerald-700' : 'text-slate-800'
                }`}
              >
                {formatINR(animatedPrice)}
              </span>

              <span
                className={`text-sm font-semibold text-slate-400 line-through transition-all duration-300 ${
                  priceDropped ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                }`}
              >
                {formatINR(mrpPrice)}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-extrabold transition-all duration-300 ${
                  priceDropped
                    ? 'scale-100 bg-emerald-600 text-white shadow-xs opacity-100'
                    : 'scale-90 bg-slate-200 text-slate-500 opacity-0'
                }`}
              >
                ↓ {formatINR(priceDropAmt)} • {discountPct}% off
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="rounded-lg bg-pink-50 px-2.5 py-0.5 text-[#9D174D] ring-1 ring-pink-200/80">
                ⚡ Extra ₹1,500 off on UPI
              </span>
              <span className="rounded-lg bg-purple-50 px-2.5 py-0.5 text-[#5B21B6] ring-1 ring-purple-200/80">
                EMI {formatINR(emiMonthly)}/mo
              </span>
            </div>

            {/* RAM & Storage Selector directly on FIRST SCREEN! */}
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <h2 className="text-[12.5px] font-extrabold text-slate-800">
                {item.category === 'audio' ? 'Choose Edition' : 'Choose RAM & Storage'}
              </h2>
              <div className={`mt-1.5 grid gap-2 ${details.variants.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {details.variants.map((v) => {
                  const active = v.id === activeVariant.id
                  const vPrice = baseBuy + (v.delta || 0)
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`flex min-h-[52px] cursor-pointer flex-col justify-center rounded-xl border px-2 py-1.5 text-left transition active:scale-95 ${
                        active
                          ? 'border-[#BE185D] bg-pink-50/80 ring-1 ring-pink-300'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <p className="text-[11.5px] leading-tight font-extrabold text-slate-900">
                        {v.label}
                      </p>
                      <p className={`mt-0.5 text-[11px] font-bold ${active ? 'text-[#BE185D]' : 'text-slate-500'}`}>
                        {formatINR(vPrice)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* 3. Modern Compact Color Swatch Strip */}
          <section className="bg-white px-4 py-3 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:px-5 lg:py-4 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
                <span className="font-semibold text-slate-500">Color</span>
                <span className="text-slate-300">•</span>
                <span className="truncate font-extrabold text-slate-900">{activeColor.name}</span>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                  isAvailable
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                    : 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/80'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAvailable ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {activeColor.stockLabel}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-start gap-4 px-1.5 pt-2 pb-1 sm:gap-5">
              {details.colors.map((c) => {
                const selected = c.id === activeColor.id
                const words = c.name.split(' ')
                const firstWordCount = details.colors.filter(
                  (x) => x.name.split(' ')[0] === words[0],
                ).length
                const shortName =
                  words.length > 1 && firstWordCount > 1 ? words[words.length - 1] : words[0]
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColorId(c.id)}
                    aria-label={`${c.name} - ${c.stockLabel}`}
                    className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5 active:scale-95"
                  >
                    <span
                      className={`relative flex h-11 w-11 items-center justify-center rounded-full p-[2.5px] transition-all duration-200 ${
                        selected
                          ? c.available
                            ? 'scale-105 shadow-[0_6px_14px_rgba(190,24,93,0.22)] ring-2 ring-[#BE185D] ring-offset-2'
                            : 'scale-105 ring-2 ring-rose-400 ring-offset-2'
                          : 'ring-1 ring-slate-200 hover:ring-slate-300'
                      }`}
                    >
                      <span
                        className={`relative h-full w-full overflow-hidden rounded-full shadow-inner ${
                          !c.available ? 'opacity-50' : ''
                        }`}
                        style={{
                          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.52) 0%, ${c.hex} 48%, rgba(15,23,42,0.28) 100%)`,
                        }}
                      >
                        {!c.available && (
                          <span className="absolute top-1/2 left-1/2 h-[2px] w-11 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-rose-600/90 shadow-xs" />
                        )}
                      </span>
                      {selected && c.available && (
                        <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#BE185D] text-[9px] font-black text-white ring-2 ring-white">
                          ✓
                        </span>
                      )}
                      {!c.available && (
                        <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] leading-none font-black text-white ring-2 ring-white">
                          ×
                        </span>
                      )}
                    </span>

                    <span
                      className={`text-[10.5px] leading-none transition ${
                        selected
                          ? c.available
                            ? 'font-extrabold text-[#9D174D]'
                            : 'font-extrabold text-rose-600'
                          : c.available
                            ? 'font-semibold text-slate-600 group-hover:text-slate-900'
                            : 'font-medium text-slate-400 line-through'
                      }`}
                    >
                      {shortName}
                    </span>
                  </button>
                )
              })}
            </div>

            {!isAvailable && (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-1.5 text-[11.5px] font-bold text-rose-700">
                <span>Currently not available — pick another color or tap</span>
                <span className="underline">Notify Me</span>
              </div>
            )}
          </section>

          {/* 4. Delivery & Location (moved lower below RAM & Color!) */}
          <section className="bg-white px-4 py-3 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:px-5 lg:py-3.5 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold text-slate-400 uppercase">Delivery Location</p>
                <p className="mt-0.5 truncate text-[13px] font-extrabold text-slate-900">
                  📍 {location}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className={`text-[12px] font-extrabold ${isAvailable ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {isAvailable ? 'Free Express Delivery' : 'Out of Stock'}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {isAvailable ? 'Est. 2–3 Days • Cash/UPI' : 'Try another color'}
                </p>
              </div>
            </div>
          </section>

          {/* 5. Highlights Strip */}
          <section className="bg-white p-4 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:p-5 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <h2 className="text-[14px] font-extrabold text-slate-900">Key Highlights</h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { icon: '📱', title: 'Display', val: details.specs.display },
                { icon: '⚡', title: 'Processor', val: details.specs.processor },
                { icon: '📸', title: 'Camera', val: details.specs.rearCamera },
                { icon: '🔌', title: 'Charger', val: details.specs.charger },
              ].map((h) => (
                <div key={h.title} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="text-base">{h.icon}</p>
                  <p className="mt-1 text-[10.5px] font-bold text-slate-400 uppercase">{h.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-snug font-bold text-slate-800">{h.val}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. 32-Point Certified Quality Check */}
          <section className="bg-white p-4 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:p-5 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-extrabold text-slate-900">
                32-Point Quality Verified
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-700">
                100% Passed ✓
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {details.qualityChecks.map((qc) => (
                <div
                  key={qc.label}
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50/50 px-2.5 py-2 text-[11.5px] font-bold text-emerald-900"
                >
                  <span className="text-emerald-600">✓</span>
                  <span className="truncate">{qc.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Full Flipkart-style Specifications Table */}
          <section className="bg-white p-4 md:rounded-3xl md:border md:border-slate-200 md:shadow-xs lg:col-start-2 lg:rounded-2xl lg:p-5 lg:shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
            <h2 className="text-[15px] font-extrabold text-slate-900">Full Specifications</h2>
            <div className="mt-3 space-y-4">
              {specRows.map((section) => (
                <div key={section.group}>
                  <h3 className="mb-1.5 text-[11.5px] font-extrabold tracking-wide text-[#9D174D] uppercase">
                    {section.group}
                  </h3>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                    {section.rows.map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[120px_1fr] gap-2 px-3 py-2.5 text-xs sm:grid-cols-[160px_1fr]">
                        <span className="font-semibold text-slate-500">{k}</span>
                        <span className="font-bold text-slate-900">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Sticky Bottom Flipkart-style Action Bar (Mobile/Tablet Only — Desktop buttons sit cleanly under gallery image!) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-[0_-4px_18px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-2.5">
          {isAvailable ? (
            <>
              <button
                type="button"
                onClick={handleCartAdd}
                disabled={Boolean(flyingItem)}
                className={`flex-1 cursor-pointer rounded-xl border-2 py-3 text-[13.5px] font-extrabold transition active:scale-[0.98] disabled:opacity-80 ${
                  justAdded
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-[#BE185D] bg-white text-[#9D174D] hover:bg-pink-50'
                }`}
              >
                {justAdded ? '✓ Added to Cart' : '🛒 Add to Cart'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onBuyNow?.({
                    id: `${item.id}-${activeColor.id}-${activeVariant.id}`,
                    itemId: item.id,
                    name: item.name,
                    image: item.image,
                    color: activeColor.name,
                    variant: activeVariant.label,
                    price: finalPrice,
                    warranty: details.warranty,
                  })
                }
                className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[#9D174D] via-[#BE185D] to-[#DB2777] py-3 text-[13.5px] font-extrabold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
              >
                ⚡ Buy Now • {formatINR(finalPrice)}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleNotify}
              className={`w-full cursor-pointer rounded-xl py-3 text-[13.5px] font-extrabold transition active:scale-[0.98] ${
                notifiedColors.includes(activeColor.id)
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {notifiedColors.includes(activeColor.id)
                ? `✓ Alert Enabled for ${activeColor.name}`
                : `🔔 Notify Me When ${activeColor.name} is Available`}
            </button>
          )}
        </div>
      </div>

      {/* Flying Product Thumbnail -> Cart Icon Animation */}
      {flyingItem && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[70] flex items-center justify-center rounded-2xl border-2 border-pink-300 bg-white p-2 shadow-[0_18px_40px_rgba(190,24,93,0.38)] will-change-transform"
          style={{
            width: `${flyingItem.size}px`,
            height: `${flyingItem.size}px`,
            transform: flyingItem.go
              ? `translate3d(${flyingItem.endX}px, ${flyingItem.endY}px, 0) scale(0.16) rotate(-10deg)`
              : `translate3d(${flyingItem.startX}px, ${flyingItem.startY}px, 0) scale(1) rotate(0deg)`,
            opacity: flyingItem.go ? 0.35 : 1,
            transition: flyingItem.go
              ? 'transform 640ms cubic-bezier(0.32, 0.04, 0.25, 1), opacity 640ms ease-in'
              : 'none',
          }}
        >
          <img
            src={flyingItem.src}
            alt=""
            className={`h-full w-full object-contain mix-blend-multiply ${activeColor.tint}`}
          />
        </div>
      )}

      {/* Fullscreen Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/92 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white"
          >
            ✕
          </button>
          <img
            src={slides[activeSlide].src}
            alt={slides[activeSlide].label}
            className={`max-h-[75vh] max-w-full rounded-2xl bg-white/95 object-contain p-4 ${activeColor.tint}`}
          />
          <p className="mt-3 text-sm font-bold text-white">
            {item.name} • {slides[activeSlide].label} ({activeColor.name})
          </p>
        </div>
      )}
    </div>
  )
}
