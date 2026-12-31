import { useMemo, useState } from 'react'
import { formatINR, formatShortTime } from './adminStore'

const TYPE_BADGE = {
  sell: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  buy: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  repair: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  warranty: 'bg-slate-100 text-slate-700 ring-slate-200/80',
}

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

const STAGE_TEXT = {
  quote_locked: '1. Quote Locked',
  order_placed: '1. New Order',
  booked: '1. Booked',
  payment_done: '1. Paid',
  executive_assigned: '2. Confirmed',
  quality_checked: '2. Packed / QC',
  out_for_delivery: '3. On the Road',
  doorstep_check: '3. On the Road',
  in_progress: '3. Repairing',
  testing: '3. Testing',
  code_issued: '2. Code Issued',
  completed: 'Done',
}

const CLAIM_BADGE = {
  pending: 'bg-amber-50/70 text-amber-700 ring-amber-200/70',
  checking: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  approved: 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70',
  confirmed: 'bg-[#F7E9C4] text-[#5C410C] ring-[#E5C989]',
  rejected: 'bg-rose-50/70 text-rose-700 ring-rose-200/70',
}

const STOCK_BADGE = {
  'in-stock': 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70',
  low: 'bg-amber-50/70 text-amber-700 ring-amber-200/70',
  out: 'bg-rose-50/70 text-rose-700 ring-rose-200/70',
}

const STAFF_BADGE = {
  available: 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70',
  'on-visit': 'bg-slate-100 text-slate-700 ring-slate-200/80',
  break: 'bg-amber-50/70 text-amber-700 ring-amber-200/70',
}

const STAGES_BY_TYPE = {
  sell: ['quote_locked', 'executive_assigned', 'doorstep_check', 'completed'],
  buy: ['order_placed', 'quality_checked', 'out_for_delivery', 'completed'],
  repair: ['booked', 'in_progress', 'testing', 'completed'],
  warranty: ['payment_done', 'code_issued', 'completed'],
}

