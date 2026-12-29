import { useEffect, useRef, useState } from 'react'
import { UI_TEXT } from './data/homeData'
import {
  ALL_CATALOG_ITEMS,
  BUY_CATALOG_ITEMS,
} from './data/catalogData'
import { REPAIR_PARTS_CATALOG } from './data/repairCatalogData'
import { Header } from './components/layout/Header'
import { BottomNav } from './components/layout/BottomNav'
import { Footer } from './components/layout/Footer'
import { QuoteModal } from './components/modals/QuoteModal'
import { LocationSheet } from './components/modals/LocationSheet'
import { MenuDrawer } from './components/modals/MenuDrawer'
import { SellPhoneHome } from './pages/sell-phone/SellPhoneHome'
import { BuyPhonePage } from './pages/buy-phone/BuyPhonePage'
import { ProductDetailPage } from './pages/buy-phone/ProductDetailPage'
import { RepairPage } from './pages/repair/RepairPage'
import { RepairBookingPage } from './pages/repair/RepairBookingPage'
import { WarrantyPage } from './pages/warranty/WarrantyPage'
import { QuotePage } from './pages/quote/QuotePage'
import { DeviceQuoteFlow } from './pages/quote/DeviceQuoteFlow'
import { CategoriesPage } from './pages/categories/CategoriesPage'
import { OrdersPage } from './pages/orders/OrdersPage'
import { CartCheckoutPage } from './pages/cart/CartCheckoutPage'
import { SupportPage } from './pages/support/SupportPage'
import { detectCurrentLocation } from './data/indiaLocations'
import { ServiceTransitionOverlay } from './components/common/ServiceTransitionOverlay'

function App() {
  const [lang, setLang] = useState('en')
  const [location, setLocation] = useState('Delhi NCR')
  const [detectedLocation, setDetectedLocation] = useState(null)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('home')
  const [activeService, setActiveService] = useState('sell')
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
  const [showLocationSheet, setShowLocationSheet] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [viewEntered, setViewEntered] = useState(true)
  const [serviceTransition, setServiceTransition] = useState(null)
  const [headingGlow, setHeadingGlow] = useState(false)
  const fxTimersRef = useRef([])
  const isSwitchingRef = useRef(false)

  const t = UI_TEXT[lang]

  useEffect(() => {
    return () => {
      fxTimersRef.current.forEach(clearTimeout)
    }
  }, [])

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
  }

  useEffect(() => {
    if (isSwitchingRef.current) return
    setViewEntered(false)
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setViewEntered(true))
    })
    return () => cancelAnimationFrame(id)
  }, [activeTab, activeService])

  const addToCart = (entry) => {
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
        : buyItem || activeTab === 'categories' || activeTab === 'account' || activeTab === 'cart' || activeTab === 'support'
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

  const handleSelectService = (serviceId, openCatalogForOther = false, sourceRect = null) => {
    const resolvedTarget = serviceId === 'quote' ? 'warranty' : serviceId
    const isMajorSwitch =
      openCatalogForOther &&
      sourceRect &&
      (serviceId === 'sell' || serviceId === 'buy' || serviceId === 'repair' || serviceId === 'warranty') &&
      (serviceId !== activeService || activeTab !== 'home')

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
    if (openCatalogForOther && (serviceId === 'buy' || serviceId === 'repair' || serviceId === 'sell' || serviceId === 'warranty')) {
      setActiveTab('home')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'home', service: serviceId, quoteId: null })
      return
    }
    if (openCatalogForOther && serviceId === 'quote') {
      setCategorySection('for-you')
      setActiveTab('categories')
      setActiveService('sell')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'categories', service: 'sell', section: 'for-you', quoteId: null })
      triggerToast('Select a device for 60s Quote')
      return
    }
    pushNavState({ service: serviceId, quoteId: null })
  }

  const openQuote = (item) => {
    const mode = item.mode || (activeService === 'buy' ? 'buy' : activeService === 'repair' ? 'repair' : 'sell')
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
    const sectionToUse = nextSection ?? (tabId === 'categories' ? 'for-you' : categorySection)
    if (tabId === activeTab && sectionToUse === categorySection && !categoryQuery) return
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
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-white">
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
        onTriggerToast={triggerToast}
        navItems={navItems}
      />

      <div
        className={`flex flex-1 flex-col transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${serviceTransition
          ? 'blur-[2.5px] opacity-80'
          : activeTab === 'categories' && !viewEntered
            ? 'translate-y-4 opacity-0'
            : 'blur-0 translate-y-0 opacity-100'
          }`}
      >
        {activeTab === 'support' ? (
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
            onSelectItem={openQuote}
            cartCount={totalCartCount}
            onOpenCart={() => {
              selectTab('cart')
              triggerToast(totalCartCount > 0 ? `${totalCartCount} item(s) in your Cart` : 'Your Cart is empty')
            }}
          />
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
              onTriggerToast={triggerToast}
            />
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
              onAddPlanToCart={(entry) => {
                addToCart(entry)
                setCartStartCheckout(false)
                setActiveTab('cart')
                window.scrollTo({ top: 0, behavior: 'instant' })
                pushNavState({ tab: 'cart', quoteId: null, fullQuoteId: null })
              }}
            />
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
              onTriggerToast={triggerToast}
            />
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
              onTriggerToast={triggerToast}
            />
            <Footer t={t} location={location} />
          </>
        )}
      </div>

      <BottomNav
        activeTab={activeTab}
        activeService={activeService}
        onSelectTab={selectTab}
        onTriggerToast={triggerToast}
        cartCount={totalCartCount}
        t={t}
      />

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

      <MenuDrawer
        open={showMenu}
        t={t}
        onClose={() => closeTopOverlay(() => setShowMenu(false))}
        onSelectItem={(item) => {
          closeTopOverlay(() => setShowMenu(false))
          triggerToast(item)
        }}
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
          onAddToCart={(entry) => addToCart(entry)}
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

export default App
