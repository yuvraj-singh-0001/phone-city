import { useMemo, useState } from 'react'
import { formatINR, formatShortTime } from './adminStore'
import { AnimatedNumber, KpiCard, RevenueTrendChart, ServiceMixDonut } from './AdminCharts'

const STATUS_BADGE = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-300/80',
  scheduled: 'bg-[#FCF7EA] text-[#5C410C] ring-[#E5C989]',
  completed: 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70',
  cancelled: 'bg-rose-50/70 text-rose-700 ring-rose-200/70',
}

const STATUS_TEXT = {
  pending: 'Pending Confirm',
  scheduled: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const NOTIF_TEMPLATES = [
  { label: 'Order Packed', title: 'Your Order is Packed!', body: 'Quality check complete. Dispatch starting shortly from hub.' },
  { label: 'On the Road', title: 'Executive On The Way', body: 'Our partner has left the hub and is arriving in your slot.' },
  { label: 'Repair Ready', title: 'Repair Completed ✓', body: 'Your device passed final testing and is ready for handover.' },
  { label: 'Offer Alert', title: 'Extra ₹1,500 UPI Offer', body: 'Complete your booking today with instant UPI discount!' },
]

export function AdminOverview({
  state,
  onNavigate,
  onSelectOrder,
  onConfirmOrder,
  onQuickApproveClaim,
  onSendNotification,
}) {
  const { orders, claims, autoLogs, reviews, tickets, users = [] } = state
  const [earningsFilter, setEarningsFilter] = useState('all')
  const [userCardFilter, setUserCardFilter] = useState('all') // 'all' | 'customers' | 'browsing'
  const [totalOrderFilter, setTotalOrderFilter] = useState('all')
  const [notifTarget, setNotifTarget] = useState('all')
  const [notifTitle, setNotifTitle] = useState('Your Order is Packed!')
  const [notifBody, setNotifBody] = useState('Quality check complete. Dispatch starting shortly from hub.')

  // Non-cancelled orders for earnings & subtotals
  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled'),
    [orders],
  )

  const subtotals = useMemo(() => {
    const sums = { all: 0, buy: 0, sell: 0, repair: 0, warranty: 0 }
    const counts = { all: 0, buy: 0, sell: 0, repair: 0, warranty: 0 }
    for (const o of validOrders) {
      const amt = Number(o.finalPrice) || 0
      const k = o.orderType === 'buy' || o.orderType === 'sell' || o.orderType === 'repair' || o.orderType === 'warranty' ? o.orderType : 'sell'
      sums.all += amt
      counts.all += 1
      sums[k] += amt
      counts[k] += 1
    }
    return { sums, counts }
  }, [validOrders])

  // Separate Users vs Customers Calculation (e.g. 25 Total Users, 8 Customers Ordered, 17 Browsing)
  const userStats = useMemo(() => {
    const customerMobiles = new Set()
    orders.forEach((o) => {
      if (o.customer?.mobile) customerMobiles.add(o.customer.mobile)
      else if (o.customer?.name) customerMobiles.add(o.customer.name)
    })
    const browsingUsers = users.filter((u) => !customerMobiles.has(u.mobile) && !customerMobiles.has(u.name))
    const customersCount = customerMobiles.size
    const browsingCount = browsingUsers.length
    const totalCount = customersCount + browsingCount
    return { totalCount, customersCount, browsingCount }
  }, [orders, users])

  // Today Orders (created within last 24h)
  const todayStats = useMemo(() => {
    const cutoff = Date.now() - 24 * 3600 * 1000
    const list = orders.filter((o) => {
      const ts = new Date(o.createdAt || 0).getTime()
      return ts >= cutoff
    })
    return {
      total: list.length,
      pending: list.filter((o) => o.status === 'pending').length,
    }
  }, [orders])

  // Total Orders count by dropdown
  const allOrderCounts = useMemo(() => ({
    all: orders.length,
    sell: orders.filter((o) => o.orderType === 'sell').length,
    buy: orders.filter((o) => o.orderType === 'buy').length,
    repair: orders.filter((o) => o.orderType === 'repair').length,
    warranty: orders.filter((o) => o.orderType === 'warranty').length,
    pending: orders.filter((o) => o.status === 'pending').length,
  }), [orders])

  const openTickets = useMemo(
    () => tickets.filter((t) => t.status !== 'resolved').length,
    [tickets],
  )
  const pendingClaims = useMemo(
    () => claims.filter((c) => c.statusKey === 'pending' || c.statusKey === 'checking'),
    [claims],
  )
  const avgRating = useMemo(() => {
    if (!reviews?.length) return 4.8
    return reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / reviews.length
  }, [reviews])

  const liveOrdersSum = orders.filter((o) => !o.isDemo).reduce((s, o) => s + (o.finalPrice || 0), 0)
  const recentOrders = orders.slice(0, 6)
  const sentNotifLogs = autoLogs.filter((lg) => lg.icon === '🔔').slice(0, 3)

  const handleSend = (e) => {
    e.preventDefault()
    if (!notifTitle.trim() || !notifBody.trim()) return
    onSendNotification?.({
      target: notifTarget,
      title: notifTitle.trim(),
      body: notifBody.trim(),
    })
  }

  return (
    <div className="space-y-5">
      {/* 5 Main Overview KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* 1. Total Earnings (Dropdown: All / Buy / Sell / Repair / Warranty) */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#EAE0C8] bg-gradient-to-br from-white via-white to-[#FCF7EA] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_rgba(140,105,30,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFC178]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#7A6027]">Total Earnings</span>
            <select
              value={earningsFilter}
              onChange={(e) => setEarningsFilter(e.target.value)}
              className="h-7 cursor-pointer rounded-lg border border-[#E5C989] bg-white px-1.5 text-[11px] font-semibold text-[#5C410C] focus:border-[#C89B3C] focus:outline-none"
            >
              <option value="all">All</option>
              <option value="buy">Buy</option>
              <option value="sell">Sell</option>
              <option value="repair">Repair</option>
              <option value="warranty">Warranty</option>
            </select>
          </div>
          <div className="mt-2.5 text-[25px] leading-tight font-bold tracking-tight text-slate-900">
            <AnimatedNumber value={subtotals.sums[earningsFilter]} prefix="₹" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="rounded-full bg-[#F7E9C4]/80 px-2 py-0.5 font-semibold text-[#5C410C] ring-1 ring-[#E5C989]/70">
              {earningsFilter === 'all' ? 'Total' : earningsFilter.charAt(0).toUpperCase() + earningsFilter.slice(1)}
            </span>
            <span className="font-medium text-slate-400">{subtotals.counts[earningsFilter]} orders</span>
          </div>
        </div>

        {/* 2. Total Users vs Customers (Dropdown: All Users / Customers / Browsing) */}
        <div
          onClick={() => onNavigate('customers')}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFC178]"
        >
          <div className="flex items-start justify-between gap-2" onClick={(e) => e.stopPropagation()}>
            <span className="text-[12px] font-semibold text-slate-500">Total Users</span>
            <select
              value={userCardFilter}
              onChange={(e) => setUserCardFilter(e.target.value)}
              className="h-7 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-semibold text-slate-700 focus:border-[#C89B3C] focus:outline-none"
            >
              <option value="all">All Users</option>
              <option value="customers">Customers</option>
              <option value="browsing">Browsing</option>
            </select>
          </div>
          <div className="mt-2.5 text-[25px] leading-tight font-bold tracking-tight text-slate-900">
            <AnimatedNumber
              value={
                userCardFilter === 'customers'
                  ? userStats.customersCount
                  : userCardFilter === 'browsing'
                    ? userStats.browsingCount
                    : userStats.totalCount
              }
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
            <span className="rounded-full bg-emerald-50/80 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
              Customers: {userStats.customersCount}
            </span>
            <span className="truncate font-medium text-slate-400">
              of {userStats.totalCount}
            </span>
          </div>
        </div>

        {/* 3. Today Orders (Click opens Work Today!) */}
        <button
          type="button"
          onClick={() => onNavigate('work-today')}
          className="flex w-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFC178]"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-semibold text-slate-500">Today Orders</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8D8B5] bg-[#FCF7EA] text-xs">
              📅
            </span>
          </div>
          <div className="mt-2.5 text-[25px] leading-tight font-bold tracking-tight text-slate-900">
            <AnimatedNumber value={todayStats.total} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200/70">
              {todayStats.pending} pending
            </span>
            <span className="truncate font-medium text-slate-400">Work Today →</span>
          </div>
        </button>

        {/* 4. Total Orders (Dropdown: All / Sell / Buy / Repair / Warranty) */}
        <div
          onClick={() => onNavigate('orders')}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFC178]"
        >
          <div className="flex items-start justify-between gap-2" onClick={(e) => e.stopPropagation()}>
            <span className="text-[12px] font-semibold text-slate-500">Total Orders</span>
            <select
              value={totalOrderFilter}
              onChange={(e) => setTotalOrderFilter(e.target.value)}
              className="h-7 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-semibold text-slate-700 focus:border-[#C89B3C] focus:outline-none"
            >
              <option value="all">All</option>
              <option value="sell">Sell</option>
              <option value="buy">Buy</option>
              <option value="repair">Repair</option>
              <option value="warranty">Warranty</option>
            </select>
          </div>
          <div className="mt-2.5 text-[25px] leading-tight font-bold tracking-tight text-slate-900">
            <AnimatedNumber value={allOrderCounts[totalOrderFilter]} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200/70">
              {allOrderCounts.pending} pending
            </span>
            <span className="truncate font-medium text-slate-400">All-time</span>
          </div>
        </div>

        {/* 5. Support */}
        <KpiCard
          title="Support"
          value={openTickets}
          trend={`${tickets.length} total`}
          sub="Open tickets"
          icon="💬"
          onClick={() => onNavigate('support')}
        />
      </div>

      {/* Charts Row (Revenue & Orders Trend + Service Mix) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RevenueTrendChart liveOrderTotal={liveOrdersSum} />
        </div>
        <div className="xl:col-span-4">
          <ServiceMixDonut orders={orders} />
        </div>
      </div>

      {/* Operational Split: Recent Orders + Send Notification & Quick Claims */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Recent Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)] xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h3 className="text-[14.5px] font-bold text-slate-900">Recent Orders</h3>
              <p className="text-[11px] font-medium text-slate-500">
                Confirm pending orders directly or click row for details
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-[12px]">
              <thead className="bg-slate-50/70 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2">Order / Device</th>
                  <th className="px-3 py-2">City</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((o) => (
                  <tr
                    key={o.refId}
                    onClick={() => onSelectOrder(o.refId)}
                    className={`cursor-pointer transition hover:bg-[#FCF7EA]/50 ${o.isFresh ? 'bg-[#FCF7EA]/70' : ''}`}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{o.itemName}</span>
                        {!o.isDemo && (
                          <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                            LIVE
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] font-medium text-slate-400">
                        {o.refId} • {o.customer?.name || 'Customer'} • {formatShortTime(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-600">
                      {o.customer?.district || o.customer?.area || 'Delhi'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${STATUS_BADGE[o.status] || STATUS_BADGE.pending}`}>
                        {o.status === 'pending' && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
                        {STATUS_TEXT[o.status] || 'Pending Confirm'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(o.finalPrice)}
                    </td>
                    <td className="px-4 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                      {o.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => onConfirmOrder(o.refId)}
                          className="cursor-pointer rounded-md border border-[#E5C989] bg-[#F7E9C4] px-2 py-1 text-[10.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
                        >
                          ✓ Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectOrder(o.refId)}
                          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Open
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Stack: Send Notification + Quick Claims */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-2xl border border-[#EAE0C8] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(140,105,30,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C89B3C]" />
                <h3 className="text-[14.5px] font-bold text-slate-900">Send Notification</h3>
              </div>
              <span className="rounded-full border border-[#E8D8B5] bg-[#FCF7EA] px-2.5 py-0.5 text-[10px] font-semibold text-[#6B5426]">
                Syncs Live Bell
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {NOTIF_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setNotifTitle(tpl.title)
                    setNotifBody(tpl.body)
                  }}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-semibold text-slate-600 transition hover:border-[#E5C989] hover:bg-[#FCF7EA] hover:text-[#5C410C]"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  value={notifTarget}
                  onChange={(e) => setNotifTarget(e.target.value)}
                  className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-[11.5px] font-semibold text-slate-700 focus:border-[#C89B3C] focus:outline-none"
                >
                  <option value="all">All Users</option>
                  <option value="active">Active Orders</option>
                  <option value="repair">Repair Queue</option>
                  <option value="warranty">Warranty Users</option>
                  <option value="promo">Offers / Promo</option>
                </select>
                <input
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="Alert heading..."
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-[12px] font-semibold text-slate-800 focus:border-[#C89B3C] focus:bg-white focus:outline-none sm:col-span-2"
                />
              </div>
              <textarea
                rows={2}
                required
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                placeholder="Write notification message for users..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12px] font-medium text-slate-800 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] py-2 text-[12.5px] font-semibold text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.08)] transition hover:bg-[#F1DDA8] active:scale-[0.99]"
              >
                Send Notification Now →
              </button>
            </form>

            {sentNotifLogs.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                {sentNotifLogs.slice(0, 2).map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/80 px-2.5 py-1.5 text-[11px]">
                    <span className="truncate font-medium text-slate-700">{log.text}</span>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">{log.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <h3 className="text-[14.5px] font-bold text-slate-900">Quick Claim Approvals</h3>
              <button
                type="button"
                onClick={() => onNavigate('warranty')}
                className="cursor-pointer text-[11.5px] font-semibold text-slate-600 hover:text-slate-900 hover:underline"
              >
                Manage All
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {pendingClaims.length === 0 ? (
                <p className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-4 text-center text-[12px] font-semibold text-slate-600">
                  ✓ All warranty claims cleared!
                </p>
              ) : (
                pendingClaims.slice(0, 3).map((cl) => (
                  <div
                    key={cl.claimId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-slate-900">
                        {cl.deviceName} • <span className="font-mono text-slate-600">{cl.code}</span>
                      </p>
                      <p className="truncate text-[10.5px] font-medium text-slate-500">
                        {cl.issue} • Est {formatINR(cl.estCost)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickApproveClaim(cl.claimId)}
                      className="shrink-0 cursor-pointer rounded-lg border border-[#E5C989] bg-[#F7E9C4] px-2.5 py-1 text-[10.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
                    >
                      Approve
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Snapshot */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[14.5px] font-bold text-slate-900">
              Customer Reviews ({avgRating.toFixed(1)} ★)
            </h3>
            <p className="text-[11px] font-medium text-slate-500">
              Latest feedback across Sell, Buy, Repair &amp; Warranty
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Reviews →
          </button>
        </div>
        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {reviews.slice(0, 4).map((rv) => (
            <div key={rv.id} className="rounded-xl border border-slate-200/70 bg-[#FAF9F6] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-slate-900">{rv.name}</span>
                <span className="rounded-full border border-[#E8D8B5] bg-[#FCF7EA] px-2 py-0.5 text-[10px] font-semibold text-[#5C410C]">
                  {rv.service}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-semibold text-[#C89B3C]">
                {'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}
              </p>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug font-medium text-slate-600">
                “{rv.comment}”
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