// ─── 1. ORDERS SECTION + SLIDE-OVER DETAIL DRAWER ─────────────────────────────
export function OrdersSection({
  orders,
  team,
  globalSearch,
  onSelectOrder,
  onUpdateOrder,
  onConfirmOrder,
  onRequestRejectOrder,
  onOpenInvoice,
  onAutoAssignAll,
  onSimulateOrder,
}) {
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [localSearch, setLocalSearch] = useState('')

  const effectiveQuery = (localSearch || globalSearch || '').trim().toLowerCase()

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (typeFilter !== 'all' && o.orderType !== typeFilter) return false
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      if (!effectiveQuery) return true
      const hay = `${o.refId} ${o.itemName} ${o.variantLabel || ''} ${o.customer?.name || ''} ${o.customer?.mobile || ''} ${o.assignedTo || ''}`.toLowerCase()
      return hay.includes(effectiveQuery)
    })
  }, [orders, typeFilter, statusFilter, effectiveQuery])

  const counts = useMemo(() => ({
    all: orders.length,
    sell: orders.filter((o) => o.orderType === 'sell').length,
    buy: orders.filter((o) => o.orderType === 'buy').length,
    repair: orders.filter((o) => o.orderType === 'repair').length,
    warranty: orders.filter((o) => o.orderType === 'warranty').length,
  }), [orders])

  const statusCounts = useMemo(() => ({
    all: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    scheduled: orders.filter((o) => o.status === 'scheduled').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  }), [orders])

  return (
    <div className="space-y-4">
      {/* Step-by-Step Confirmation Status Pills (Easy to Understand!) */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EAE0C8] bg-[#FCF7EA]/70 p-3 shadow-[0_1px_2px_rgba(140,105,30,0.04)]">
        {[
          ['all', 'All Orders', statusCounts.all, 'bg-white text-slate-700'],
          ['pending', 'Pending Confirm', statusCounts.pending, 'bg-amber-50 text-amber-800'],
          ['scheduled', 'Confirmed & Active', statusCounts.scheduled, 'bg-[#F7E9C4] text-[#5C410C]'],
          ['completed', 'Completed', statusCounts.completed, 'bg-emerald-50 text-emerald-700'],
          ['cancelled', 'Cancelled', statusCounts.cancelled, 'bg-rose-50 text-rose-700'],
        ].map(([key, label, cnt, activeTone]) => {
          const isActive = statusFilter === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition ${
                isActive
                  ? `border-[#DFC178] shadow-[0_2px_8px_rgba(140,105,30,0.1)] ${activeTone}`
                  : 'border-transparent bg-white/75 text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {key === 'pending' && statusCounts.pending > 0 && (
                <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              )}
              {label}
              <span className="ml-1.5 rounded-full bg-black/5 px-1.5 py-0.5 text-[10.5px] font-bold">
                {cnt}
              </span>
            </button>
          )
        })}
      </div>

      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['all', 'All', counts.all],
            ['sell', 'Sell', counts.sell],
            ['buy', 'Buy', counts.buy],
            ['repair', 'Repair', counts.repair],
            ['warranty', 'Warranty', counts.warranty],
          ].map(([key, label, cnt]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTypeFilter(key)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                typeFilter === key
                  ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.08)]'
                  : 'border-transparent bg-slate-100/80 text-slate-600 hover:bg-[#FCF7EA] hover:text-[#5C410C]'
              }`}
            >
              {label} <span className={`ml-1 ${typeFilter === key ? 'text-[#8C6A20]' : 'text-slate-400'}`}>{cnt}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter ID, phone, name..."
            className="h-9 w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
          />

          <button
            type="button"
            onClick={onAutoAssignAll}
            className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Auto-Assign
          </button>

          <button
            type="button"
            onClick={onSimulateOrder}
            className="h-9 cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-3 text-[12px] font-semibold text-[#5C410C] shadow-[0_1px_3px_rgba(140,105,30,0.08)] transition hover:bg-[#F1DDA8]"
          >
            + Simulate New
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12.5px]">
            <thead className="bg-slate-50 text-[10.5px] font-extrabold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Order &amp; Device</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Assigned Executive</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[13px] font-bold text-slate-400">
                    No matching orders found. Try clearing filters or click <span className="text-amber-600">+ Simulate</span>.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr
                    key={o.refId}
                    onClick={() => onSelectOrder(o.refId)}
                    className={`cursor-pointer transition hover:bg-violet-50/40 ${o.isFresh ? 'bg-amber-50/50' : ''}`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900">{o.itemName}</span>
                        {!o.isDemo && (
                          <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-black text-emerald-700">
                            LIVE
                          </span>
                        )}
                        {o.isFresh && (
                          <span className="rounded-full bg-amber-200 px-1.5 py-0.5 text-[9px] font-black text-amber-900">
                            NEW
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                        {o.refId} • {o.variantLabel || 'Standard'} • {formatShortTime(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-slate-800">{o.customer?.name || 'Customer'}</p>
                      <p className="text-[11px] font-medium text-slate-400">
                        {o.customer?.area || 'Sector 62'}{o.customer?.district ? `, ${o.customer.district}` : ''} • {o.customer?.mobile || '—'}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold capitalize ring-1 ${TYPE_BADGE[o.orderType] || TYPE_BADGE.sell}`}>
                        {o.orderType || 'sell'}
                      </span>
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={o.assignedTo || 'Unassigned'}
                        onChange={(e) => onUpdateOrder(o.refId, { assignedTo: e.target.value }, `Assigned ${o.refId} to ${e.target.value}`)}
                        className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11.5px] font-bold text-slate-700 focus:border-violet-500 focus:outline-none"
                      >
                        <option value="Unassigned">Unassigned</option>
                        <option value="Auto System">Auto System</option>
                        {team.map((m) => (
                          <option key={m.id} value={m.name}>{m.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={
                          o.status === 'pending'
                            ? 'pending'
                            : o.status === 'completed'
                              ? 'completed'
                              : o.status === 'cancelled'
                                ? 'cancelled'
                                : o.stage === 'out_for_delivery' || o.stage === 'doorstep_check' || o.stage === 'in_progress'
                                  ? 'on_road'
                                  : o.stage === 'quality_checked'
                                    ? 'packed'
                                    : 'confirmed'
                        }
                        onChange={(e) => {
                          const v = e.target.value
                          if (v === 'confirmed' && o.status === 'pending') {
                            onConfirmOrder(o.refId)
                          } else if (v === 'pending') {
                            onUpdateOrder(o.refId, { status: 'pending', stage: 'order_placed' }, `#${o.refId} moved to Pending Confirm`)
                          } else if (v === 'confirmed') {
                            onUpdateOrder(o.refId, { status: 'scheduled', stage: 'executive_assigned' }, `#${o.refId} marked Confirmed`)
                          } else if (v === 'packed') {
                            onUpdateOrder(o.refId, { status: 'scheduled', stage: 'quality_checked' }, `#${o.refId} marked Packed / QC`)
                          } else if (v === 'on_road') {
                            onUpdateOrder(o.refId, { status: 'scheduled', stage: o.orderType === 'repair' ? 'in_progress' : 'out_for_delivery' }, `#${o.refId} marked On the Road`)
                          } else if (v === 'completed') {
                            onUpdateOrder(o.refId, { status: 'completed', stage: 'completed' }, `#${o.refId} marked Completed!`)
                          } else if (v === 'cancelled') {
                            onRequestRejectOrder?.(o.refId, 'Cancel')
                          }
                        }}
                        aria-label={`Update status for ${o.refId}`}
                        className={`h-8 cursor-pointer rounded-full border px-2.5 text-[11px] font-semibold focus:outline-none ${
                          o.status === 'pending'
                            ? 'border-amber-300/80 bg-amber-50 text-amber-800'
                            : o.status === 'completed'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : o.status === 'cancelled'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : 'border-[#E5C989] bg-[#FCF7EA] text-[#5C410C]'
                        }`}
                      >
                        <option value="pending">Pending Confirm</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="packed">Packed / QC</option>
                        <option value="on_road">On the Road</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(o.finalPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        {o.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onConfirmOrder(o.refId)}
                            className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#F7E9C4] px-2.5 py-1 text-[11px] font-semibold text-[#5C410C] shadow-[0_1px_2px_rgba(140,105,30,0.08)] transition hover:bg-[#F1DDA8]"
                          >
                            ✓ Confirm
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenInvoice?.(o.refId)}
                          className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-1 text-[11px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]"
                          title="Download / Print Bill"
                        >
                          Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectOrder(o.refId)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#E5C989] hover:bg-[#FCF7EA] hover:text-[#5C410C]"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export function OrderDetailDrawer({
  order,
  team,
  onClose,
  onUpdateOrder,
  onConfirmOrder,
  onRequestRejectOrder,
  onOpenInvoice,
}) {
  if (!order) return null
  const stages = STAGES_BY_TYPE[order.orderType] || STAGES_BY_TYPE.sell
  const stageIdx = Math.max(0, stages.indexOf(order.stage || stages[0]))

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-stone-900/35 p-3 backdrop-blur-[2px] sm:p-5" onClick={onClose}>
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#EAE0C8] bg-white shadow-[0_24px_64px_rgba(15,23,42,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Warm Modal Header */}
        <div className="flex items-start justify-between border-b border-[#EFE6D2] bg-gradient-to-r from-[#FCF7EA] via-white to-white px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-[#E5C989] bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#5C410C]">
                #{order.refId}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold capitalize text-slate-700">
                {order.orderType} Order
              </span>
              {!order.isDemo && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                  LIVE
                </span>
              )}
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ring-1 ${STATUS_BADGE[order.status] || STATUS_BADGE.pending}`}>
                {order.status === 'pending' && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
                {STATUS_TEXT[order.status] || order.status}
              </span>
            </div>
            <h3 className="mt-1.5 text-[20px] font-bold leading-snug text-slate-900">{order.itemName}</h3>
            <p className="text-[12px] font-medium text-slate-500">{order.variantLabel || 'Standard Variant'} • {formatShortTime(order.createdAt)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-lg font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            ×
          </button>
        </div>

        {/* Spacious 2-Column Popup Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {order.status === 'pending' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5C989] bg-[#FCF7EA] p-4 shadow-[0_2px_10px_rgba(140,105,30,0.06)]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                  <p className="text-[13px] font-bold text-[#5C410C]">
                    New Order — Confirmation Pending
                  </p>
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#7A6027]">
                  Confirm karte hi executive auto-assign hoga aur customer ko live notification jayega.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onConfirmOrder(order.refId)}
                  className="cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] px-4 py-2 text-[12px] font-bold text-[#4A350B] shadow-sm transition hover:bg-[#F0DCA6]"
                >
                  ✓ Confirm Order
                </button>
                <button
                  type="button"
                  onClick={() => onRequestRejectOrder?.(order.refId, 'Reject')}
                  className="cursor-pointer rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-rose-700 hover:bg-rose-50"
                >
                  Reject
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Left Column: Customer & Verification */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200/80 bg-[#FAF9F6] p-4">
                <p className="text-[10.5px] font-bold tracking-wide text-slate-400 uppercase">Order Amount</p>
                <div className="mt-1 flex items-baseline justify-between">
                  <p className="text-[26px] font-bold text-slate-900 tabular-nums">{formatINR(order.finalPrice)}</p>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold uppercase text-slate-600">
                    {order.payoutMethod || 'UPI'}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 p-4 text-[12.5px]">
                <p className="mb-2 text-[10.5px] font-bold tracking-wide text-slate-400 uppercase">
                  Customer &amp; Delivery Location
                </p>
                <p className="text-[14px] font-bold text-slate-900">{order.customer?.name || 'Customer'}</p>
                <p className="mt-0.5 font-semibold text-[#6B5426]">+91 {order.customer?.mobile || '—'}</p>
                {order.customer?.email && <p className="text-slate-500">{order.customer.email}</p>}
                <p className="mt-2.5 font-medium leading-relaxed text-slate-700">
                  {order.customer?.area || 'Sector 62'}, {order.customer?.district || 'Noida'}, {order.customer?.state || 'Uttar Pradesh'} — {order.customer?.pincode || '201309'}
                </p>
                <p className="mt-2 inline-flex rounded-lg bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  Slot: {order.pickupDateText || 'Scheduled'}
                </p>
              </div>
            </div>

            {/* Right Column: Progress, Staff & Verification */}
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-[10.5px] font-bold tracking-wide text-slate-500 uppercase">
                  Order Progress Steps (Click to Update)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {stages.map((st, idx) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        const nextStatus = st === 'completed' ? 'completed' : idx === 0 && order.status === 'pending' ? 'pending' : 'scheduled'
                        onUpdateOrder(order.refId, { stage: st, status: nextStatus }, `${order.refId} moved to ${STAGE_TEXT[st] || st}`)
                      }}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-[11px] font-semibold transition ${
                        idx <= stageIdx
                          ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-sm'
                          : 'border-slate-200/70 bg-slate-50 text-slate-500 hover:bg-[#FCF7EA]'
                      }`}
                    >
                      {STAGE_TEXT[st] || st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wide text-slate-500 uppercase">
                  Assigned Executive
                </label>
                <select
                  value={order.assignedTo || 'Unassigned'}
                  onChange={(e) => onUpdateOrder(order.refId, { assignedTo: e.target.value }, `Assigned ${order.refId} to ${e.target.value}`)}
                  className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold text-slate-900 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Auto System">Auto System</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.name}>{m.name} ({m.zone})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">IMEI Number</p>
                  <p className="mt-0.5 truncate font-mono text-[11.5px] font-bold text-slate-800">
                    {order.imei || 'Pending Check'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Photos Attached</p>
                  <p className="mt-0.5 font-bold text-slate-800">{order.photoCount || 0} photos</p>
                </div>
              </div>

              {order.rejectReason && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-[12px]">
                  <p className="text-[10px] font-bold text-rose-600 uppercase">Rejection / Cancel Reason</p>
                  <p className="mt-0.5 font-medium text-rose-800">“{order.rejectReason}”</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-[#FAF9F6] px-6 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onOpenInvoice?.(order.refId)}
              className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#FCF7EA] px-4 py-2 text-[12px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]"
            >
              Bill / Invoice
            </button>
          </div>
          <div className="flex items-center gap-2">
            {order.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => onRequestRejectOrder?.(order.refId, order.status === 'pending' ? 'Reject' : 'Cancel')}
                className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-[12px] font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                {order.status === 'pending' ? 'Reject Order' : 'Cancel Order'}
              </button>
            )}
            {order.status === 'pending' && (
              <button
                type="button"
                onClick={() => onConfirmOrder(order.refId)}
                className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-5 py-2 text-[12px] font-bold text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.1)] transition hover:bg-[#F1DDA8]"
              >
                ✓ Confirm Order
              </button>
            )}
            {order.status === 'scheduled' && (
              <button
                type="button"
                onClick={() => onUpdateOrder(order.refId, { status: 'completed', stage: 'completed' }, `${order.refId} completed + customer notified!`)}
                className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-5 py-2 text-[12px] font-bold text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.1)] transition hover:bg-[#F1DDA8]"
              >
                ✓ Mark Completed
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── 1B. DEDICATED WORK TODAY PAGE (Aaj Kya-Kya Karna Hai) ───────────────────
export function WorkTodaySection({
  orders,
  onSelectOrder,
  onConfirmOrder,
  onUpdateOrder,
}) {
  const [bucket, setBucket] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')

  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled'),
    [orders],
  )

  const serviceCounts = useMemo(() => ({
    all: validOrders.length,
    sell: validOrders.filter((o) => o.orderType === 'sell').length,
    buy: validOrders.filter((o) => o.orderType === 'buy').length,
    repair: validOrders.filter((o) => o.orderType === 'repair').length,
    warranty: validOrders.filter((o) => o.orderType === 'warranty').length,
  }), [validOrders])

  const filteredByService = useMemo(() => {
    if (serviceFilter === 'all') return validOrders
    return validOrders.filter((o) => o.orderType === serviceFilter)
  }, [validOrders, serviceFilter])

  const buckets = useMemo(() => {
    const confirm = []
    const pack = []
    const road = []
    const done = []
    for (const o of filteredByService) {
      if (o.status === 'completed') {
        done.push(o)
      } else if (o.status === 'pending') {
        confirm.push(o)
      } else if (['out_for_delivery', 'doorstep_check', 'in_progress', 'testing'].includes(o.stage)) {
        road.push(o)
      } else {
        pack.push(o)
      }
    }
    return { confirm, pack, road, done }
  }, [filteredByService])

  const rows =
    bucket === 'confirm'
      ? buckets.confirm
      : bucket === 'pack'
        ? buckets.pack
        : bucket === 'road'
          ? buckets.road
          : bucket === 'done'
            ? buckets.done
            : [...buckets.confirm, ...buckets.pack, ...buckets.road]

  return (
    <div className="space-y-4">
      {/* Service Filter Bar: All | Sell | Buy | Repair | Warranty */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE0C8] bg-[#FCF7EA]/70 p-3 shadow-[0_1px_2px_rgba(140,105,30,0.04)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['all', 'All Services', serviceCounts.all],
            ['sell', 'Sell', serviceCounts.sell],
            ['buy', 'Buy', serviceCounts.buy],
            ['repair', 'Repair', serviceCounts.repair],
            ['warranty', 'Warranty', serviceCounts.warranty],
          ].map(([key, label, cnt]) => {
            const active = serviceFilter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setServiceFilter(key)}
                className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                  active
                    ? 'border-[#DFC178] bg-[#F7E9C4] text-[#5C410C] shadow-[0_2px_6px_rgba(140,105,30,0.1)]'
                    : 'border-transparent bg-white/80 text-slate-600 hover:bg-white hover:text-[#5C410C]'
                }`}
              >
                {label}
                <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/70 text-[#5C410C]' : 'bg-slate-100 text-slate-500'}`}>
                  {cnt}
                </span>
              </button>
            )
          })}
        </div>

        {(serviceFilter !== 'all' || bucket !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setServiceFilter('all')
              setBucket('all')
            }}
            className="cursor-pointer rounded-lg border border-[#E5C989] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]/50"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Compact 4-Step Today Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { key: 'confirm', label: 'Confirm Pending', count: buckets.confirm.length, hint: 'Approve new orders', dot: 'bg-amber-500' },
          { key: 'pack', label: 'Pack Today', count: buckets.pack.length, hint: 'Ready to pack & dispatch', dot: 'bg-[#C89B3C]' },
          { key: 'road', label: 'On the Road', count: buckets.road.length, hint: 'Out for delivery / repair', dot: 'bg-emerald-500' },
          { key: 'done', label: 'Done Today', count: buckets.done.length, hint: 'Completed orders', dot: 'bg-slate-400' },
        ].map((card) => {
          const active = bucket === card.key
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setBucket(active ? 'all' : card.key)}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#DFC178] bg-[#FCF7EA] shadow-[0_6px_18px_rgba(140,105,30,0.08)]'
                  : 'border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-[#E5C989]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-600">
                  <span className={`h-2 w-2 rounded-full ${card.dot}`} />
                  {card.label}
                </span>
                <span className="text-[22px] font-bold text-slate-900 tabular-nums">{card.count}</span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-slate-400">{card.hint}</p>
            </button>
          )
        })}
      </div>

      {/* Compact Action Checklist Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div>
            <h3 className="text-[14.5px] font-bold text-slate-900">
              {bucket === 'all' ? "Today's Pending Tasks" : `${bucket.toUpperCase()} Queue`} ({rows.length})
            </h3>
            <p className="text-[11px] font-medium text-slate-500">
              Click action buttons directly to move orders from Confirm → Pack → On the Road → Done
            </p>
          </div>
          {bucket !== 'all' && (
            <button
              type="button"
              onClick={() => setBucket('all')}
              className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
            >
              Show All Active
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10.5px] font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Order / Device</th>
                <th className="px-3 py-2.5">Customer &amp; City</th>
                <th className="px-3 py-2.5">Current Stage</th>
                <th className="px-3 py-2.5">Assigned</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5 text-right">Next Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[12.5px] font-semibold text-slate-400">
                    ✓ No pending tasks in this queue!
                  </td>
                </tr>
              ) : (
                rows.map((o) => {
                  const isRoad = ['out_for_delivery', 'doorstep_check', 'in_progress', 'testing'].includes(o.stage)
                  return (
                    <tr
                      key={o.refId}
                      onClick={() => onSelectOrder(o.refId)}
                      className="cursor-pointer transition hover:bg-[#FCF7EA]/50"
                    >
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-slate-900">
                          {o.itemName}{' '}
                          <span className="font-mono text-[10.5px] font-medium text-slate-400">#{o.refId}</span>
                        </p>
                        <p className="text-[10.5px] font-medium capitalize text-slate-400">{o.orderType}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-700">{o.customer?.name || 'Customer'}</p>
                        <p className="text-[10.5px] font-medium text-slate-400">
                          {o.customer?.area || 'Delhi'}{o.customer?.district ? `, ${o.customer.district}` : ''}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ring-1 ${STATUS_BADGE[o.status] || STATUS_BADGE.pending}`}>
                          {o.status === 'pending'
                            ? 'Confirm Pending'
                            : o.status === 'completed'
                              ? 'Done'
                              : STAGE_TEXT[o.stage] || 'Ready to Pack'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-600">{o.assignedTo || 'Unassigned'}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-slate-900 tabular-nums">
                        {formatINR(o.finalPrice)}
                      </td>
                      <td className="px-4 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                        {o.status === 'pending' ? (
                          <button
                            type="button"
                            onClick={() => onConfirmOrder(o.refId)}
                            className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#F7E9C4] px-2.5 py-1 text-[11px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
                          >
                            ✓ Confirm
                          </button>
                        ) : o.status === 'scheduled' && !isRoad ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrder(
                                o.refId,
                                { stage: o.orderType === 'repair' ? 'in_progress' : 'out_for_delivery' },
                                `#${o.refId} marked Packed & On the Road!`,
                              )
                            }
                            className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-1 text-[11px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]"
                          >
                            Send On Road →
                          </button>
                        ) : o.status === 'scheduled' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrder(
                                o.refId,
                                { status: 'completed', stage: 'completed' },
                                `#${o.refId} marked Done!`,
                              )
                            }
                            className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            ✓ Mark Done
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">Completed</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── 2. WARRANTY CLAIMS & PC-WAR PLANS SECTION ────────────────────────────────
export function WarrantySection({ claims, plans, onUpdateClaim, onIssuePlan }) {
  const [subTab, setSubTab] = useState('claims')
  const [showIssue, setShowIssue] = useState(false)
  const [newPlan, setNewPlan] = useState({ deviceName: '', owner: '', planName: 'Complete Care 12-Mo', price: 1999 })

  const handleIssue = (e) => {
    e.preventDefault()
    if (!newPlan.deviceName.trim() || !newPlan.owner.trim()) return
    onIssuePlan({
      deviceName: newPlan.deviceName.trim(),
      owner: newPlan.owner.trim(),
      planName: newPlan.planName,
      price: Number(newPlan.price) || 1499,
    })
    setNewPlan({ deviceName: '', owner: '', planName: 'Complete Care 12-Mo', price: 1999 })
    setShowIssue(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('claims')}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition ${
              subTab === 'claims' ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-sm' : 'border-transparent bg-slate-100/80 text-slate-600 hover:bg-[#FCF7EA]'
            }`}
          >
            Claims Queue ({claims.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('plans')}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition ${
              subTab === 'plans' ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-sm' : 'border-transparent bg-slate-100/80 text-slate-600 hover:bg-[#FCF7EA]'
            }`}
          >
            Active PC-WAR Plans ({plans.length})
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubTab('plans')
            setShowIssue((v) => !v)
          }}
          className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-4 py-2 text-[12px] font-semibold text-[#5C410C] shadow-[0_1px_3px_rgba(140,105,30,0.08)] hover:bg-[#F1DDA8]"
        >
          + Issue PC-WAR Code
        </button>
      </div>

      {showIssue && (
        <form
          onSubmit={handleIssue}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            required
            placeholder="Device (e.g. iPhone 15)"
            value={newPlan.deviceName}
            onChange={(e) => setNewPlan((p) => ({ ...p, deviceName: e.target.value }))}
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-medium focus:border-slate-400 focus:bg-white focus:outline-none"
          />
          <input
            required
            placeholder="Customer Name"
            value={newPlan.owner}
            onChange={(e) => setNewPlan((p) => ({ ...p, owner: e.target.value }))}
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-medium focus:border-slate-400 focus:bg-white focus:outline-none"
          />
          <select
            value={newPlan.planName}
            onChange={(e) => setNewPlan((p) => ({ ...p, planName: e.target.value }))}
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:outline-none"
          >
            <option>Complete Care 12-Mo</option>
            <option>Display + Battery Shield</option>
            <option>Essential Protection 6-Mo</option>
          </select>
          <input
            type="number"
            value={newPlan.price}
            onChange={(e) => setNewPlan((p) => ({ ...p, price: e.target.value }))}
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] text-[12.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
          >
            Generate Code →
          </button>
        </form>
      )}

      {subTab === 'claims' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {claims.map((cl) => (
            <div key={cl.claimId} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11.5px] font-black text-emerald-700">{cl.code}</span>
                    <span className="text-[11px] font-bold text-slate-400">• {cl.claimId}</span>
                    {cl.isLive && (
                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-black text-emerald-700">
                        LIVE
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 text-[16px] font-black text-slate-900">{cl.deviceName}</h4>
                  <p className="text-[12px] font-semibold text-slate-500">
                    {cl.customerName} • {cl.mobile || 'Verified User'} • {formatShortTime(cl.createdAt)}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold capitalize ring-1 ${CLAIM_BADGE[cl.statusKey] || CLAIM_BADGE.pending}`}>
                  {cl.statusKey}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px]">
                <span className="font-semibold text-slate-700">{cl.issue}</span>
                <span className="font-black text-slate-900">{formatINR(cl.estCost)}</span>
              </div>

              {cl.rejectReason && (
                <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-[11.5px] font-medium text-rose-700">
                  Reject Reason: “{cl.rejectReason}”
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['checking', 'Mark Checking', 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'],
                  ['approved', 'Approve', 'bg-[#F7E9C4] text-[#5C410C] ring-[#E5C989] hover:bg-[#F1DDA8]'],
                  ['confirmed', 'Confirm Done', 'bg-slate-100 text-slate-800 ring-slate-200 hover:bg-slate-200/80'],
                  ['rejected', 'Reject', 'bg-white text-rose-600 ring-rose-200/80 hover:bg-rose-50'],
                ].map(([key, label, cls]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateClaim(cl.claimId, key)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-extrabold ring-1 transition ${cls} ${
                      cl.statusKey === key ? 'opacity-50' : ''
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-[12.5px]">
              <thead className="bg-slate-50 text-[10.5px] font-extrabold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Warranty Code</th>
                  <th className="px-3 py-3">Device</th>
                  <th className="px-3 py-3">Plan</th>
                  <th className="px-3 py-3">Owner</th>
                  <th className="px-3 py-3">Valid Till</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.map((p) => (
                  <tr key={p.code} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono font-black text-emerald-700">
                      {p.code}
                      {p.isLive && (
                        <span className="ml-2 rounded-full bg-emerald-100 px-1.5 py-0.5 font-sans text-[9px] font-black text-emerald-700">
                          LIVE
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-extrabold text-slate-900">{p.deviceName}</td>
                    <td className="px-3 py-3 font-semibold text-slate-600">{p.planName}</td>
                    <td className="px-3 py-3 font-semibold text-slate-700">{p.owner}</td>
                    <td className="px-3 py-3 font-semibold text-slate-500">{p.validTill}</td>
                    <td className="px-5 py-3 text-right font-black text-slate-900">{formatINR(p.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── 3. INVENTORY, PRICING & AUTO OFFER NOTIFICATION SECTION ──────────────────
export function CatalogSection({ catalog, onUpdateCatalogItem, onAddCatalogItem, onSendOfferAlert }) {
  const [showAdd, setShowAdd] = useState(false)
  const [catFilter, setCatFilter] = useState('all')
  const [offerDraftItem, setOfferDraftItem] = useState(null)
  const [offerDiscount, setOfferDiscount] = useState(2000)
  const [offerTag, setOfferTag] = useState('Flash Deal')
  const [alertPrompt, setAlertPrompt] = useState(null) // { title, body, badge, deviceName, sendingState: 'idle'|'sending'|'sent' }
  const [draft, setDraft] = useState({
    name: '',
    brand: 'Apple',
    category: 'Phone',
    ramStorage: '8GB • 128GB',
    sellMax: 45000,
    buyPrice: 59900,
    repairScreen: 12000,
    stock: 5,
    offerOff: 0,
    offerLabel: '',
  })

  const cycleStock = (status) => (status === 'in-stock' ? 'low' : status === 'low' ? 'out' : 'in-stock')

  const visibleCatalog = useMemo(() => {
    if (catFilter === 'all') return catalog
    if (catFilter === 'offers') return catalog.filter((c) => (Number(c.offerOff) || 0) > 0)
    return catalog.filter((c) => (c.category || 'Phone').toLowerCase() === catFilter)
  }, [catalog, catFilter])

  const triggerAutoOfferModal = ({ deviceName, badge, title, body }) => {
    setAlertPrompt({
      deviceName,
      badge,
      title,
      body,
      sendingState: 'idle',
    })
  }

  const handleStepPrice = (item, field, delta) => {
    const prev = Number(item[field]) || 0
    const next = Math.max(0, prev + delta)
    if (next === prev) return
    onUpdateCatalogItem(item.id, { [field]: next })

    if (field === 'buyPrice' && next < prev) {
      const drop = prev - next
      triggerAutoOfferModal({
        deviceName: item.name,
        badge: `Price Drop • ${formatINR(drop)} OFF`,
        title: `Price Drop Alert: ${item.name}!`,
        body: `${item.name} now just ${formatINR(next)} (${formatINR(drop)} price drop). Grab it before stock runs out on Phone City!`,
      })
    } else if (field === 'sellMax' && next > prev) {
      const boost = next - prev
      triggerAutoOfferModal({
        deviceName: item.name,
        badge: `Sell Bonus • +${formatINR(boost)}`,
        title: `Higher Payout for ${item.name}!`,
        body: `Good news! Sell your ${item.name} for up to ${formatINR(next)} (+${formatINR(boost)} extra cash) with instant UPI payout.`,
      })
    }
  }

  const handleApplyOffer = (e) => {
    e.preventDefault()
    if (!offerDraftItem) return
    const off = Math.max(0, Number(offerDiscount) || 0)
    const label = offerTag.trim() || 'Special Offer'
    const newPrice = Math.max(0, (Number(offerDraftItem.buyPrice) || 0) - off)
    onUpdateCatalogItem(offerDraftItem.id, {
      offerOff: off,
      offerLabel: off > 0 ? label : '',
    })
    const targetName = offerDraftItem.name
    setOfferDraftItem(null)
    if (off > 0) {
      triggerAutoOfferModal({
        deviceName: targetName,
        badge: `${label} • ${formatINR(off)} OFF`,
        title: `${label}: ${formatINR(off)} OFF on ${targetName}!`,
        body: `Limited-time offer! Buy ${targetName} at just ${formatINR(newPrice)} (save ${formatINR(off)}) with 6-month warranty on Phone City.`,
      })
    }
  }

  const handleBroadcastAlert = () => {
    if (!alertPrompt || alertPrompt.sendingState !== 'idle') return
    setAlertPrompt((prev) => ({ ...prev, sendingState: 'sending' }))
    setTimeout(() => {
      onSendOfferAlert?.({
        target: 'promo',
        title: alertPrompt.title,
        body: alertPrompt.body,
      })
      setAlertPrompt((prev) => (prev ? { ...prev, sendingState: 'sent' } : null))
      setTimeout(() => setAlertPrompt(null), 1350)
    }, 850)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    if (!draft.name.trim()) return
    const offerOff = Math.max(0, Number(draft.offerOff) || 0)
    const item = {
      ...draft,
      id: `cat-${Date.now()}`,
      sellMax: Number(draft.sellMax) || 0,
      buyPrice: Number(draft.buyPrice) || 0,
      repairScreen: Number(draft.repairScreen) || 0,
      stock: Number(draft.stock) || 0,
      offerOff,
      offerLabel: offerOff > 0 ? (draft.offerLabel || 'Launch Offer') : '',
      status: Number(draft.stock) === 0 ? 'out' : Number(draft.stock) <= 4 ? 'low' : 'in-stock',
    }
    onAddCatalogItem(item)
    setShowAdd(false)
    setDraft({ name: '', brand: 'Apple', category: 'Phone', ramStorage: '8GB • 128GB', sellMax: 45000, buyPrice: 59900, repairScreen: 12000, stock: 5, offerOff: 0, offerLabel: '' })

    if (offerOff > 0) {
      triggerAutoOfferModal({
        deviceName: item.name,
        badge: `${item.offerLabel} • ${formatINR(offerOff)} OFF`,
        title: `New Launch: ${item.name} (${formatINR(offerOff)} OFF)!`,
        body: `${item.name} is now live at just ${formatINR(item.buyPrice - offerOff)} on Phone City. Check it out today!`,
      })
    }
  }

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes pcOfferPop {
          0% { opacity: 0; transform: scale(0.92) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pcBarFill {
          0% { width: 8%; }
          100% { width: 100%; }
        }
        .pc-offer-pop { animation: pcOfferPop 260ms cubic-bezier(0.22, 1, 0.36, 1); }
        .pc-bar-fill { animation: pcBarFill 850ms ease-out forwards; }
      `}</style>

      {/* Top Toolbar: Category Filters + Add Product */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE0C8] bg-[#FCF7EA]/70 p-3.5 shadow-[0_1px_2px_rgba(140,105,30,0.04)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['all', 'All Products', catalog.length],
            ['offers', 'Active Offers', catalog.filter((c) => (Number(c.offerOff) || 0) > 0).length],
            ['phone', 'Phones', catalog.filter((c) => (c.category || 'Phone').toLowerCase() === 'phone').length],
            ['laptop', 'Laptops', catalog.filter((c) => (c.category || '').toLowerCase() === 'laptop').length],
          ].map(([key, label, cnt]) => {
            const active = catFilter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCatFilter(key)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition ${
                  active
                    ? 'border-[#DFC178] bg-[#F7E9C4] text-[#5C410C] shadow-xs'
                    : 'border-transparent bg-white/80 text-slate-600 hover:bg-white'
                }`}
              >
                {label} <span className="ml-1 text-[10.5px] opacity-75">{cnt}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-4 py-2 text-[12px] font-semibold text-[#5C410C] shadow-xs hover:bg-[#F1DDA8]"
        >
          {showAdd ? 'Close Form' : '+ Add Product & Offer'}
        </button>
      </div>

      {/* Add Product + Optional Offer Form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="pc-offer-pop grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE0C8] bg-white p-4 shadow-[0_8px_24px_rgba(140,105,30,0.06)] lg:grid-cols-6">
          <input required placeholder="Model Name (e.g. iPhone 16)" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium lg:col-span-2" />
          <input placeholder="Brand" value={draft.brand} onChange={(e) => setDraft((d) => ({ ...d, brand: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium" />
          <select value={draft.category} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-semibold">
            <option value="Phone">Phone</option>
            <option value="Laptop">Laptop</option>
            <option value="Audio">Audio</option>
          </select>
          <input placeholder="Storage (e.g. 8GB • 256GB)" value={draft.ramStorage} onChange={(e) => setDraft((d) => ({ ...d, ramStorage: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium lg:col-span-2" />
          <input type="number" placeholder="Sell Max ₹" value={draft.sellMax} onChange={(e) => setDraft((d) => ({ ...d, sellMax: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium" />
          <input type="number" placeholder="Buy Price ₹" value={draft.buyPrice} onChange={(e) => setDraft((d) => ({ ...d, buyPrice: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium" />
          <input type="number" placeholder="Repair ₹" value={draft.repairScreen} onChange={(e) => setDraft((d) => ({ ...d, repairScreen: e.target.value }))} className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium" />
          <input type="number" placeholder="Offer OFF ₹ (optional)" value={draft.offerOff} onChange={(e) => setDraft((d) => ({ ...d, offerOff: e.target.value }))} className="h-9 rounded-xl border border-[#E5C989] bg-[#FCF7EA] px-3 text-[12px] font-semibold text-[#5C410C]" />
          <input placeholder="Offer Tag (Flash Deal)" value={draft.offerLabel} onChange={(e) => setDraft((d) => ({ ...d, offerLabel: e.target.value }))} className="h-9 rounded-xl border border-[#E5C989] bg-[#FCF7EA] px-3 text-[12px] font-medium" />
          <button type="submit" className="h-9 cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] text-[12px] font-bold text-[#5C410C] hover:bg-[#F1DDA8]">
            Save Product
          </button>
        </form>
      )}

      {/* Product Pricing & Offer Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3">
          <div>
            <h3 className="text-[14.5px] font-bold text-slate-900">Product Pricing &amp; Offers ({visibleCatalog.length})</h3>
            <p className="text-[11px] font-medium text-slate-500">
              Use <span className="font-bold text-slate-700">− / +</span> to drop or raise price — auto-creates an animated Offer Notification for all users!
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-3 py-2.5">Sell Max (₹)</th>
                <th className="px-3 py-2.5">Buy Price (₹)</th>
                <th className="px-3 py-2.5">Repair (₹)</th>
                <th className="px-3 py-2.5">Offer</th>
                <th className="px-3 py-2.5">Stock</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleCatalog.map((item) => {
                const off = Number(item.offerOff) || 0
                const finalBuy = Math.max(0, (Number(item.buyPrice) || 0) - off)
                return (
                  <tr key={item.id} className="transition hover:bg-[#FCF7EA]/45">
                    <td className="px-4 py-2.5">
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-[10.5px] font-medium text-slate-400">
                        {item.brand} • {item.category || 'Phone'} • {item.ramStorage}
                      </p>
                    </td>

                    {/* Sell Max with − / + Steppers */}
                    <td className="px-3 py-2.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => handleStepPrice(item, 'sellMax', -500)}
                          className="h-7 w-6 cursor-pointer rounded-md bg-white text-[12px] font-bold text-slate-600 hover:bg-slate-100"
                          title="-₹500"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          value={item.sellMax}
                          onChange={(e) => onUpdateCatalogItem(item.id, { sellMax: Number(e.target.value) || 0 })}
                          className="h-7 w-20 bg-transparent text-center text-[11.5px] font-bold text-slate-900 tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleStepPrice(item, 'sellMax', 500)}
                          className="h-7 w-6 cursor-pointer rounded-md border border-[#E5C989] bg-[#FCF7EA] text-[12px] font-bold text-[#5C410C] hover:bg-[#F7E9C4]"
                          title="+₹500 (Auto Notify)"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    {/* Buy Price with − / + Steppers */}
                    <td className="px-3 py-2.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => handleStepPrice(item, 'buyPrice', -500)}
                          className="h-7 w-6 cursor-pointer rounded-md border border-[#E5C989] bg-[#FCF7EA] text-[12px] font-bold text-[#5C410C] hover:bg-[#F7E9C4]"
                          title="-₹500 Price Drop (Auto Notify)"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          value={item.buyPrice}
                          onChange={(e) => onUpdateCatalogItem(item.id, { buyPrice: Number(e.target.value) || 0 })}
                          className="h-7 w-20 bg-transparent text-center text-[11.5px] font-bold text-slate-900 tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleStepPrice(item, 'buyPrice', 500)}
                          className="h-7 w-6 cursor-pointer rounded-md bg-white text-[12px] font-bold text-slate-600 hover:bg-slate-100"
                          title="+₹500"
                        >
                          +
                        </button>
                      </div>
                      {off > 0 && (
                        <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">
                          Now {formatINR(finalBuy)} <span className="text-slate-400 line-through">{formatINR(item.buyPrice)}</span>
                        </p>
                      )}
                    </td>

                    {/* Repair Fee */}
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        value={item.repairScreen}
                        onChange={(e) => onUpdateCatalogItem(item.id, { repairScreen: Number(e.target.value) || 0 })}
                        className="h-8 w-24 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11.5px] font-bold text-slate-900 tabular-nums focus:border-[#C89B3C] focus:bg-white focus:outline-none"
                      />
                    </td>

                    {/* Offer Badge */}
                    <td className="px-3 py-2.5">
                      {off > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOfferDraftItem(item)
                            setOfferDiscount(off)
                            setOfferTag(item.offerLabel || 'Flash Deal')
                          }}
                          className="cursor-pointer rounded-full border border-[#E5C989] bg-[#F7E9C4] px-2.5 py-0.5 text-[10px] font-bold text-[#5C410C] hover:bg-[#F1DDA8]"
                        >
                          {formatINR(off)} OFF
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setOfferDraftItem(item)
                            setOfferDiscount(2000)
                            setOfferTag('Flash Deal')
                          }}
                          className="cursor-pointer rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 hover:border-[#C89B3C] hover:bg-[#FCF7EA] hover:text-[#5C410C]"
                        >
                          + Add Offer
                        </button>
                      )}
                    </td>

                    {/* Stock Status */}
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onUpdateCatalogItem(item.id, { status: cycleStock(item.status) })}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ring-1 ${STOCK_BADGE[item.status] || STOCK_BADGE['in-stock']}`}
                      >
                        {item.stock} • {item.status.replace('-', ' ')}
                      </button>
                    </td>

                    {/* Manual Broadcast Offer Notification */}
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          triggerAutoOfferModal({
                            deviceName: item.name,
                            badge: off > 0 ? `${item.offerLabel || 'Offer'} • ${formatINR(off)} OFF` : 'Special Deal',
                            title: off > 0
                              ? `${item.offerLabel || 'Hot Deal'}: ${formatINR(off)} OFF on ${item.name}!`
                              : `Special Price on ${item.name}!`,
                            body: off > 0
                              ? `Order ${item.name} now at just ${formatINR(finalBuy)} (save ${formatINR(off)}) on Phone City!`
                              : `Check today's best Buy & Sell rates for ${item.name} on Phone City — instant UPI payout & 6-mo warranty.`,
                          })
                        }
                        className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-1 text-[10.5px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]"
                      >
                        Send Alert
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Offer Popup */}
      {offerDraftItem && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-stone-900/35 p-4 backdrop-blur-[2px]" onClick={() => setOfferDraftItem(null)}>
          <form
            onSubmit={handleApplyOffer}
            onClick={(e) => e.stopPropagation()}
            className="pc-offer-pop w-full max-w-sm space-y-4 rounded-3xl border border-[#EAE0C8] bg-white p-6 shadow-2xl"
          >
            <div>
              <span className="rounded-full border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-0.5 text-[10px] font-bold text-[#5C410C]">
                Product Offer
              </span>
              <h4 className="mt-1.5 text-[17px] font-bold text-slate-900">{offerDraftItem.name}</h4>
              <p className="text-[11.5px] font-medium text-slate-500">Current Buy Price: {formatINR(offerDraftItem.buyPrice)}</p>
            </div>
            <div>
              <label className="text-[11.5px] font-semibold text-slate-600">Discount Amount (₹)</label>
              <input
                type="number"
                value={offerDiscount}
                onChange={(e) => setOfferDiscount(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold focus:border-[#C89B3C] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11.5px] font-semibold text-slate-600">Offer Tag Label</label>
              <input
                value={offerTag}
                onChange={(e) => setOfferTag(e.target.value)}
                placeholder="Flash Deal / Festive Drop"
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-[#C89B3C] focus:bg-white focus:outline-none"
              />
            </div>
            <p className="rounded-xl bg-[#FCF7EA] px-3 py-2 text-[12px] font-semibold text-[#5C410C]">
              Final Offer Price: {formatINR(Math.max(0, (Number(offerDraftItem.buyPrice) || 0) - (Number(offerDiscount) || 0)))}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => setOfferDraftItem(null)} className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-[12px] font-semibold text-slate-600">
                Cancel
              </button>
              <button type="submit" className="cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] px-4 py-2 text-[12px] font-bold text-[#4A350B] hover:bg-[#F0DCA6]">
                Apply &amp; Notify →
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Animated Auto-Generated Offer Notification Modal */}
      {alertPrompt && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-[2px]" onClick={() => alertPrompt.sendingState === 'idle' && setAlertPrompt(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="pc-offer-pop w-full max-w-md overflow-hidden rounded-3xl border border-[#E5C989] bg-white shadow-[0_24px_64px_rgba(140,105,30,0.22)]"
          >
            {alertPrompt.sendingState === 'sent' ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-200 bg-emerald-50 text-3xl text-emerald-600">
                  ✓
                </div>
                <h4 className="mt-4 text-[18px] font-bold text-slate-900">Sent to All Users!</h4>
                <p className="mt-1 text-[12.5px] font-medium text-slate-500">
                  Offer alert is now live inside customer app Bell Notifications.
                </p>
              </div>
            ) : (
              <>
                <div className="border-b border-[#EFE6D2] bg-gradient-to-r from-[#FCF7EA] via-white to-white px-5 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C989] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#5C410C]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Auto Offer Alert Ready
                  </span>
                  <h4 className="mt-1.5 text-[17px] font-bold text-slate-900">
                    Notify All Customers?
                  </h4>
                  <p className="text-[11.5px] font-medium text-[#7A6027]">{alertPrompt.badge}</p>
                </div>

                <div className="space-y-3 p-5">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500">Notification Title</label>
                    <input
                      value={alertPrompt.title}
                      onChange={(e) => setAlertPrompt((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-bold text-slate-900 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500">Message Preview</label>
                    <textarea
                      rows={3}
                      value={alertPrompt.body}
                      onChange={(e) => setAlertPrompt((p) => ({ ...p, body: e.target.value }))}
                      className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12.5px] font-medium text-slate-800 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {alertPrompt.sendingState === 'sending' && (
                    <div className="space-y-1.5 rounded-xl bg-[#FCF7EA] p-3">
                      <p className="text-[11.5px] font-semibold text-[#5C410C]">Broadcasting offer to all users...</p>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE3C4]">
                        <div className="pc-bar-fill h-full rounded-full bg-[#C89B3C]" />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={alertPrompt.sendingState !== 'idle'}
                      onClick={() => setAlertPrompt(null)}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      disabled={alertPrompt.sendingState !== 'idle'}
                      onClick={handleBroadcastAlert}
                      className="cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] px-5 py-2 text-[12px] font-bold text-[#4A350B] shadow-sm transition hover:bg-[#F0DCA6] disabled:opacity-60"
                    >
                      {alertPrompt.sendingState === 'sending' ? 'Sending...' : 'Send Offer to All →'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── 4. TEAM & FIELD STAFF SECTION ────────────────────────────────────────────
export function TeamSection({ team, onToggleStaffStatus, onAutoAssignAll }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4">
        <div>
          <h3 className="text-[15px] font-black text-slate-900">Field Executives &amp; Technicians</h3>
          <p className="text-[12px] font-medium text-slate-500">Tap any status badge to switch Available / On Visit / Break.</p>
        </div>
        <button
          type="button"
          onClick={onAutoAssignAll}
          className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-4 py-2 text-[12px] font-semibold text-[#5C410C] shadow-sm transition hover:bg-[#F1DDA8]"
        >
          Auto-Balance Jobs
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {team.map((m) => (
          <div key={m.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)] transition hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-100 text-[13px] font-bold text-slate-800">
                  {m.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-[15px] font-black text-slate-900">{m.name}</h4>
                  <p className="text-[11.5px] font-semibold text-slate-500">{m.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleStaffStatus(m.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-extrabold capitalize ring-1 ${STAFF_BADGE[m.status] || STAFF_BADGE.available}`}
              >
                {m.status.replace('-', ' ')}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-[11px]">
              <div>
                <p className="text-base font-black text-slate-900">{m.activeJobs}</p>
                <p className="font-semibold text-slate-400">Active</p>
              </div>
              <div>
                <p className="text-base font-black text-emerald-700">{m.completed}</p>
                <p className="font-semibold text-slate-400">Done</p>
              </div>
              <div>
                <p className="text-base font-black text-amber-600">{m.rating}★</p>
                <p className="font-semibold text-slate-400">Rating</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11.5px] font-semibold text-slate-500">
              <span>📍 {m.zone}</span>
              <span className="font-mono">{m.phone}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── 5. USERS & ACTIVITY CRM SECTION (Separate Users vs Customers!) ──────────
export function CustomersSection({ orders, users = [], onRewardCoins, onSendUserAlert }) {
  const [filter, setFilter] = useState('all') // 'all' | 'customers' | 'browsing' | 'repeat'
  const [search, setSearch] = useState('')
  const [alertUser, setAlertUser] = useState(null)
  const [alertTitle, setAlertTitle] = useState('')
  const [alertBody, setAlertBody] = useState('')

  const allEntries = useMemo(() => {
    const map = new Map()
    // First add all registered / browsing users
    for (const u of users) {
      const key = u.mobile || u.email || u.id
      map.set(key, {
        key,
        name: u.name,
        mobile: u.mobile || '—',
        email: u.email || '—',
        area: u.area || '',
        city: u.district || 'Delhi',
        state: u.state || '',
        isCustomer: false,
        ordersCount: 0,
        totalValue: 0,
        lastActivity: u.lastActivity || 'Browsed Phone City Store',
        lastSeen: u.lastSeen || 'Today',
        category: u.category || 'buy',
      })
    }
    // Then merge actual ordering customers
    for (const o of orders) {
      const key = o.customer?.mobile || o.customer?.name || o.refId
      const existing = map.get(key) || {
        key,
        name: o.customer?.name || 'Customer',
        mobile: o.customer?.mobile || '—',
        email: o.customer?.email || '—',
        area: o.customer?.area || '',
        city: o.customer?.district || 'Delhi',
        state: o.customer?.state || '',
        isCustomer: true,
        ordersCount: 0,
        totalValue: 0,
        lastActivity: `Ordered ${o.itemName} (${o.orderType})`,
        lastSeen: formatShortTime(o.createdAt),
        category: o.orderType || 'sell',
      }
      existing.isCustomer = true
      existing.ordersCount += 1
      if (o.status !== 'cancelled') existing.totalValue += Number(o.finalPrice) || 0
      existing.lastActivity = `Ordered ${o.itemName} (${o.orderType})`
      existing.lastSeen = formatShortTime(o.createdAt)
      map.set(key, existing)
    }
    return Array.from(map.values()).sort((a, b) => {
      if (a.isCustomer !== b.isCustomer) return a.isCustomer ? -1 : 1
      return b.totalValue - a.totalValue
    })
  }, [orders, users])

  const counts = useMemo(() => ({
    all: allEntries.length,
    customers: allEntries.filter((u) => u.isCustomer).length,
    browsing: allEntries.filter((u) => !u.isCustomer).length,
    repeat: allEntries.filter((u) => u.ordersCount > 1).length,
  }), [allEntries])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allEntries.filter((u) => {
      if (filter === 'customers' && !u.isCustomer) return false
      if (filter === 'browsing' && u.isCustomer) return false
      if (filter === 'repeat' && u.ordersCount < 2) return false
      if (!q) return true
      return `${u.name} ${u.mobile} ${u.city} ${u.area} ${u.lastActivity}`.toLowerCase().includes(q)
    })
  }, [allEntries, filter, search])

  const openAlertFor = (u) => {
    setAlertUser(u)
    setAlertTitle(
      u.isCustomer
        ? `Special Reward for ${u.name}!`
        : `Offer on what you viewed!`,
    )
    setAlertBody(
      u.isCustomer
        ? `Thanks for ordering with Phone City! Enjoy extra ₹500 OFF on your next order.`
        : `Hi ${u.name}, we noticed you ${u.lastActivity.toLowerCase()}. Grab today's exclusive Phone City deal before it expires!`,
    )
  }

  const submitAlert = (e) => {
    e.preventDefault()
    if (!alertUser || !alertTitle.trim() || !alertBody.trim()) return
    onSendUserAlert?.({
      target: alertUser.category || 'promo',
      title: alertTitle.trim(),
      body: alertBody.trim(),
    })
    setAlertUser(null)
  }

  return (
    <div className="space-y-4">
      {/* Summary Split Strip: Total Users vs Customers vs Browsing Only */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['all', 'Total Users', counts.all, 'All registered & active'],
          ['customers', 'Customers (Ordered)', counts.customers, `Out of ${counts.all} total users`],
          ['browsing', 'Browsing Only', counts.browsing, 'Viewing products, no order yet'],
          ['repeat', 'Repeat Customers', counts.repeat, '2+ orders placed'],
        ].map(([key, label, cnt, sub]) => {
          const active = filter === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#DFC178] bg-[#FCF7EA] shadow-[0_6px_18px_rgba(140,105,30,0.08)]'
                  : 'border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-[#E5C989]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-slate-600">{label}</span>
                <span className="text-[22px] font-bold text-slate-900 tabular-nums">{cnt}</span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-slate-400">{sub}</p>
            </button>
          )
        })}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              Users &amp; Live Activity ({filtered.length})
            </h3>
            <p className="text-[11.5px] font-medium text-slate-500">
              Dekhein kaunsa user kya browse kar raha hai aur seedha targeted notification bhejein
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, city, activity..."
            className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#C89B3C] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">User</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">City / Area</th>
                <th className="px-3 py-2.5">Live Activity (Kya Dekha)</th>
                <th className="px-3 py-2.5 text-right">Orders / GMV</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.key} className="transition hover:bg-[#FCF7EA]/45">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900">{u.name}</span>
                      {u.ordersCount > 1 && (
                        <span className="rounded bg-[#F7E9C4] px-1.5 py-0.5 text-[9px] font-bold text-[#5C410C]">
                          REPEAT
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] font-medium text-slate-400">{u.mobile}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    {u.isCustomer ? (
                      <span className="rounded-full border border-[#E5C989] bg-[#F7E9C4]/80 px-2.5 py-0.5 text-[10px] font-bold text-[#5C410C]">
                        Customer
                      </span>
                    ) : (
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        Browsing
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-700">
                    {u.area ? `${u.area}, ` : ''}{u.city}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-800">{u.lastActivity}</p>
                    <p className="text-[10px] font-medium text-slate-400">{u.lastSeen}</p>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {u.isCustomer ? (
                      <>
                        <p className="font-bold text-slate-900">{formatINR(u.totalValue)}</p>
                        <p className="text-[10px] font-medium text-slate-400">{u.ordersCount} order(s)</p>
                      </>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">Not ordered</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openAlertFor(u)}
                        className="cursor-pointer rounded-lg border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-1 text-[10.5px] font-semibold text-[#5C410C] hover:bg-[#F7E9C4]"
                      >
                        Send Alert
                      </button>
                      {u.isCustomer && (
                        <button
                          type="button"
                          onClick={() => onRewardCoins(u.name)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          +10 Coins
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Personalized Notification Modal for Selected User */}
      {alertUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-stone-900/35 p-4 backdrop-blur-[2px]" onClick={() => setAlertUser(null)}>
          <form
            onSubmit={submitAlert}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-3xl border border-[#EAE0C8] bg-white p-6 shadow-2xl"
          >
            <div>
              <span className="rounded-full border border-[#E5C989] bg-[#FCF7EA] px-2.5 py-0.5 text-[10px] font-bold text-[#5C410C]">
                Direct User Alert
              </span>
              <h4 className="mt-1.5 text-[17px] font-bold text-slate-900">Notify {alertUser.name}</h4>
              <p className="text-[11.5px] font-medium text-slate-500">Activity: {alertUser.lastActivity}</p>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Notification Title</label>
              <input
                required
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-bold focus:border-[#C89B3C] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Message</label>
              <textarea
                rows={3}
                required
                value={alertBody}
                onChange={(e) => setAlertBody(e.target.value)}
                className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12.5px] font-medium focus:border-[#C89B3C] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAlertUser(null)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-[12px] font-semibold text-slate-600">
                Cancel
              </button>
              <button type="submit" className="cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] px-5 py-2 text-[12px] font-bold text-[#4A350B] hover:bg-[#F0DCA6]">
                Send Notification →
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

// ─── 6. SUPPORT TICKETS & REVIEWS SECTION ─────────────────────────────────────
export function SupportReviewsSection({ tickets, reviews, onUpdateTicket, onToggleReview }) {
  const [subTab, setSubTab] = useState('tickets')
  const [replies, setReplies] = useState({})

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4">
        <button
          type="button"
          onClick={() => setSubTab('tickets')}
          className={`cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition ${
            subTab === 'tickets' ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-sm' : 'border-transparent bg-slate-100/80 text-slate-600 hover:bg-[#FCF7EA]'
          }`}
        >
          Support Tickets ({tickets.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('reviews')}
          className={`cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-semibold transition ${
            subTab === 'reviews' ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] shadow-sm' : 'border-transparent bg-slate-100/80 text-slate-600 hover:bg-[#FCF7EA]'
          }`}
        >
          Customer Reviews ({reviews.length})
        </button>
      </div>

      {subTab === 'tickets' ? (
        <div className="space-y-4">
          {tickets.map((tk) => (
            <div key={tk.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                    <span className="font-mono font-black text-slate-800">{tk.id}</span>
                    <span>•</span>
                    <span className="text-violet-700">{tk.orderRef}</span>
                    <span>•</span>
                    <span>{tk.topic}</span>
                  </div>
                  <h4 className="mt-1 text-[15px] font-black text-slate-900">{tk.user}</h4>
                  <p className="mt-1 text-[13px] font-medium text-slate-700">{tk.message}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-extrabold capitalize ring-1 ${
                  tk.status === 'resolved'
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                    : tk.status === 'in-progress'
                      ? 'bg-sky-50 text-sky-700 ring-sky-200'
                      : 'bg-rose-50 text-rose-700 ring-rose-200'
                }`}>
                  {tk.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={replies[tk.id] || ''}
                  onChange={(e) => setReplies((r) => ({ ...r, [tk.id]: e.target.value }))}
                  placeholder="Quick reply to customer..."
                  className="h-9 min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-semibold focus:border-violet-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTicket(tk.id, 'resolved', replies[tk.id] || 'Reply sent & marked resolved')
                    setReplies((r) => ({ ...r, [tk.id]: '' }))
                  }}
                  className="h-9 cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-3.5 text-[11.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
                >
                  Send &amp; Resolve
                </button>
                {tk.status !== 'in-progress' && (
                  <button
                    type="button"
                    onClick={() => onUpdateTicket(tk.id, 'in-progress', `${tk.id} set to In Progress`)}
                    className="h-9 cursor-pointer rounded-xl border border-slate-200 px-3 text-[11.5px] font-extrabold text-slate-700 hover:bg-slate-50"
                  >
                    In Progress
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rv) => (
            <div key={rv.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="font-black text-slate-900">{rv.name} • <span className="text-violet-700">{rv.service}</span></h4>
                  <p className="text-[12px] font-bold text-amber-500">{'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleReview(rv.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[10.5px] font-extrabold capitalize ring-1 ${
                    rv.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                      : 'bg-slate-100 text-slate-600 ring-slate-200'
                  }`}
                >
                  {rv.status === 'published' ? 'Published' : 'Hidden / Pending'}
                </button>
              </div>
              <p className="mt-2.5 text-[13px] font-medium text-slate-700">“{rv.comment}”</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── 7. OFFERS, COUPONS & COINS SECTION ───────────────────────────────────────
export function OffersSection({ coupons, onToggleCoupon, onAddCoupon }) {
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [discount, setDiscount] = useState('₹500 OFF')

  const submit = (e) => {
    e.preventDefault()
    if (!code.trim() || !title.trim()) return
    onAddCoupon({
      id: `cp-${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      discount: discount.trim() || '₹500 OFF',
      minOrder: '₹2,000',
      used: 0,
      active: true,
    })
    setCode('')
    setTitle('')
  }

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-4">
        <input required placeholder="Code (e.g. DIWALI10)" value={code} onChange={(e) => setCode(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-bold uppercase focus:border-violet-500 focus:bg-white focus:outline-none" />
        <input required placeholder="Offer Title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-violet-500 focus:bg-white focus:outline-none" />
        <input placeholder="Discount (e.g. ₹750 OFF)" value={discount} onChange={(e) => setDiscount(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] font-semibold focus:border-violet-500 focus:bg-white focus:outline-none" />
        <button type="submit" className="h-10 cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] text-[12.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]">
          + Create Coupon
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {coupons.map((cp) => (
          <div key={cp.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div>
              <span className="inline-block rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[13px] font-bold text-slate-800">
                {cp.code}
              </span>
              <h4 className="mt-2 text-[15px] font-bold text-slate-900">{cp.title}</h4>
              <p className="text-[12px] font-medium text-slate-500">
                {cp.discount} • Min {cp.minOrder} • Used {cp.used} times
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleCoupon(cp.id)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition ${
                cp.active
                  ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] hover:bg-[#F1DDA8]'
                  : 'border-transparent bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {cp.active ? 'Active' : 'Paused'}
            </button>
          </div>
        ))}
      </div>

      {/* Coin Rules */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ['Daily Check-In', '+5 Coins', 'Credits once every 24h on store open'],
          ['Completed Order', '+10 Coins', 'Auto-added for Sell, Buy, Repair & Warranty'],
          ['Coin Redemption', '1 Coin = ₹1', 'Applicable on repairs & warranty plans'],
        ].map(([t, v, d]) => (
          <div key={t} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <p className="text-[11px] font-semibold text-slate-400 uppercase">{t}</p>
            <p className="mt-1 text-[20px] font-bold text-slate-900">{v}</p>
            <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">{d}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── 8. AUTOMATION ENGINE SECTION ─────────────────────────────────────────────
export function AutomationSection({ autoRules, autoLogs, autoPilot, onToggleAutoPilot, onToggleRule }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
        <div>
          <h3 className="text-[17px] font-bold text-slate-900">Auto-Pilot Automation Engine</h3>
          <p className="text-[12.5px] font-medium text-slate-500">
            Zero-touch workflows keep orders, executives, notifications, and PC-WAR codes moving automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleAutoPilot}
          className={`cursor-pointer rounded-xl border px-5 py-2.5 text-[12.5px] font-semibold shadow-sm transition ${
            autoPilot ? 'border-[#E5C989] bg-[#F7E9C4] text-[#5C410C] hover:bg-[#F1DDA8]' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          {autoPilot ? '● Auto-Pilot ON' : '○ Auto-Pilot PAUSED'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {autoRules.map((rule) => (
          <div key={rule.id} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-[14.5px] font-black text-slate-900">{rule.title}</h4>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                  {rule.runs} runs
                </span>
              </div>
              <p className="mt-1 text-[12px] font-medium text-slate-500">{rule.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleRule(rule.id)}
              aria-label={`Toggle ${rule.title}`}
              className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition ${
                rule.enabled ? 'border-[#DFC178] bg-[#E8CE8C]' : 'border-slate-200 bg-slate-200'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  rule.enabled ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <h4 className="mb-3 text-[14px] font-black text-slate-900">Live Automation Execution Log</h4>
        <div className="space-y-2">
          {autoLogs.map((lg) => (
            <div key={lg.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px]">
              <div className="flex items-center gap-2.5">
                <span>{lg.icon}</span>
                <span className="font-semibold text-slate-800">{lg.text}</span>
              </div>
              <span className="shrink-0 text-[10.5px] font-bold text-slate-400">{lg.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── 9. STORE SETTINGS & DEMO TOOLS ───────────────────────────────────────────
export function SettingsSection({ settings, orders, onSaveSettings, onSimulateOrder, onResetDemo }) {
  const [form, setForm] = useState(settings)

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(orders, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'phonecity-orders-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSaveSettings({
            ...form,
            visitFee: Number(form.visitFee) || 0,
            upiDiscount: Number(form.upiDiscount) || 0,
            gstPct: Number(form.gstPct) || 0,
          })
        }}
        className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 xl:col-span-8"
      >
        <h3 className="text-[16px] font-black text-slate-900">Store Profile &amp; Fees</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">Store Name</label>
            <input value={form.storeName} onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">Support Phone</label>
            <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11.5px] font-bold text-slate-600">HQ Address</label>
            <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">Repair Visit Fee (₹)</label>
            <input type="number" value={form.visitFee} onChange={(e) => setForm((f) => ({ ...f, visitFee: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">Instant UPI Discount (₹)</label>
            <input type="number" value={form.upiDiscount} onChange={(e) => setForm((f) => ({ ...f, upiDiscount: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">GST (%)</label>
            <input type="number" value={form.gstPct} onChange={(e) => setForm((f) => ({ ...f, gstPct: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold text-slate-600">Operating Hours</label>
            <input value={form.hours} onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-bold" />
          </div>
        </div>
        <button type="submit" className="cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] px-5 py-2.5 text-[12.5px] font-semibold text-[#5C410C] shadow-[0_1px_3px_rgba(140,105,30,0.08)] hover:bg-[#F1DDA8]">
          Save Store Settings
        </button>
      </form>

      <div className="space-y-4 xl:col-span-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h4 className="text-[14.5px] font-black text-slate-900">Demo Sandbox Tools</h4>
          <p className="mt-1 text-[12px] font-medium text-slate-500">
            Show live updates to clients in one click — no backend needed.
          </p>
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={onSimulateOrder}
              className="w-full cursor-pointer rounded-xl border border-[#E5C989] bg-[#F7E9C4] py-2.5 text-[12.5px] font-semibold text-[#5C410C] hover:bg-[#F1DDA8]"
            >
              Simulate Live Order
            </button>
            <button
              type="button"
              onClick={exportJSON}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-[12.5px] font-extrabold text-slate-800 hover:bg-slate-100"
            >
              ↓ Export Orders (JSON)
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="w-full cursor-pointer rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-[12.5px] font-extrabold text-rose-700 hover:bg-rose-100"
            >
              ↺ Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
