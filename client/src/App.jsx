import { useEffect, useRef, useState } from 'react'
import { UI_TEXT } from './data/homeData'
import {
  ALL_CATALOG_ITEMS,
  BUY_CATALOG_ITEMS,
} from './data/catalogData'
import { REPAIR_PARTS_CATALOG } from './data/repairCatalogData'
import { Header } from './components/layout/Header'
import { DesktopHeader } from './components/layout/DesktopHeader'
import { BottomNav } from './components/layout/BottomNav'
import { Footer } from './components/layout/Footer'
import { QuoteModal } from './components/modals/QuoteModal'
import { LocationSheet } from './components/modals/LocationSheet'
import {
  DEFAULT_NOTIFICATIONS,
  NotificationDrawer,
} from './components/modals/NotificationDrawer'
import { VoiceSearchModal } from './components/modals/VoiceSearchModal'
import { CameraScanModal } from './components/modals/CameraScanModal'
import { AboutUsModal } from './components/modals/AboutUsModal'
import { SellPhoneHome } from './pages/sell-phone/SellPhoneHome'
import { DesktopHomePage } from './pages/home/DesktopHomePage'
import { BuyPhonePage } from './pages/buy-phone/BuyPhonePage'
import { ProductDetailPage } from './pages/buy-phone/ProductDetailPage'
import { RepairPage } from './pages/repair/RepairPage'
import { RepairBookingPage } from './pages/repair/RepairBookingPage'
import { WarrantyPage } from './pages/warranty/WarrantyPage'
import { WarrantyCategoriesView } from './pages/warranty/WarrantyCategoriesView'
import { QuotePage } from './pages/quote/QuotePage'
import { DeviceQuoteFlow } from './pages/quote/DeviceQuoteFlow'
import { CategoriesPage } from './pages/categories/CategoriesPage'
import { OrdersPage } from './pages/orders/OrdersPage'
import { CartCheckoutPage } from './pages/cart/CartCheckoutPage'
import { SupportPage } from './pages/support/SupportPage'
import { RewardsPage } from './pages/rewards/RewardsPage'
import { detectCurrentLocation } from './data/indiaLocations'
import { ServiceTransitionOverlay } from './components/common/ServiceTransitionOverlay'
import { RecentlyViewedStrip } from './components/common/RecentlyViewedStrip'
import { CustomerReviewsStrip } from './components/common/CustomerReviewsStrip'
import { AdminApp } from './admin/AdminApp'

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false
  const { pathname, hash, search } = window.location
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    hash === '#admin' ||
    hash.startsWith('#admin/') ||
    new URLSearchParams(search).get('admin') === '1'
  )
}

