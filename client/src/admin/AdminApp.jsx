import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import logoMascotImg from '../assets/logo-mascot.png'
import {
  ADMIN_AUTO_LOGS_KEY,
  ADMIN_AUTO_RULES_KEY,
  ADMIN_CATALOG_KEY,
  ADMIN_COUPONS_KEY,
  ADMIN_PLANS_KEY,
  ADMIN_REVIEWS_KEY,
  ADMIN_SESSION_KEY,
  ADMIN_SETTINGS_KEY,
  ADMIN_TEAM_KEY,
  ADMIN_TICKETS_KEY,
  LIVE_COINS_KEY,
  createSimulatedOrder,
  loadAdminState,
  persistClaimUpdate,
  persistOrderUpdate,
  playAdminChime,
  pushLiveCustomerNotification,
  readJSON,
  resetAllAdminDemoData,
  writeJSON,
} from './adminStore'
import { AdminLogin } from './AdminLogin'
import { AdminOverview } from './AdminOverview'
import { InvoiceModal, RejectConfirmModal } from './AdminInvoiceModal'
import {
  AutomationSection,
  CatalogSection,
  CustomersSection,
  OffersSection,
  OrderDetailDrawer,
  OrdersSection,
  SettingsSection,
  SupportReviewsSection,
  TeamSection,
  WarrantySection,
  WorkTodaySection,
} from './AdminSections'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'work-today', label: 'Work Today', icon: '✅', badgeKey: 'todayTasks' },
  { id: 'orders', label: 'Orders', icon: '📦', badgeKey: 'activeOrders' },
  { id: 'warranty', label: 'Warranty & Claims', icon: '🛡️', badgeKey: 'pendingClaims' },
  { id: 'catalog', label: 'Inventory & Pricing', icon: '📱' },
  { id: 'team', label: 'Staff & Dispatch', icon: '🚴' },
  { id: 'customers', label: 'Users & Activity', icon: '👥' },
  { id: 'support', label: 'Support & Reviews', icon: '💬', badgeKey: 'openTickets' },
  { id: 'offers', label: 'Offers & Coins', icon: '🎟️' },
  { id: 'automation', label: 'Automation', icon: '🤖' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
]

