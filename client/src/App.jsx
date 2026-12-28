import { useEffect, useState } from 'react'
import { UI_TEXT } from './data/homeData'
import {
  ALL_CATALOG_ITEMS,
  BUY_CATALOG_ITEMS,
  REPAIR_SERVICES,
} from './data/catalogData'
import { Header } from './components/layout/Header'
import { BottomNav } from './components/layout/BottomNav'
import { Footer } from './components/layout/Footer'
import { QuoteModal } from './components/modals/QuoteModal'
import { LocationSheet } from './components/modals/LocationSheet'
import { MenuDrawer } from './components/modals/MenuDrawer'
import { SellPhoneHome } from './pages/sell-phone/SellPhoneHome'
import { BuyPhonePage } from './pages/buy-phone/BuyPhonePage'
import { CategoriesPage } from './pages/categories/CategoriesPage'

function App() {
  const [lang, setLang] = useState('en')
  const [location, setLocation] = useState('Delhi NCR')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('home')
  const [activeService, setActiveService] = useState('sell')
  const [categorySection, setCategorySection] = useState('for-you')
  const [buyCondition, setBuyCondition] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [showLocationSheet, setShowLocationSheet] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [viewEntered, setViewEntered] = useState(true)

  const t = UI_TEXT[lang]

  useEffect(() => {
    setViewEntered(false)
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setViewEntered(true))
    })
    return () => cancelAnimationFrame(id)
  }, [activeTab, activeService])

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
    setCategorySection(sectionKey)
    setActiveTab('categories')
    window.scrollTo({ top: 0, behavior: 'instant' })
    pushNavState({ tab: 'categories', service: activeService, section: sectionKey, quoteId: null })
  }

  const handleSelectService = (serviceId, openCatalogForOther = false) => {
    setActiveService(serviceId)
    if (openCatalogForOther && serviceId === 'buy') {
      setActiveTab('home')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'home', service: 'buy', quoteId: null })
      return
    }
    if (openCatalogForOther && serviceId === 'repair') {
      setCategorySection('for-you')
      setActiveTab('categories')
      window.scrollTo({ top: 0, behavior: 'instant' })
      pushNavState({ tab: 'categories', service: 'repair', section: 'for-you', quoteId: null })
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
    if (openCatalogForOther && serviceId === 'sell') {
      setActiveTab('home')
      pushNavState({ tab: 'home', service: 'sell', quoteId: null })
      return
    }
    pushNavState({ service: serviceId, quoteId: null })
  }

  const openQuote = (item) => {
    const mode = item.mode || (activeService === 'buy' ? 'buy' : activeService === 'repair' ? 'repair' : 'sell')
    setSelectedBrand({ ...item, mode })
    pushNavState({ quoteId: item.id, quoteMode: mode, location: false, menu: false })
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
    if (tabId === activeTab && sectionToUse === categorySection) return
    setCategorySection(sectionToUse)
    setActiveTab(tabId)
    window.scrollTo({ top: 0, behavior: 'instant' })
    pushNavState({
      tab: tabId,
      service: activeService,
      section: sectionToUse,
      quoteId: null,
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
        setShowLocationSheet(false)
        setShowMenu(false)
        return
      }
      setActiveTab(s.tab || 'home')
      setActiveService(s.service || 'sell')
      setCategorySection(s.section || 'for-you')
      setShowLocationSheet(Boolean(s.location))
      setShowMenu(Boolean(s.menu))
      if (s.quoteId) {
        const allItems = [...ALL_CATALOG_ITEMS, ...BUY_CATALOG_ITEMS, ...REPAIR_SERVICES]
        const found = allItems.find((item) => item.id === s.quoteId) || null
        setSelectedBrand(found ? { ...found, mode: s.quoteMode || 'sell' } : null)
      } else {
        setSelectedBrand(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navItems = [
    { id: 'home', label: t.nav.home },
    { id: 'categories', label: t.nav.categories },
    { id: 'account', label: t.nav.account },
    { id: 'cart', label: t.nav.cart, badge: '2' },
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
        className={`flex flex-1 flex-col transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          viewEntered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-[0.98] opacity-0'
        }`}
      >
      {activeTab === 'categories' ? (
        <CategoriesPage
          lang={lang}
          activeService={activeService}
          initialSection={categorySection}
          buyCondition={buyCondition}
          onChangeBuyCondition={setBuyCondition}
          onSelectService={(svc) => handleSelectService(svc, false)}
          onSelectItem={openQuote}
          onOpenCart={() => {
            selectTab('cart')
            triggerToast('2 items in your Cart')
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
            onSelectBrand={openBrandCatalog}
            onSlideAction={handleBuySlideAction}
            onViewAllCategories={() => {
              setActiveService('buy')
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
            onSelectBrand={openBrandCatalog}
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
        t={t}
        onSelect={(city) => {
          setLocation(city)
          closeTopOverlay(() => setShowLocationSheet(false))
          triggerToast(`Pickup city set to ${city}`)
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
    </div>
  )
}

export default App