function StoreApp() {
  const [lang, setLang] = useState('en')
  const [location, setLocation] = useState('Delhi NCR')
  const [detectedLocation, setDetectedLocation] = useState(null)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('home')
  const [activeService, setActiveService] = useState('sell')
  const [isDesktopAllHome, setIsDesktopAllHome] = useState(true)
  const [categorySection, setCategorySection] = useState('for-you')
  const [categoryQuery, setCategoryQuery] = useState('')
  const [categoryRepairFilter, setCategoryRepairFilter] = useState('all')
  const [buyCondition, setBuyCondition] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [quoteItem, setQuoteItem] = useState(null)
  const [buyItem, setBuyItem] = useState(null)
  const [repairBookingItem, setRepairBookingItem] = useState(null)
  const [cartStartCheckout, setCartStartCheckout] = useState(false)
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('phonecity_cart') || '[]')
    } catch {
      return []
    }
  })
  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('phonecity_orders') || '[]')
    } catch {
      return []
    }
  })
  const [recentItems, setRecentItems] = useState(() => {
    try {
      return (JSON.parse(localStorage.getItem('phonecity_recent_views') || '[]') || []).slice(0, 20)
    } catch {
      return []
    }
  })
  const [showLocationSheet, setShowLocationSheet] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('phonecity_notifications') || 'null')
      return Array.isArray(saved) ? saved : DEFAULT_NOTIFICATIONS
    } catch {
      return DEFAULT_NOTIFICATIONS
    }
  })
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [showCameraModal, setShowCameraModal] = useState(false)
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [coinCount, setCoinCount] = useState(() => {
    try {
      const val = Number(localStorage.getItem('phonecity_coins'))
      return Number.isFinite(val) && val > 0 ? val : 2
    } catch {
      return 2
    }
  })
  const [coinHistory, setCoinHistory] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('phonecity_coin_history') || 'null')
      return Array.isArray(saved)
        ? saved
        : [{ id: 'ch-init', title: 'Welcome Bonus', amount: 2, time: 'Today' }]
    } catch {
      return [{ id: 'ch-init', title: 'Welcome Bonus', amount: 2, time: 'Today' }]
    }
  })
  const [checkedInDate, setCheckedInDate] = useState(() => {
    try {
      return localStorage.getItem('phonecity_checkin_date') || ''
    } catch {
      return ''
    }
  })
  const [liveAlert, setLiveAlert] = useState(null)
  const liveAlertTimerRef = useRef(null)
  const [toast, setToast] = useState('')
  const [navFly, setNavFly] = useState(null)
  const [cartBump, setCartBump] = useState(false)
  const [ordersBump, setOrdersBump] = useState(false)
  const navFlyTimersRef = useRef([])
  const [viewEntered, setViewEntered] = useState(true)
  const [serviceTransition, setServiceTransition] = useState(null)
  const [headingGlow, setHeadingGlow] = useState(false)
  const fxTimersRef = useRef([])
  const isSwitchingRef = useRef(false)

  const t = UI_TEXT[lang]

  useEffect(() => {
    return () => {
      fxTimersRef.current.forEach(clearTimeout)
      navFlyTimersRef.current.forEach(clearTimeout)
    }
  }, [])

  // Silky flying card into visible DesktopHeader Cart or Orders icon on ANY booking / add action
  const launchNavFly = ({ src, target = 'cart', skipFly = false }) => {
    if (window.innerWidth < 768) return
    const triggerBump = () => {
      if (target === 'orders') {
        setOrdersBump(true)
        navFlyTimersRef.current.push(setTimeout(() => setOrdersBump(false), 650))
      } else {
        setCartBump(true)
        navFlyTimersRef.current.push(setTimeout(() => setCartBump(false), 650))
      }
    }

    if (skipFly || !src) {
      triggerBump()
      return
    }

    // Small delay so if page just switched back from an overlay, DesktopHeader is mounted & visible
    const run = () => {
      const candidates = Array.from(document.querySelectorAll(`[data-nav-target="${target}"]`))
      const btn = candidates.find((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.top >= -10 && r.bottom <= window.innerHeight
      })
      if (!btn) {
        triggerBump()
        return
      }
      const endRect = btn.getBoundingClientRect()
      const size = 96
      const startX = window.innerWidth / 2 - size / 2
      const startY = Math.min(window.innerHeight * 0.48, 360) - size / 2
      const endX = endRect.left + endRect.width / 2 - size / 2
      const endY = endRect.top + endRect.height / 2 - size / 2
      const id = `nf-${Date.now()}-${Math.random()}`

      setNavFly({ id, src, target, size, startX, startY, endX, endY, go: false })
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNavFly((cur) => (cur && cur.id === id ? { ...cur, go: true } : cur))
        })
      })
      navFlyTimersRef.current.push(
        setTimeout(() => {
          setNavFly((cur) => (cur && cur.id === id ? null : cur))
          triggerBump()
        }, 720),
      )
    }
    requestAnimationFrame(() => requestAnimationFrame(run))
  }

  // Auto-detect real user location on first website visit (silently via GPS / IP fallback)
  useEffect(() => {
    let active = true
    detectCurrentLocation()
      .then((loc) => {
        if (!active || !loc) return
        setDetectedLocation(loc)
        if (loc.displayCity) setLocation(loc.displayCity)
      })
      .catch(() => { })
    return () => {
      active = false
    }
  }, [])

  const pushNotification = (note) => {
    const entry = {
      id: `n-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      time: 'Just now',
      read: false,
      targetTab: 'account',
      ...note,
    }
    setNotifications((prev) => {
      const updated = [entry, ...prev].slice(0, 25)
      try {
        localStorage.setItem('phonecity_notifications', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
    // Show sleek live clickable slide-down alert banner at top of screen!
    setLiveAlert(entry)
    if (liveAlertTimerRef.current) clearTimeout(liveAlertTimerRef.current)
    liveAlertTimerRef.current = setTimeout(() => setLiveAlert(null), 3800)
  }

  const deleteNotification = (id) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id)
      try {
        localStorage.setItem('phonecity_notifications', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }

  const markNotificationRead = (id) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      try {
        localStorage.setItem('phonecity_notifications', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }))
      try {
        localStorage.setItem('phonecity_notifications', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }

  const clearAllNotifications = () => {
    setNotifications([])
    try {
      localStorage.setItem('phonecity_notifications', '[]')
    } catch {
      // ignore
    }
    triggerToast(lang === 'hi' ? 'सभी नोटिफिकेशन हटा दिए गए' : 'All notifications cleared')
  }

  const unreadNotifications = notifications.filter((n) => !n.read).length

  const addCoins = (amount, title) => {
    setCoinCount((prev) => {
      const next = prev + amount
      try {
        localStorage.setItem('phonecity_coins', String(next))
      } catch {
        // ignore
      }
      return next
    })
    setCoinHistory((prev) => {
      const next = [{ id: `ch-${Date.now()}`, title, amount, time: 'Just now' }, ...prev].slice(0, 30)
      try {
        localStorage.setItem('phonecity_coin_history', JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const todayStr = new Date().toISOString().slice(0, 10)
  const checkedInToday = checkedInDate === todayStr

  const handleDailyCheckIn = () => {
    if (checkedInToday) return
    setCheckedInDate(todayStr)
    try {
      localStorage.setItem('phonecity_checkin_date', todayStr)
    } catch {
      // ignore
    }
    addCoins(5, 'Daily Check-In Bonus')
    pushNotification({
      type: 'offer',
      title: '+5 Coins Added!',
      body: 'Daily check-in reward credited to your Phone City wallet.',
      targetTab: 'rewards',
    })
  }

  const handleClaimReferral = () => {
    addCoins(100, 'Friend Referral Bonus')
    pushNotification({
      type: 'offer',
      title: '+100 Referral Coins!',
      body: 'Awesome! Referral reward added to your wallet.',
      targetTab: 'rewards',
    })
  }

  const saveNewOrder = (order) => {
    setOrders((prev) => {
      const updated = [order, ...prev]
      try {
        localStorage.setItem('phonecity_orders', JSON.stringify(updated))
      } catch {
        // ignore storage quota errors
      }
      return updated
    })
    addCoins(10, `Order Bonus (${order.refId})`)
    const typeLabel =
      order.orderType === 'buy'
        ? 'Buy Order Confirmed'
        : order.orderType === 'repair'
          ? 'Repair Booking Confirmed'
          : order.orderType === 'warranty'
            ? 'Warranty Activated'
            : 'Sell Pickup Booked'
    pushNotification({
      type: order.orderType || 'order',
      title: `${typeLabel}!`,
      body: `${order.itemName} • ₹${Math.round(order.finalPrice || 0).toLocaleString('en-IN')}`,
      targetTab: 'account',
      targetService: order.orderType || 'sell',
    })
    launchNavFly({ src: order.image, target: 'orders' })
  }

  const updateOrder = (refId, patch) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.refId === refId ? { ...o, ...patch } : o))
      try {
        localStorage.setItem('phonecity_orders', JSON.stringify(updated))
      } catch {
        // ignore storage quota errors
      }
      return updated
    })
    if (patch.status === 'cancelled') {
      pushNotification({
        type: 'order',
        title: 'Order Cancelled',
        body: `Order ${refId} was cancelled cleanly with ₹0 penalty.`,
        targetTab: 'account',
      })
    } else if (patch.pickupDateText) {
      pushNotification({
        type: 'order',
        title: 'Slot Rescheduled',
        body: `Order ${refId} moved to ${patch.pickupDateText}.`,
        targetTab: 'account',
      })
    }
  }

  useEffect(() => {
    if (isSwitchingRef.current) return
    setViewEntered(false)
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setViewEntered(true))
    })
    return () => cancelAnimationFrame(id)
  }, [activeTab, activeService])

  const addToCart = (entry, opts = {}) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((c) => c.id === entry.id)
      const updated =
        idx >= 0
          ? prev.map((c, i) => (i === idx ? { ...c, qty: (c.qty || 1) + 1 } : c))
          : [{ ...entry, qty: 1 }, ...prev]
      try {
        localStorage.setItem('phonecity_cart', JSON.stringify(updated))
      } catch {
        // ignore quota error
      }
      return updated
    })
    triggerToast(`${entry.name} (${entry.color}) added to Cart!`)
    pushNotification({
      type: 'cart',
      title: 'Added to Cart',
      body: `${entry.name} — ₹${Math.round(entry.price || 0).toLocaleString('en-IN')}`,
      targetTab: 'cart',
    })
    launchNavFly({ src: entry.image, target: 'cart', skipFly: Boolean(opts.skipFly) })
  }

  const updateCartQty = (id, delta) => {
    setCartItems((prev) => {
      const updated = prev
        .map((c) => (c.id === id ? { ...c, qty: (c.qty || 1) + delta } : c))
        .filter((c) => (c.qty || 1) > 0)
      try {
        localStorage.setItem('phonecity_cart', JSON.stringify(updated))
      } catch {
        // ignore quota error
      }
      return updated
    })
  }

  const removeFromCart = (id) => {
    setCartItems((prev) => {
      const updated = prev.filter((c) => c.id !== id)
      try {
        localStorage.setItem('phonecity_cart', JSON.stringify(updated))
      } catch {
        // ignore quota error
      }
      return updated
    })
  }

  const clearCart = () => {
    setCartItems([])
    try {
      localStorage.removeItem('phonecity_cart')
    } catch {
      // ignore quota error
    }
  }

  // Keep mobile browser status bar / address bar color synced with the active service theme
  useEffect(() => {
    const themeColor = repairBookingItem
      ? '#0C2D57'
      : quoteItem
        ? '#3B1178'
        : buyItem || activeTab === 'categories' || activeTab === 'account' || activeTab === 'cart' || activeTab === 'support' || activeTab === 'rewards'
          ? '#FFFFFF'
          : activeService === 'buy'
            ? '#5B0F47'
            : activeService === 'repair'
              ? '#0C2D57'
              : activeService === 'warranty'
                ? '#064E3B'
                : '#5E22B8'

    let meta = document.querySelector('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'theme-color')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', themeColor)
  }, [activeTab, activeService, quoteItem, buyItem, repairBookingItem])

  const triggerToast = (msg) => setToast(msg)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  // Sync mobile hardware/gesture Back button with tabs, service mode, brand section & modals
  const pushNavState = (patch) => {
    const current = window.history.state?.pc || {
      tab: 'home',
      service: 'sell',
      section: 'for-you',
      quoteId: null,
      quoteMode: 'sell',
      location: false,
      menu: false,
    }
    window.history.pushState({ pc: { ...current, ...patch } }, '')
  }

  const openBrandCatalog = (brand) => {
    const sectionKey = `brand-${brand.id}`
    setCategoryQuery('')
    setCategoryRepairFilter('all')
    setCategorySection(sectionKey)
    setActiveTab('categories')
    window.scrollTo({ top: 0, behavior: 'instant' })
    pushNavState({ tab: 'categories', service: activeService, section: sectionKey, quoteId: null })
  }

  // Open Categories list pre-filtered to whatever the user searched / picked from the live dropdown
  const openSearchCatalog = (queryText, targetMode, options = {}) => {
    const svc = targetMode || activeService
    const cleanQuery = (queryText || '').trim()
    const nextSection = svc === 'repair' ? 'all-repairs' : 'for-you'
    const nextRepFilter = svc === 'repair' ? options.repairFilter || 'all' : 'all'
    setActiveService(svc)
    setCategorySection(nextSection)
    setCategoryQuery(cleanQuery)
    setCategoryRepairFilter(nextRepFilter)
    setSearch('')
    setActiveTab('categories')
    window.scrollTo({ top: 0, behavior: 'instant' })
    pushNavState({ tab: 'categories', service: svc, section: nextSection, quoteId: null, fullQuoteId: null })
  }

  const clearActiveOverlays = () => {
    setQuoteItem(null)
    setBuyItem(null)
    setRepairBookingItem(null)
    setSelectedBrand(null)
    setShowLocationSheet(false)
    setShowMenu(false)
    setShowAboutModal(false)
  }

  const handleSelectService = (serviceId, openCatalogForOther = false, sourceRect = null) => {
    const hadOverlay = Boolean(quoteItem || buyItem || repairBookingItem || selectedBrand)
    const wasAllHome = isDesktopAllHome
    clearActiveOverlays()
    setIsDesktopAllHome(false)
    const resolvedTarget = serviceId === 'quote' ? 'warranty' : serviceId
    const isMajorSwitch =
      openCatalogForOther &&
      sourceRect &&
      !hadOverlay &&
      (serviceId === 'sell' || serviceId === 'buy' || serviceId === 'repair' || serviceId === 'warranty') &&
      (serviceId !== activeService || activeTab !== 'home' || wasAllHome)

    if (isMajorSwitch) {
      fxTimersRef.current.forEach(clearTimeout)
      fxTimersRef.current = []
      isSwitchingRef.current = true

      // Launch cinematic blur + flying icon from tapped card down into the brand heading letters
      setServiceTransition({
        id: Date.now(),
        service: resolvedTarget,
        from: sourceRect,
      })
      setHeadingGlow(false)
      setViewEntered(false)

      // Swap the underlying page softly while blurred so the icon targets the new heading letters
      const tSwap = setTimeout(() => {
        setActiveService(resolvedTarget)
        setActiveTab('home')
        window.scrollTo({ top: 0, behavior: 'instant' })
        pushNavState({ tab: 'home', service: serviceId, quoteId: null })
      }, 340)

      // Pulse the brand heading text right as the icon slips inside it
      const tGlow = setTimeout(() => {
        setHeadingGlow(true)
      }, 680)

      // Cascade sections in smoothly from top to bottom right after the icon hides inside the text
      const tReveal = setTimeout(() => {
        isSwitchingRef.current = false
        setViewEntered(true)
      }, 760)

      const tGlowOff = setTimeout(() => {
        setHeadingGlow(false)
      }, 1050)

      // Cleanly unmount overlay
      const tEnd = setTimeout(() => {
        setServiceTransition(null)
      }, 1120)

      fxTimersRef.current = [tSwap, tGlow, tReveal, tGlowOff, tEnd]
      return
    }

    setActiveService(serviceId)
    fxTimersRef.current.forEach(clearTimeout)
    fxTimersRef.current = []
    setServiceTransition(null)
    setViewEntered(true)
    setHeadingGlow(false)
    if (openCatalogForOther && (serviceId === 'buy' || serviceId === 'repair' || serviceId === 'sell' || serviceId === 'warranty')) {
      setActiveTab('home')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'home', service: serviceId, quoteId: null, fullQuoteId: null, buyId: null, repairId: null, location: false, menu: false })
      return
    }
    if (openCatalogForOther && serviceId === 'quote') {
      setCategorySection('for-you')
      setActiveTab('categories')
      setActiveService('sell')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'categories', service: 'sell', section: 'for-you', quoteId: null, fullQuoteId: null, buyId: null, repairId: null, location: false, menu: false })
      triggerToast('Select a device for 60s Quote')
      return
    }
    pushNavState({ service: serviceId, quoteId: null })
  }

  const trackRecentlyViewed = (item, mode) => {
    if (!item || !item.id) return
    const entry = {
      id: item.id,
      mode: mode || 'sell',
      name: item.name || item.titleEn || 'Device',
      image: item.image || '',
      priceValue:
        mode === 'buy'
          ? item.buyPriceValue || item.priceValue || 0
          : mode === 'repair'
            ? item.priceValue || item.repairPriceValue || 0
            : item.priceValue || 0,
      priceText: item.topPrice || item.repairPrice || item.buyPrice || '',
      viewedAt: Date.now(),
    }
    setRecentItems((prev) => {
      const next = [entry, ...prev.filter((r) => !(r.id === entry.id && r.mode === entry.mode))].slice(0, 20)
      try {
        localStorage.setItem('phonecity_recent_views', JSON.stringify(next))
      } catch {
        // ignore quota
      }
      return next
    })
  }

  const clearRecentlyViewed = () => {
    setRecentItems([])
    try {
      localStorage.removeItem('phonecity_recent_views')
    } catch {
      // ignore
    }
    triggerToast(lang === 'hi' ? 'हिस्ट्री साफ़ हो गई' : 'Recently viewed cleared')
  }

  const openRecentItem = (entry) => {
    if (entry.mode === 'warranty') {
      setActiveService('warranty')
      setActiveTab('categories')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'categories', service: 'warranty', quoteId: null })
      return
    }
    const pool = [...ALL_CATALOG_ITEMS, ...BUY_CATALOG_ITEMS, ...REPAIR_PARTS_CATALOG]
    const found = pool.find((i) => i.id === entry.id)
    if (found) {
      openQuote({ ...found, mode: entry.mode })
      return
    }
    openQuote({
      id: entry.id,
      name: entry.name,
      image: entry.image,
      priceValue: entry.priceValue,
      topPrice: entry.priceText,
      mode: entry.mode,
      category: entry.mode === 'repair' ? 'screen' : 'phones',
    })
  }

  const openQuote = (item) => {
    const mode = item.mode || (activeService === 'buy' ? 'buy' : activeService === 'repair' ? 'repair' : 'sell')
    trackRecentlyViewed(item, mode)
    if (
      mode === 'sell' &&
      (item.category === 'phones' || item.category === 'laptops' || item.category === 'audio')
    ) {
      setSelectedBrand(null)
      setBuyItem(null)
      setQuoteItem({ ...item, mode: 'sell' })
      pushNavState({ quoteId: null, fullQuoteId: item.id, buyId: null, location: false, menu: false })
      return
    }
    if (mode === 'buy') {
      setSelectedBrand(null)
      setQuoteItem(null)
      setRepairBookingItem(null)
      setBuyItem({ ...item, mode: 'buy' })
      pushNavState({ quoteId: null, fullQuoteId: null, buyId: item.id, repairId: null, location: false, menu: false })
      return
    }
    if (mode === 'repair') {
      setSelectedBrand(null)
      setQuoteItem(null)
      setBuyItem(null)
      setRepairBookingItem({ ...item, mode: 'repair' })
      pushNavState({ quoteId: null, fullQuoteId: null, buyId: null, repairId: item.id || 'custom', location: false, menu: false })
      return
    }
    setBuyItem(null)
    setRepairBookingItem(null)
    setSelectedBrand({ ...item, mode })
    pushNavState({ quoteId: item.id, quoteMode: mode, fullQuoteId: null, buyId: null, repairId: null, location: false, menu: false })
  }

  const handleSellSlideAction = (slide) => {
    if (slide.targetType === 'model') {
      const found = ALL_CATALOG_ITEMS.find((i) => i.id === slide.targetId)
      if (found) {
        openQuote({ ...found, mode: slide.targetMode || 'sell' })
        return
      }
    }
    if (slide.targetType === 'service') {
      handleSelectService(slide.targetMode, true)
      return
    }
    if (slide.targetType === 'categories') {
      const targetSvc = slide.targetMode || 'sell'
      const targetSec = slide.targetSection || 'for-you'
      setActiveService(targetSvc)
      setCategorySection(targetSec)
      setActiveTab('categories')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'categories', service: targetSvc, section: targetSec, quoteId: null })
    }
  }

  const handleBuySlideAction = (slide) => {
    const found = BUY_CATALOG_ITEMS.find((i) => i.id === slide.targetId)
    if (found) {
      openQuote({ ...found, mode: 'buy' })
      return
    }
    setActiveService('buy')
    selectTab('categories', 'for-you')
  }

  const handleRepairSlideAction = (slide) => {
    const found = REPAIR_PARTS_CATALOG.find((s) => s.id === slide.targetId)
    if (found) {
      openQuote({ ...found, mode: 'repair' })
      return
    }
    setActiveService('repair')
    selectTab('categories', 'for-you')
  }

  const openLocationSheet = () => {
    setShowLocationSheet(true)
    pushNavState({ location: true, menu: false })
  }

  const openMenuDrawer = () => {
    setShowMenu(true)
    pushNavState({ menu: true, location: false })
  }

  const selectTab = (tabId, nextSection) => {
    const hadOverlay = Boolean(quoteItem || buyItem || repairBookingItem || selectedBrand || showLocationSheet || showMenu || showAboutModal)
    const sectionToUse = nextSection ?? (tabId === 'categories' ? 'for-you' : categorySection)
    if (!hadOverlay && tabId === activeTab && sectionToUse === categorySection && !categoryQuery) return
    clearActiveOverlays()
    fxTimersRef.current.forEach(clearTimeout)
    fxTimersRef.current = []
    setServiceTransition(null)
    setViewEntered(true)
    setHeadingGlow(false)
    setCategoryQuery('')
    setCategoryRepairFilter('all')
    setCategorySection(sectionToUse)
    setActiveTab(tabId)
    window.scrollTo({ top: 0, behavior: 'instant' })
    pushNavState({
      tab: tabId,
      service: activeService,
      section: sectionToUse,
      quoteId: null,
      fullQuoteId: null,
      buyId: null,
      repairId: null,
      location: false,
      menu: false,
    })
  }

  const closeTopOverlay = (fallback) => {
    if (window.history.state?.pc) {
      window.history.back()
    } else {
      fallback()
    }
  }

  useEffect(() => {
    const handlePopState = (e) => {
      const s = e.state?.pc
      if (!s) {
        setActiveTab('home')
        setActiveService('sell')
        setCategorySection('for-you')
        setSelectedBrand(null)
        setQuoteItem(null)
        setBuyItem(null)
        setRepairBookingItem(null)
        setShowLocationSheet(false)
        setShowMenu(false)
        return
      }
      setActiveTab(s.tab || 'home')
      setActiveService(s.service || 'sell')
      setCategorySection(s.section || 'for-you')
      setShowLocationSheet(Boolean(s.location))
      setShowMenu(Boolean(s.menu))
      setQuoteItem(s.fullQuoteId ? [...ALL_CATALOG_ITEMS, ...BUY_CATALOG_ITEMS].find((i) => i.id === s.fullQuoteId) || null : null)
      setBuyItem(s.buyId ? BUY_CATALOG_ITEMS.find((i) => i.id === s.buyId) || null : null)
      if (!s.repairId) setRepairBookingItem(null)
      if (s.quoteId) {
        const allItems = [...ALL_CATALOG_ITEMS, ...BUY_CATALOG_ITEMS, ...REPAIR_PARTS_CATALOG]
        const found = allItems.find((item) => item.id === s.quoteId) || null
        setSelectedBrand(found ? { ...found, mode: s.quoteMode || 'sell' } : null)
      } else {
        setSelectedBrand(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const totalCartCount = cartItems.reduce((sum, c) => sum + (c.qty || 1), 0)
  const cartBadge = totalCartCount > 0 ? String(totalCartCount) : undefined

  const navItems = [
    { id: 'home', label: t.nav.home },
    { id: 'categories', label: t.nav.categories },
    { id: 'account', label: t.nav.account },
    { id: 'cart', label: t.nav.cart, badge: cartBadge },
    { id: 'support', label: t.nav.support },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-white">
      {/* Mobile Header — 100% unchanged on phones (< md) */}
      <div className="md:hidden">
        <Header
          lang={lang}
          onChangeLang={setLang}
          t={t}
          activeTab={activeTab}
          onSelectTab={selectTab}
          activeService={activeService}
          onSelectService={handleSelectService}
          location={location}
          onOpenLocation={openLocationSheet}
          onOpenMenu={openMenuDrawer}
          onOpenRewards={() => selectTab('rewards')}
          coinCount={coinCount}
          unreadCount={unreadNotifications}
          onTriggerToast={triggerToast}
          navItems={navItems}
        />
      </div>

      {/* Desktop Flipkart-Style 2-Row Header (md+ only — hidden only inside Categories browsing grid, shown on Quote/Buy/Repair & all other pages!) */}
      {(activeTab !== 'categories' || Boolean(quoteItem || buyItem || repairBookingItem)) && (
      <DesktopHeader
        lang={lang}
        onChangeLang={setLang}
        t={t}
        activeTab={activeTab}
        onSelectTab={selectTab}
        activeService={activeService}
        isQuoteOpen={Boolean(quoteItem)}
        isAllHome={isDesktopAllHome}
        onSelectHome={() => {
          clearActiveOverlays()
          fxTimersRef.current.forEach(clearTimeout)
          fxTimersRef.current = []
          setServiceTransition(null)
          setViewEntered(true)
          setHeadingGlow(false)
          setIsDesktopAllHome(true)
          setActiveTab('home')
          window.scrollTo({ top: 0, behavior: 'instant' })
          pushNavState({ tab: 'home', service: activeService, quoteId: null, fullQuoteId: null, buyId: null, repairId: null, location: false, menu: false })
        }}
        onSelectService={handleSelectService}
        location={location}
        onOpenLocation={openLocationSheet}
        onOpenNotifications={openMenuDrawer}
        onOpenRewards={() => selectTab('rewards')}
        onOpenAbout={() => setShowAboutModal(true)}
        onOpenVoice={() => setShowVoiceModal(true)}
        onOpenCamera={() => setShowCameraModal(true)}
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={(q) => openSearchCatalog(q, activeService === 'warranty' ? 'sell' : activeService)}
        onSelectSearchItem={(item) =>
          openSearchCatalog(item?.name || search, activeService === 'warranty' ? 'sell' : activeService, {
            repairFilter: item?.repairPartType || item?.category || 'all',
          })
        }
        onViewAllCategories={() => {
          selectTab('categories', 'for-you')
        }}
        coinCount={coinCount}
        cartCount={totalCartCount}
        unreadCount={unreadNotifications}
        cartBump={cartBump}
        ordersBump={ordersBump}
      />
      )}

      <div
        className={`${quoteItem ? 'hidden' : buyItem ? 'flex flex-1 flex-col lg:hidden' : 'flex flex-1 flex-col'} transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${serviceTransition
          ? 'blur-[2.5px] opacity-80'
          : activeTab === 'categories' && !viewEntered
            ? 'translate-y-4 opacity-0'
            : 'blur-0 translate-y-0 opacity-100'
          }`}
      >
        {activeTab === 'rewards' ? (
          <RewardsPage
            lang={lang}
            coinCount={coinCount}
            history={coinHistory}
            checkedInToday={checkedInToday}
            onDailyCheckIn={handleDailyCheckIn}
            onClaimReferral={handleClaimReferral}
            onBackHome={() => selectTab('home')}
            onTriggerToast={triggerToast}
          />
        ) : activeTab === 'support' ? (
          <SupportPage
            lang={lang}
            orders={orders}
            activeService={activeService}
            onBackHome={() => selectTab('home')}
            onTriggerToast={triggerToast}
          />
        ) : activeTab === 'account' ? (
          <OrdersPage
            orders={orders}
            lang={lang}
            activeService={activeService}
            onBackHome={() => selectTab('home')}
            onBrowseSell={() => selectTab('categories', activeService === 'repair' ? 'all-repairs' : 'for-you')}
            onUpdateOrder={updateOrder}
            onTriggerToast={triggerToast}
          />
        ) : activeTab === 'cart' ? (
          <CartCheckoutPage
            cartItems={cartItems}
            orders={orders}
            lang={lang}
            location={location}
            detectedLocation={detectedLocation}
            startAtCheckout={cartStartCheckout}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeFromCart}
            onOpenOrders={() => selectTab('account')}
            onOpenSupport={() => selectTab('support')}
            onViewItem={(entry) => {
              const found =
                BUY_CATALOG_ITEMS.find((i) => i.id === entry.itemId) ||
                BUY_CATALOG_ITEMS.find((i) => i.name === entry.name)
              if (found) {
                setBuyItem({ ...found, mode: 'buy' })
                pushNavState({ buyId: found.id })
              }
            }}
            onDetectedLocation={(loc) => {
              setDetectedLocation(loc)
              if (loc.displayCity) setLocation(loc.displayCity)
            }}
            onBackHome={() => {
              setCartStartCheckout(false)
              selectTab('home')
            }}
            onBrowseBuy={() => {
              setCartStartCheckout(false)
              setActiveService('buy')
              selectTab('categories', 'for-you')
            }}
            onOrderConfirmed={(orderRecord, nextDest) => {
              saveNewOrder(orderRecord)
              if (orderRecord.orderedIds?.length) {
                setCartItems((prev) => {
                  const updated = prev.filter((c) => !orderRecord.orderedIds.includes(c.id))
                  try {
                    localStorage.setItem('phonecity_cart', JSON.stringify(updated))
                  } catch {
                    // ignore quota error
                  }
                  return updated
                })
              } else {
                clearCart()
              }
              setCartStartCheckout(false)
              if (nextDest === 'orders') {
                selectTab('account')
              } else {
                setActiveService('buy')
                selectTab('home')
              }
            }}
            onTriggerToast={triggerToast}
          />
        ) : activeTab === 'categories' && activeService === 'warranty' ? (
          <WarrantyCategoriesView
            lang={lang}
            orders={orders}
            location={location}
            detectedLocation={detectedLocation}
            cartCount={totalCartCount}
            onBackHome={() => {
              setIsDesktopAllHome(true)
              selectTab('home')
            }}
            onSelectService={(svc) => handleSelectService(svc, false)}
            onOpenCart={() => {
              selectTab('cart')
              triggerToast(totalCartCount > 0 ? `${totalCartCount} item(s) in your Cart` : 'Your Cart is empty')
            }}
            onSaveOrder={(order) => saveNewOrder(order)}
            onAddPlanToCart={(entry) => {
              trackRecentlyViewed({ id: entry.itemId || entry.id, name: entry.name, image: entry.image, priceValue: entry.price }, 'warranty')
              addToCart(entry)
              setCartStartCheckout(false)
              setActiveTab('cart')
              window.scrollTo({ top: 0, behavior: 'instant' })
              pushNavState({ tab: 'cart', quoteId: null, fullQuoteId: null })
            }}
            onTriggerToast={triggerToast}
          />
        ) : activeTab === 'categories' ? (
          <CategoriesPage
            lang={lang}
            activeService={activeService}
            initialSection={categorySection}
            initialQuery={categoryQuery}
            initialRepairFilter={categoryRepairFilter}
            buyCondition={buyCondition}
            onChangeBuyCondition={setBuyCondition}
            onSelectService={(svc) => handleSelectService(svc, false)}
            onBackHome={() => {
              setIsDesktopAllHome(true)
              selectTab('home')
            }}
            onSelectItem={openQuote}
            cartCount={totalCartCount}
            onOpenCart={() => {
              selectTab('cart')
              triggerToast(totalCartCount > 0 ? `${totalCartCount} item(s) in your Cart` : 'Your Cart is empty')
            }}
          />
        ) : isDesktopAllHome && activeTab === 'home' ? (
          <>
            {/* Desktop Default Unified Home (md+ only) */}
            <DesktopHomePage
              lang={lang}
              location={location}
              onSelectService={(svc) => handleSelectService(svc, true)}
              onSelectBrand={(brand) => {
                setIsDesktopAllHome(false)
                openBrandCatalog(brand)
              }}
              onViewAllCategories={() => {
                setIsDesktopAllHome(false)
                selectTab('categories', 'for-you')
              }}
            />
            {/* Mobile Home stays 100% untouched (< md) */}
            <div className="md:hidden">
              <SellPhoneHome
                lang={lang}
                t={t}
                search={search}
                onSearchChange={setSearch}
                entered={viewEntered}
                headingGlow={headingGlow}
                onSelectBrand={openBrandCatalog}
                onSelectItem={(item) => openSearchCatalog(item?.name || search, 'sell')}
                onSearchSubmit={(q) => openSearchCatalog(q, 'sell')}
                onSlideAction={handleSellSlideAction}
                onViewAllCategories={() => {
                  setActiveService('sell')
                  selectTab('categories', 'for-you')
                }}
                onOpenVoice={() => setShowVoiceModal(true)}
                onOpenCamera={() => setShowCameraModal(true)}
                onTriggerToast={triggerToast}
              />
            </div>
            <RecentlyViewedStrip
              items={recentItems}
              lang={lang}
              onOpenItem={openRecentItem}
              onClear={clearRecentlyViewed}
              className="pb-2"
            />
            <CustomerReviewsStrip lang={lang} onTriggerToast={triggerToast} onOpenRewards={() => selectTab('rewards')} />
            <Footer t={t} location={location} />
          </>
        ) : activeService === 'buy' ? (
          <>
            <BuyPhonePage
              lang={lang}
              search={search}
              onSearchChange={setSearch}
              condition={buyCondition}
              onChangeCondition={setBuyCondition}
              entered={viewEntered}
              headingGlow={headingGlow}
              onSelectBrand={openBrandCatalog}
              onSelectItem={(item) => openSearchCatalog(item?.name || search, 'buy')}
              onSearchSubmit={(q) => openSearchCatalog(q, 'buy')}
              onSlideAction={handleBuySlideAction}
              onViewAllCategories={() => {
                setActiveService('buy')
                selectTab('categories', 'for-you')
              }}
              onOpenVoice={() => setShowVoiceModal(true)}
              onOpenCamera={() => setShowCameraModal(true)}
              onTriggerToast={triggerToast}
            />
            <RecentlyViewedStrip
              items={recentItems}
              lang={lang}
              onOpenItem={openRecentItem}
              onClear={clearRecentlyViewed}
              className="pb-2"
            />
            <CustomerReviewsStrip lang={lang} onTriggerToast={triggerToast} onOpenRewards={() => selectTab('rewards')} />
            <Footer t={t} location={location} />
          </>
        ) : activeService === 'warranty' ? (
          <>
            <WarrantyPage
              lang={lang}
              orders={orders}
              location={location}
              detectedLocation={detectedLocation}
              entered={viewEntered}
              headingGlow={headingGlow}
              onTriggerToast={triggerToast}
              onSaveOrder={(order) => saveNewOrder(order)}
              onAddPlanToCart={(entry) => {
                trackRecentlyViewed({ id: entry.itemId || entry.id, name: entry.name, image: entry.image, priceValue: entry.price }, 'warranty')
                addToCart(entry)
                setCartStartCheckout(false)
                setActiveTab('cart')
                window.scrollTo({ top: 0, behavior: 'instant' })
                pushNavState({ tab: 'cart', quoteId: null, fullQuoteId: null })
              }}
            />
            <RecentlyViewedStrip
              items={recentItems}
              lang={lang}
              onOpenItem={openRecentItem}
              onClear={clearRecentlyViewed}
              className="pb-2"
            />
            <CustomerReviewsStrip lang={lang} onTriggerToast={triggerToast} onOpenRewards={() => selectTab('rewards')} />
            <Footer t={t} location={location} />
          </>
        ) : activeService === 'repair' ? (
          <>
            <RepairPage
              lang={lang}
              search={search}
              onSearchChange={setSearch}
              entered={viewEntered}
              headingGlow={headingGlow}
              onSelectBrand={openBrandCatalog}
              onSelectItem={(item) =>
                openSearchCatalog(item?.name || search, 'repair', {
                  repairFilter: item?.repairPartType || item?.category || 'all',
                })
              }
              onSearchSubmit={(q) => openSearchCatalog(q, 'repair')}
              onSelectRepairService={(rep) => {
                const found = REPAIR_PARTS_CATALOG.find((s) => s.id === rep.id)
                openQuote(
                  found
                    ? { ...found, mode: 'repair' }
                    : {
                      id: rep.id,
                      name: lang === 'en' ? rep.nameEn : rep.nameHi,
                      partPriceText: `₹${Math.max(50, rep.priceValue - 150)}`,
                      serviceCharge: 150,
                      topPrice: rep.price,
                      repairPrice: rep.price,
                      priceValue: rep.priceValue,
                      image: rep.image,
                      popular: `${rep.time} doorstep service`,
                      mode: 'repair',
                    },
                )
              }}
              onSlideAction={handleRepairSlideAction}
              onViewAllCategories={() => {
                setActiveService('repair')
                selectTab('categories', 'for-you')
              }}
              onOpenVoice={() => setShowVoiceModal(true)}
              onOpenCamera={() => setShowCameraModal(true)}
              onTriggerToast={triggerToast}
            />
            <RecentlyViewedStrip
              items={recentItems}
              lang={lang}
              onOpenItem={openRecentItem}
              onClear={clearRecentlyViewed}
              className="pb-2"
            />
            <CustomerReviewsStrip lang={lang} onTriggerToast={triggerToast} onOpenRewards={() => selectTab('rewards')} />
            <Footer t={t} location={location} />
          </>
        ) : (
          <>
            <SellPhoneHome
              lang={lang}
              t={t}
              search={search}
              onSearchChange={setSearch}
              entered={viewEntered}
              headingGlow={headingGlow}
              onSelectBrand={openBrandCatalog}
              onSelectItem={(item) => openSearchCatalog(item?.name || search, 'sell')}
              onSearchSubmit={(q) => openSearchCatalog(q, 'sell')}
              onSlideAction={handleSellSlideAction}
              onViewAllCategories={() => {
                setActiveService('sell')
                selectTab('categories', 'for-you')
              }}
              onOpenVoice={() => setShowVoiceModal(true)}
              onOpenCamera={() => setShowCameraModal(true)}
              onTriggerToast={triggerToast}
            />
            <RecentlyViewedStrip
              items={recentItems}
              lang={lang}
              onOpenItem={openRecentItem}
              onClear={clearRecentlyViewed}
              className="pb-2"
            />
            <CustomerReviewsStrip lang={lang} onTriggerToast={triggerToast} onOpenRewards={() => selectTab('rewards')} />
            <Footer t={t} location={location} />
          </>
        )}
      </div>

      {!quoteItem && <BottomNav
        activeTab={activeTab}
        activeService={activeService}
        onSelectTab={selectTab}
        onTriggerToast={triggerToast}
        cartCount={totalCartCount}
        t={t}
      />}

      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur md:bottom-6 md:text-sm">
          {toast}
        </div>
      )}

      <QuoteModal
        item={selectedBrand}
        lang={lang}
        t={t}
        onClose={() => closeTopOverlay(() => setSelectedBrand(null))}
        onGetQuote={(chosenMode) => {
          const modeUsed = chosenMode || selectedBrand.mode
          if (
            modeUsed === 'sell' &&
            (selectedBrand.category === 'phones' ||
              selectedBrand.category === 'laptops' ||
              selectedBrand.category === 'audio')
          ) {
            const target = selectedBrand
            setSelectedBrand(null)
            setQuoteItem(target)
            pushNavState({ quoteId: null, fullQuoteId: target.id })
            return
          }
          const actionMsg =
            modeUsed === 'buy'
              ? `${selectedBrand.name} added to Cart`
              : modeUsed === 'repair'
                ? `${selectedBrand.name} repair booking started`
                : `Opening 60s quote for ${selectedBrand.name}`
          triggerToast(actionMsg)
          closeTopOverlay(() => setSelectedBrand(null))
        }}
      />

      <LocationSheet
        open={showLocationSheet}
        location={location}
        detectedLocation={detectedLocation}
        t={t}
        onSelect={(city) => {
          setLocation(city)
          setDetectedLocation(null)
          closeTopOverlay(() => setShowLocationSheet(false))
          triggerToast(`Pickup city set to ${city}`)
        }}
        onDetected={(loc) => {
          setDetectedLocation(loc)
          const label = loc.displayCity || loc.district || loc.state
          if (label) setLocation(label)
          triggerToast(`Location set to ${label}${loc.pincode ? ` (${loc.pincode})` : ''}`)
        }}
        onClose={() => closeTopOverlay(() => setShowLocationSheet(false))}
      />

      <NotificationDrawer
        open={showMenu}
        lang={lang}
        notifications={notifications}
        onClose={() => closeTopOverlay(() => setShowMenu(false))}
        onDeleteOne={deleteNotification}
        onMarkAllRead={markAllNotificationsRead}
        onClearAll={clearAllNotifications}
        onSelectNotification={(n) => {
          markNotificationRead(n.id)
          if (n.targetService) setActiveService(n.targetService)
          if (n.targetTab) {
            setActiveTab(n.targetTab)
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: n.targetTab, service: n.targetService || activeService, menu: false })
          }
          setShowMenu(false)
        }}
      />

      {/* Live Real-Time Clickable Notification Banner at top of screen */}
      {liveAlert && (
        <div
          onClick={() => {
            markNotificationRead(liveAlert.id)
            if (liveAlert.targetService) setActiveService(liveAlert.targetService)
            if (liveAlert.targetTab) {
              setActiveTab(liveAlert.targetTab)
              window.scrollTo({ top: 0, behavior: 'instant' })
              pushNavState({ tab: liveAlert.targetTab, service: liveAlert.targetService || activeService })
            }
            setLiveAlert(null)
          }}
          className="fixed inset-x-3 top-3 z-[120] mx-auto flex max-w-md cursor-pointer items-center gap-3 rounded-2xl border border-purple-200 bg-white/95 p-3 shadow-2xl backdrop-blur transition hover:shadow-[0_18px_40px_rgba(15,23,42,0.16)] active:scale-[0.98] md:inset-x-auto md:top-auto md:right-6 md:bottom-6 md:mx-0 md:w-[360px]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-lg">
            🔔
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-black text-slate-900">{liveAlert.title}</p>
            <p className="truncate text-[11px] font-medium text-slate-600">{liveAlert.body}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={(e) => {
              e.stopPropagation()
              setLiveAlert(null)
            }}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500"
          >
            ✕
          </button>
        </div>
      )}

      {/* Live Voice Search Popup (SpeechRecognition + Animated Waves) */}
      <VoiceSearchModal
        open={showVoiceModal}
        lang={lang}
        activeService={activeService}
        onClose={() => setShowVoiceModal(false)}
        onResult={(spoken) => {
          setSearch(spoken)
          if (activeService !== 'warranty') {
            openSearchCatalog(spoken, activeService)
          }
          triggerToast(`Searching: “${spoken}”`)
        }}
      />

      {/* Live Camera Scan Popup (getUserMedia + Gallery Fallback) */}
      <CameraScanModal
        open={showCameraModal}
        lang={lang}
        activeService={activeService}
        onClose={() => setShowCameraModal(false)}
        onResult={(detectedModel) => {
          setSearch(detectedModel)
          if (activeService !== 'warranty') {
            openSearchCatalog(detectedModel, activeService)
          }
          triggerToast(`Scanned: “${detectedModel}”`)
        }}
      />

      {/* About Phone City Modal (Opened from Desktop Header About Us button) */}
      <AboutUsModal
        open={showAboutModal}
        lang={lang}
        location={location}
        onClose={() => setShowAboutModal(false)}
        onNavigate={(tab) => selectTab(tab)}
      />

      {/* Cinematic blur + flying service icon transition */}
      <ServiceTransitionOverlay
        transition={serviceTransition}
        retargetTick={`${activeTab}-${activeService}`}
        lang={lang}
      />

      {/* Flipkart-style Buy Product Details Page (Multi-angle gallery, colors + stock, RAM & specs) */}
      {buyItem && (
        <ProductDetailPage
          item={buyItem}
          lang={lang}
          location={location}
          cartCount={totalCartCount}
          onClose={() => closeTopOverlay(() => setBuyItem(null))}
          onAddToCart={(entry) => addToCart(entry, { skipFly: true })}
          onBuyNow={(entry) => {
            addToCart(entry)
            setBuyItem(null)
            setCartStartCheckout(false)
            setActiveTab('cart')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'cart', buyId: null, quoteId: null, fullQuoteId: null })
          }}
          onOpenCart={() => {
            setBuyItem(null)
            setCartStartCheckout(false)
            setActiveTab('cart')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'cart', buyId: null, quoteId: null, fullQuoteId: null })
          }}
          onTriggerToast={triggerToast}
        />
      )}

      {/* 2-Step Interactive Repair Booking Flow (Searchable Brand/Model + Multi-Part + SIM Checklist + Payment!) */}
      {repairBookingItem && (
        <RepairBookingPage
          initialItem={repairBookingItem}
          lang={lang}
          location={location}
          detectedLocation={detectedLocation}
          cartCount={totalCartCount}
          onClose={() => closeTopOverlay(() => setRepairBookingItem(null))}
          onAddToCart={(entry) => {
            addToCart(entry)
          }}
          onOpenCart={() => {
            setRepairBookingItem(null)
            setCartStartCheckout(false)
            setActiveTab('cart')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'cart', repairId: null, buyId: null, quoteId: null, fullQuoteId: null })
          }}
          onConfirmOrder={(order) => {
            saveNewOrder(order)
            triggerToast(`Repair ${order.refId} booked! ${order.pickupDateText}`)
            setRepairBookingItem(null)
            setActiveTab('account')
            setActiveService('repair')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'account', service: 'repair', repairId: null, quoteId: null, fullQuoteId: null })
          }}
          onTriggerToast={triggerToast}
        />
      )}

      {/* Global Desktop Flying Item -> Navbar Cart / Orders Animation */}
      {navFly && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-[130] flex items-center justify-center rounded-2xl border-2 bg-white p-2 will-change-transform ${
            navFly.target === 'orders'
              ? 'border-sky-400 shadow-[0_20px_48px_rgba(14,165,233,0.45)]'
              : 'border-rose-400 shadow-[0_20px_48px_rgba(244,63,94,0.45)]'
          }`}
          style={{
            width: `${navFly.size}px`,
            height: `${navFly.size}px`,
            transform: navFly.go
              ? `translate3d(${navFly.endX}px, ${navFly.endY}px, 0) scale(0.18) rotate(-10deg)`
              : `translate3d(${navFly.startX}px, ${navFly.startY}px, 0) scale(1) rotate(0deg)`,
            opacity: navFly.go ? 0.3 : 1,
            transition: navFly.go
              ? 'transform 700ms cubic-bezier(0.32, 0.04, 0.25, 1), opacity 700ms ease-in'
              : 'none',
          }}
        >
          <img src={navFly.src} alt="" className="h-full w-full object-contain mix-blend-multiply" />
        </div>
      )}

      {/* Full-Screen Interactive Sell Quote Calculator (Phones + Laptops + Earbuds!) */}
      {quoteItem && quoteItem.category === 'phones' && (
        <QuotePage
          item={quoteItem}
          location={location}
          detectedLocation={detectedLocation}
          onClose={() => closeTopOverlay(() => setQuoteItem(null))}
          onConfirmBooking={(order) => {
            saveNewOrder(order)
            triggerToast(`Order ${order.refId} placed! Assigned: ${order.pickupDateText}`)
            setQuoteItem(null)
            setActiveTab('account')
            setActiveService('sell')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'account', service: 'sell', quoteId: null, fullQuoteId: null })
          }}
        />
      )}
      {quoteItem && (quoteItem.category === 'laptops' || quoteItem.category === 'audio') && (
        <DeviceQuoteFlow
          item={quoteItem}
          detectedLocation={detectedLocation}
          onClose={() => closeTopOverlay(() => setQuoteItem(null))}
          onConfirmBooking={(order) => {
            saveNewOrder(order)
            triggerToast(`Order ${order.refId} placed! Assigned: ${order.pickupDateText}`)
            setQuoteItem(null)
            setActiveTab('account')
            setActiveService('sell')
            window.scrollTo({ top: 0, behavior: 'instant' })
            pushNavState({ tab: 'account', service: 'sell', quoteId: null, fullQuoteId: null })
          }}
        />
      )}
    </div>
  )
}

function App() {
  const [isAdmin, setIsAdmin] = useState(checkIsAdminRoute)

  useEffect(() => {
    const sync = () => setIsAdmin(checkIsAdminRoute())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  if (isAdmin) {
    return (
      <AdminApp
        onExitStore={() => {
          window.history.pushState({}, '', '/')
          setIsAdmin(false)
          window.scrollTo({ top: 0, behavior: 'instant' })
        }}
      />
    )
  }

  return <StoreApp />
}

export default App