export function AdminApp({ onExitStore }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  const [data, setData] = useState(() => loadAdminState())
  const [activeNav, setActiveNav] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [invoiceOrderId, setInvoiceOrderId] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [globalSearch, setGlobalSearch] = useState('')
  const [showNotifs, setShowNotifs] = useState(false)
  const [autoPilot, setAutoPilot] = useState(() => data.settings?.autoPilotEnabled !== false)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const notify = useCallback((msg, tone = 'dark') => {
    setToast({ msg, tone })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(null), 3200)
  }, [])

  const appendLog = useCallback((icon, text, tone = 'violet') => {
    const entry = {
      id: `lg-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      icon,
      text,
      time: 'Just now',
      tone,
    }
    setData((prev) => {
      const nextLogs = [entry, ...prev.autoLogs].slice(0, 25)
      writeJSON(ADMIN_AUTO_LOGS_KEY, nextLogs)
      return { ...prev, autoLogs: nextLogs }
    })
  }, [])

  // Live background Auto-Pilot pulse while logged in
  useEffect(() => {
    if (!session || !autoPilot) return undefined
    const samples = [
      ['🤖', 'Auto-Pilot verified active South Delhi pickup zone slots', 'emerald'],
      ['🔄', 'Synced live customer orders & PC-WAR warranty registry', 'sky'],
      ['🛡️', 'Scanned pending claims for instant under-₹2,500 approval', 'violet'],
      ['🪙', 'Verified loyalty coin ledger across completed orders', 'amber'],
    ]
    const id = setInterval(() => {
      const pick = samples[Math.floor(Math.random() * samples.length)]
      appendLog(pick[0], pick[1], pick[2])
    }, 24000)
    return () => clearInterval(id)
  }, [session, autoPilot, appendLog])

  const handleLogin = (adminUser) => {
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUser))
    setSession(adminUser)
    setData(loadAdminState())
    notify(`Welcome back, ${adminUser.name}!`, 'emerald')
  }

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY)
    setSession(null)
    setSelectedOrderId(null)
  }

  const handleUpdateOrder = (refId, patch, toastMsg) => {
    persistOrderUpdate(refId, patch)
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.refId === refId ? { ...o, ...patch, isFresh: false } : o)),
    }))
    const order = data.orders.find((o) => o.refId === refId)
    if (patch.status === 'completed') {
      pushLiveCustomerNotification({
        type: 'order',
        title: `Order ${refId} Completed ✓`,
        body: `${order?.itemName || 'Your order'} is complete. Thank you for choosing Phone City!`,
        targetTab: 'account',
        targetService: order?.orderType || 'sell',
      })
      appendLog('🔔', `Notified customer for completed order #${refId}`, 'emerald')
    } else if (patch.status === 'cancelled') {
      pushLiveCustomerNotification({
        type: 'order',
        title: `Order ${refId} Cancelled`,
        body: `Your order for ${order?.itemName || 'your device'} has been cancelled.`,
        targetTab: 'account',
        targetService: order?.orderType || 'sell',
      })
      appendLog('✕', `Cancelled order #${refId}`, 'rose')
    } else if (patch.assignedTo) {
      pushLiveCustomerNotification({
        type: 'order',
        title: `Executive Assigned • ${refId}`,
        body: `${patch.assignedTo} has been assigned to your ${order?.orderType || ''} order.`,
        targetTab: 'account',
        targetService: order?.orderType || 'sell',
      })
      appendLog('🤖', `Assigned ${patch.assignedTo} to #${refId}`, 'violet')
    }
    if (toastMsg) notify(toastMsg, 'emerald')
  }

  const handleConfirmOrder = (refId) => {
    const order = data.orders.find((o) => o.refId === refId)
    if (!order) return
    const avail = data.team.filter((m) => m.status === 'available')
    const needsExec = !order.assignedTo || order.assignedTo === 'Unassigned'
    const exec =
      order.orderType === 'warranty'
        ? 'Auto System'
        : needsExec
          ? avail[Math.floor(Math.random() * Math.max(1, avail.length))]?.name || 'Rahul Kumar'
          : order.assignedTo
    const nextStage =
      order.orderType === 'warranty'
        ? 'code_issued'
        : order.orderType === 'buy'
          ? 'quality_checked'
          : order.orderType === 'repair'
            ? 'executive_assigned'
            : 'executive_assigned'
    const patch = {
      status: 'scheduled',
      stage: nextStage,
      assignedTo: exec,
      adminConfirmed: true,
      isFresh: false,
    }
    persistOrderUpdate(refId, patch)
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.refId === refId ? { ...o, ...patch } : o)),
    }))
    pushLiveCustomerNotification({
      type: 'order',
      title: `Order #${refId} Confirmed ✓`,
      body: `${order.itemName} confirmed! Assigned to ${exec}.`,
      targetTab: 'account',
      targetService: order.orderType || 'sell',
    })
    appendLog('✓', `Confirmed order #${refId} (${order.itemName}) → ${exec}`, 'emerald')
    notify(`Order #${refId} confirmed & assigned to ${exec}!`, 'emerald')
  }

  const handleSimulateOrder = () => {
    const fresh = createSimulatedOrder(data.team)
    setData((prev) => ({ ...prev, orders: [fresh, ...prev.orders] }))
    playAdminChime()
    pushLiveCustomerNotification({
      type: 'order',
      title: `New ${fresh.orderType.toUpperCase()} Order #${fresh.refId}`,
      body: `${fresh.itemName} scheduled with ${fresh.assignedTo}.`,
      targetTab: 'account',
      targetService: fresh.orderType,
    })
    appendLog('⚡', `Live simulated ${fresh.orderType} order #${fresh.refId} (${fresh.customer.area})`, 'amber')
    notify(`New Live Order: #${fresh.refId} — ${fresh.itemName}`, 'amber')
  }

  const handleAutoAssignAll = () => {
    const avail = data.team.filter((m) => m.status === 'available')
    if (avail.length === 0) {
      notify('No executives currently available.', 'rose')
      return
    }
    let idx = 0
    let count = 0
    const nextOrders = data.orders.map((o) => {
      if (o.status === 'scheduled' && (!o.assignedTo || o.assignedTo === 'Unassigned')) {
        const exec = avail[idx % avail.length].name
        idx += 1
        count += 1
        persistOrderUpdate(o.refId, { assignedTo: exec })
        return { ...o, assignedTo: exec }
      }
      return o
    })
    if (count === 0) {
      const target = data.orders.find((o) => o.status === 'scheduled')
      if (target) {
        const exec = avail[Math.floor(Math.random() * avail.length)].name
        handleUpdateOrder(target.refId, { assignedTo: exec }, `Re-balanced #${target.refId} → ${exec}`)
        return
      }
    }
    setData((prev) => ({ ...prev, orders: nextOrders }))
    appendLog('🤖', `Auto-balanced ${count} pending orders across ${avail.length} available staff`, 'violet')
    notify(`Auto-assigned ${count} orders cleanly!`, 'emerald')
  }

  const requestRejectOrder = (refId, actionLabel = 'Reject') => {
    const order = data.orders.find((o) => o.refId === refId)
    if (!order) return
    setRejectTarget({
      kind: 'order',
      refId,
      title: `${order.itemName} • ${order.customer?.name || 'Customer'}`,
      actionLabel,
    })
  }

  const requestRejectClaim = (claimId) => {
    const claim = data.claims.find((c) => c.claimId === claimId)
    if (!claim) return
    setRejectTarget({
      kind: 'claim',
      refId: claimId,
      title: `${claim.deviceName} (${claim.code}) • ${claim.customerName}`,
      actionLabel: 'Reject',
    })
  }

  const handleConfirmRejectModal = (reason) => {
    if (!rejectTarget) return
    if (rejectTarget.kind === 'order') {
      const refId = rejectTarget.refId
      const order = data.orders.find((o) => o.refId === refId)
      const patch = { status: 'cancelled', stage: 'cancelled', rejectReason: reason, isFresh: false }
      persistOrderUpdate(refId, patch)
      setData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.refId === refId ? { ...o, ...patch } : o)),
      }))
      pushLiveCustomerNotification({
        type: 'order',
        title: `Order #${refId} Rejected / Cancelled`,
        body: `${order?.itemName || 'Your order'} cancelled. Reason: ${reason}`,
        targetTab: 'account',
        targetService: order?.orderType || 'sell',
      })
      appendLog('✕', `Rejected #${refId} — Reason: ${reason}`, 'rose')
      notify(`Order #${refId} rejected with reason sent!`, 'rose')
    } else if (rejectTarget.kind === 'claim') {
      const claimId = rejectTarget.refId
      persistClaimUpdate(claimId, 'rejected')
      setData((prev) => ({
        ...prev,
        claims: prev.claims.map((c) => (c.claimId === claimId ? { ...c, statusKey: 'rejected', rejectReason: reason } : c)),
      }))
      pushLiveCustomerNotification({
        type: 'warranty',
        title: `Warranty Claim #${claimId} Rejected`,
        body: `Reason: ${reason}`,
        targetTab: 'home',
        targetService: 'warranty',
      })
      appendLog('✕', `Rejected claim #${claimId} — Reason: ${reason}`, 'rose')
      notify(`Claim #${claimId} rejected with reason sent!`, 'rose')
    }
    setRejectTarget(null)
  }

  const handleUpdateClaim = (claimId, statusKey) => {
    if (statusKey === 'rejected') {
      requestRejectClaim(claimId)
      return
    }
    persistClaimUpdate(claimId, statusKey)
    setData((prev) => ({
      ...prev,
      claims: prev.claims.map((c) => (c.claimId === claimId ? { ...c, statusKey } : c)),
    }))
    pushLiveCustomerNotification({
      type: 'warranty',
      title: `Warranty Claim ${statusKey.toUpperCase()}`,
      body: `Claim ${claimId} has been updated to "${statusKey}".`,
      targetTab: 'home',
      targetService: 'warranty',
    })
    appendLog('🛡️', `Claim #${claimId} marked ${statusKey}`, 'emerald')
    notify(`Claim ${claimId} updated → ${statusKey}`, 'emerald')
  }

  const handleIssuePlan = ({ deviceName, owner, planName, price }) => {
    const code = `PC-WAR-${Math.floor(1000 + Math.random() * 8999)}`
    const plan = {
      code,
      deviceName,
      planName,
      owner,
      price,
      validTill: '31 Dec 2027',
      status: 'active',
    }
    setData((prev) => {
      const next = [plan, ...prev.plans]
      writeJSON(ADMIN_PLANS_KEY, next.filter((p) => !p.isLive))
      return { ...prev, plans: next }
    })
    appendLog('🛡️', `Issued warranty code ${code} for ${owner} (${deviceName})`, 'emerald')
    notify(`Issued ${code}!`, 'emerald')
  }

  const handleUpdateCatalogItem = (id, patch) => {
    setData((prev) => {
      const next = prev.catalog.map((c) => (c.id === id ? { ...c, ...patch } : c))
      writeJSON(ADMIN_CATALOG_KEY, next)
      return { ...prev, catalog: next }
    })
  }

  const handleAddCatalogItem = (item) => {
    setData((prev) => {
      const next = [item, ...prev.catalog]
      writeJSON(ADMIN_CATALOG_KEY, next)
      return { ...prev, catalog: next }
    })
    notify(`Added ${item.name} to catalog!`, 'emerald')
  }

  const handleToggleStaffStatus = (id) => {
    const cycle = { available: 'on-visit', 'on-visit': 'break', break: 'available' }
    setData((prev) => {
      const next = prev.team.map((m) => (m.id === id ? { ...m, status: cycle[m.status] || 'available' } : m))
      writeJSON(ADMIN_TEAM_KEY, next)
      return { ...prev, team: next }
    })
  }

  const handleRewardCoins = (customerName) => {
    const current = Number(readJSON(LIVE_COINS_KEY, 12)) || 0
    writeJSON(LIVE_COINS_KEY, current + 10)
    pushLiveCustomerNotification({
      type: 'promo',
      title: '+10 Phone City Coins Credited! 🪙',
      body: `Bonus loyalty reward added for ${customerName}.`,
      targetTab: 'rewards',
    })
    appendLog('🪙', `Awarded +10 Coins to ${customerName}`, 'amber')
    notify(`+10 Coins sent to ${customerName}!`, 'amber')
  }

  const handleUpdateTicket = (id, status, msg) => {
    setData((prev) => {
      const next = prev.tickets.map((t) => (t.id === id ? { ...t, status } : t))
      writeJSON(ADMIN_TICKETS_KEY, next)
      return { ...prev, tickets: next }
    })
    notify(msg, 'emerald')
  }

  const handleToggleReview = (id) => {
    setData((prev) => {
      const next = prev.reviews.map((r) =>
        r.id === id ? { ...r, status: r.status === 'published' ? 'pending' : 'published' } : r,
      )
      writeJSON(ADMIN_REVIEWS_KEY, next)
      return { ...prev, reviews: next }
    })
  }

  const handleToggleCoupon = (id) => {
    setData((prev) => {
      const next = prev.coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
      writeJSON(ADMIN_COUPONS_KEY, next)
      return { ...prev, coupons: next }
    })
  }

  const handleAddCoupon = (cp) => {
    setData((prev) => {
      const next = [cp, ...prev.coupons]
      writeJSON(ADMIN_COUPONS_KEY, next)
      return { ...prev, coupons: next }
    })
    notify(`Coupon ${cp.code} created!`, 'emerald')
  }

  const handleToggleRule = (id) => {
    setData((prev) => {
      const next = prev.autoRules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
      writeJSON(ADMIN_AUTO_RULES_KEY, next)
      return { ...prev, autoRules: next }
    })
  }

  const handleSaveSettings = (nextSettings) => {
    writeJSON(ADMIN_SETTINGS_KEY, nextSettings)
    setData((prev) => ({ ...prev, settings: nextSettings }))
    notify('Store settings saved!', 'emerald')
  }

  const handleSendCustomerNotification = ({ target, title, body }) => {
    pushLiveCustomerNotification({
      type: target === 'promo' ? 'promo' : target === 'warranty' ? 'warranty' : 'order',
      title,
      body,
      targetTab: target === 'warranty' ? 'home' : 'account',
      targetService: target === 'warranty' ? 'warranty' : target === 'repair' ? 'repair' : 'sell',
    })
    appendLog('🔔', `Sent alert "${title}" → ${target === 'all' ? 'All Customers' : target}`, 'amber')
    notify(`Notification sent live: ${title}`, 'emerald')
  }

  const handleResetDemo = () => {
    resetAllAdminDemoData()
    setData(loadAdminState())
    notify('Demo data reset to fresh defaults!', 'amber')
  }

  const badges = useMemo(() => ({
    todayTasks: data.orders.filter((o) => o.status === 'pending' || o.status === 'scheduled').length,
    activeOrders: data.orders.filter((o) => o.status === 'pending' || o.status === 'scheduled').length,
    pendingClaims: data.claims.filter((c) => c.statusKey === 'pending' || c.statusKey === 'checking').length,
    openTickets: data.tickets.filter((t) => t.status !== 'resolved').length,
  }), [data])

  const selectedOrder = data.orders.find((o) => o.refId === selectedOrderId) || null
  const invoiceOrder = data.orders.find((o) => o.refId === invoiceOrderId) || null
  const activeMeta = NAV_ITEMS.find((n) => n.id === activeNav) || NAV_ITEMS[0]

  if (!session) {
    return <AdminLogin onSuccess={handleLogin} onBackToStore={onExitStore} />
  }

  const navigate = (id) => {
    setActiveNav(id)
    setSidebarOpen(false)
    setShowNotifs(false)
  }

  return (
    <div className="flex min-h-screen w-full bg-[#FAF9F6] text-slate-900">
      <style>{`
        @keyframes pcAdminFade {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .pc-admin-fade { animation: pcAdminFade 220ms ease-out; }
      `}</style>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-stone-900/20 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar — Soft Light Golden-Cream Style */}
      <aside
        className={`fixed top-0 left-0 z-50 flex h-screen flex-col border-r border-[#EAE0C8] bg-[#FCF7EA] text-[#5B4E37] shadow-[4px_0_24px_rgba(140,105,30,0.05)] transition-all duration-200 lg:sticky lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-[78px]' : 'w-[248px]'}`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#EFE6D2] px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8D8B5] bg-white shadow-[0_2px_6px_rgba(140,105,30,0.06)]">
              <img src={logoMascotImg} alt="Phone City" className="h-7 w-7 object-contain" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-[14.5px] font-bold text-[#3D2E12]">Phone City</p>
                <p className="truncate text-[10px] font-semibold tracking-[0.12em] text-[#A2813B] uppercase">
                  Admin Console
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E8D8B5] bg-white/80 text-xs text-[#7D6432] hover:bg-white hover:text-[#3D2E12] lg:flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id
            const badge = item.badgeKey ? badges[item.badgeKey] : 0
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${
                  active
                    ? 'border border-[#E8D5A8] bg-white font-semibold text-[#4A350B] shadow-[0_2px_10px_rgba(140,105,30,0.08)]'
                    : 'border border-transparent font-medium text-[#6B5D44] hover:bg-[#F5ECD4]/75 hover:text-[#3D2E12]'
                }`}
              >
                {active && (
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#C89B3C]" />
                )}
                <span className={`shrink-0 text-[15px] ${active ? 'opacity-100' : 'opacity-75 grayscale-[20%]'}`}>
                  {item.icon}
                </span>
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!collapsed && badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'border border-[#E5C989] bg-[#F7E9C4] text-[#5C410C]'
                        : 'bg-[#EFE3C4]/80 text-[#6F541E]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom Profile & Logout */}
        <div className="border-t border-[#EFE6D2] p-3">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-[#EAE0C8] bg-white/80 px-3 py-2 shadow-[0_1px_4px_rgba(140,105,30,0.04)]">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DFC178] bg-[#F5E4B8] text-[12px] font-bold text-[#5C410C]">
                {session.name?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#3D2E12]">{session.name}</p>
                <p className="truncate text-[10.5px] font-medium text-[#8D733F]">{session.role}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E8D8B5] bg-white/90 py-2 text-[12px] font-semibold text-[#6B5426] shadow-[0_1px_3px_rgba(140,105,30,0.04)] transition hover:bg-white hover:text-[#3D2E12]"
          >
            <span>⏻</span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] backdrop-blur lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-700 lg:hidden"
            >
              ☰
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[15.5px] font-bold text-slate-900 sm:text-[17px]">
                {activeMeta.label}
              </h1>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Phone City HQ • Saidulajaib Ext, South Delhi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Search */}
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value)
                if (e.target.value && activeNav !== 'orders') setActiveNav('orders')
              }}
              placeholder="Search orders, IMEI..."
              className="hidden h-9 w-48 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none md:block lg:w-60"
            />

            {/* Auto-Pilot Status */}
            <button
              type="button"
              onClick={() => {
                setAutoPilot((v) => !v)
                notify(!autoPilot ? 'Auto-Pilot resumed!' : 'Auto-Pilot paused', 'dark')
              }}
              className={`hidden cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 sm:inline-flex ${
                autoPilot
                  ? 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70'
                  : 'bg-slate-100 text-slate-500 ring-slate-200/70'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${autoPilot ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
              Auto-Pilot
            </button>

            {/* Quick Simulate Order */}
            <button
              type="button"
              onClick={handleSimulateOrder}
              className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-3 py-2 text-[11.5px] font-semibold text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.1)] transition hover:bg-[#F1DDA8] active:scale-95"
            >
              + <span className="hidden sm:inline">Simulate</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifs((v) => !v)}
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:bg-[#FCF7EA]"
              >
                🔔
                {data.autoLogs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#C89B3C]" />
                )}
              </button>
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                    <span className="text-[12px] font-bold text-slate-900">Activity Feed</span>
                    <button type="button" onClick={() => setShowNotifs(false)} className="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-700">
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 space-y-1 overflow-y-auto p-2">
                    {data.autoLogs.slice(0, 6).map((lg) => (
                      <div key={lg.id} className="rounded-xl bg-slate-50/80 px-3 py-2 text-[11.5px]">
                        <p className="font-medium text-slate-700">{lg.icon} {lg.text}</p>
                        <p className="mt-0.5 text-[10px] font-medium text-slate-400">{lg.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Exit to Customer Store */}
            <button
              type="button"
              onClick={onExitStore}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:bg-slate-50"
            >
              ↗ <span className="hidden sm:inline">Live Store</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main key={activeNav} className="pc-admin-fade flex-1 p-4 lg:p-6">
          {activeNav === 'overview' && (
            <AdminOverview
              state={data}
              onNavigate={navigate}
              onSelectOrder={setSelectedOrderId}
              onConfirmOrder={handleConfirmOrder}
              onQuickApproveClaim={(id) => handleUpdateClaim(id, 'approved')}
              onSendNotification={handleSendCustomerNotification}
              onRewardCoins={handleRewardCoins}
            />
          )}

          {activeNav === 'work-today' && (
            <WorkTodaySection
              orders={data.orders}
              onSelectOrder={setSelectedOrderId}
              onConfirmOrder={handleConfirmOrder}
              onUpdateOrder={handleUpdateOrder}
            />
          )}

          {activeNav === 'orders' && (
            <OrdersSection
              orders={data.orders}
              team={data.team}
              globalSearch={globalSearch}
              onSelectOrder={setSelectedOrderId}
              onUpdateOrder={handleUpdateOrder}
              onConfirmOrder={handleConfirmOrder}
              onRequestRejectOrder={requestRejectOrder}
              onOpenInvoice={setInvoiceOrderId}
              onAutoAssignAll={handleAutoAssignAll}
              onSimulateOrder={handleSimulateOrder}
            />
          )}

          {activeNav === 'warranty' && (
            <WarrantySection
              claims={data.claims}
              plans={data.plans}
              onUpdateClaim={handleUpdateClaim}
              onIssuePlan={handleIssuePlan}
            />
          )}

          {activeNav === 'catalog' && (
            <CatalogSection
              catalog={data.catalog}
              onUpdateCatalogItem={handleUpdateCatalogItem}
              onAddCatalogItem={handleAddCatalogItem}
              onSendOfferAlert={(payload) => {
                handleSendCustomerNotification(payload)
                playAdminChime()
              }}
            />
          )}

          {activeNav === 'team' && (
            <TeamSection
              team={data.team}
              onToggleStaffStatus={handleToggleStaffStatus}
              onAutoAssignAll={handleAutoAssignAll}
            />
          )}

          {activeNav === 'customers' && (
            <CustomersSection
              orders={data.orders}
              users={data.users}
              onRewardCoins={handleRewardCoins}
              onSendUserAlert={(payload) => {
                handleSendCustomerNotification(payload)
                playAdminChime()
              }}
            />
          )}

          {activeNav === 'support' && (
            <SupportReviewsSection
              tickets={data.tickets}
              reviews={data.reviews}
              onUpdateTicket={handleUpdateTicket}
              onToggleReview={handleToggleReview}
            />
          )}

          {activeNav === 'offers' && (
            <OffersSection
              coupons={data.coupons}
              onToggleCoupon={handleToggleCoupon}
              onAddCoupon={handleAddCoupon}
            />
          )}

          {activeNav === 'automation' && (
            <AutomationSection
              autoRules={data.autoRules}
              autoLogs={data.autoLogs}
              autoPilot={autoPilot}
              onToggleAutoPilot={() => setAutoPilot((v) => !v)}
              onToggleRule={handleToggleRule}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsSection
              settings={data.settings}
              orders={data.orders}
              onSaveSettings={handleSaveSettings}
              onSimulateOrder={handleSimulateOrder}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>
      </div>

      {/* Centered Order Details Popup */}
      <OrderDetailDrawer
        order={selectedOrder}
        team={data.team}
        onClose={() => setSelectedOrderId(null)}
        onUpdateOrder={handleUpdateOrder}
        onConfirmOrder={handleConfirmOrder}
        onRequestRejectOrder={requestRejectOrder}
        onOpenInvoice={setInvoiceOrderId}
      />

      {/* Professional GST Invoice / Bill Modal */}
      <InvoiceModal
        order={invoiceOrder}
        settings={data.settings}
        onClose={() => setInvoiceOrderId(null)}
      />

      {/* 2-Step Reject / Cancel Safety Modal (Reason Required) */}
      <RejectConfirmModal
        target={rejectTarget}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleConfirmRejectModal}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed right-5 bottom-5 z-[120] rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-[12.5px] font-semibold text-slate-900 shadow-[0_12px_32px_rgba(15,23,42,0.14)] transition ${
            toast.tone === 'emerald'
              ? 'border-l-4 border-l-emerald-500'
              : toast.tone === 'amber'
                ? 'border-l-4 border-l-amber-500'
                : toast.tone === 'rose'
                  ? 'border-l-4 border-l-rose-500'
                  : 'border-l-4 border-l-[#C89B3C]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}
