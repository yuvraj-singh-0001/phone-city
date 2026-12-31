import { useEffect, useState } from 'react'
import { formatINR } from './adminStore'

export function AnimatedNumber({ value = 0, prefix = '', suffix = '', decimals = 0, duration = 680 }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const target = Number(value) || 0
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(target * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
      else setDisplay(target)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-IN')

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

export function KpiCard({ title, value, prefix = '', suffix = '', decimals = 0, trend, sub, icon, onClick }) {
  const positive = String(trend || '').startsWith('+')

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full cursor-pointer flex-col rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[0_10px_28px_rgba(15,23,42,0.07)]"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-semibold text-slate-500">{title}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50 text-[14px] text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          {icon}
        </span>
      </div>
      <div className="mt-2.5 text-[24px] leading-tight font-bold tracking-tight text-slate-900">
        <AnimatedNumber value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ring-1 ${
              positive
                ? 'bg-emerald-50/70 text-emerald-700 ring-emerald-200/70'
                : 'bg-slate-100 text-slate-600 ring-slate-200/70'
            }`}
          >
            {trend}
          </span>
        )}
        <span className="truncate font-medium text-slate-400">{sub}</span>
      </div>
    </button>
  )
}

const CHART_SETS = {
  '7D': [
    { label: 'Mon', revenue: 94000, orders: 14 },
    { label: 'Tue', revenue: 128000, orders: 19 },
    { label: 'Wed', revenue: 112000, orders: 16 },
    { label: 'Thu', revenue: 165000, orders: 24 },
    { label: 'Fri', revenue: 148000, orders: 21 },
    { label: 'Sat', revenue: 214000, orders: 31 },
    { label: 'Sun', revenue: 196000, orders: 28 },
  ],
  '30D': [
    { label: 'W1', revenue: 642000, orders: 86 },
    { label: 'W2', revenue: 798000, orders: 109 },
    { label: 'W3', revenue: 724000, orders: 97 },
    { label: 'W4', revenue: 948000, orders: 132 },
  ],
  '90D': [
    { label: 'Oct', revenue: 2140000, orders: 318 },
    { label: 'Nov', revenue: 2680000, orders: 389 },
    { label: 'Dec', revenue: 3112000, orders: 424 },
  ],
}

export function RevenueTrendChart({ liveOrderTotal = 0 }) {
  const [range, setRange] = useState('7D')
  const [hoverIdx, setHoverIdx] = useState(null)

  const baseData = CHART_SETS[range]
  const data = baseData.map((d, i) =>
    i === baseData.length - 1 ? { ...d, revenue: d.revenue + liveOrderTotal } : d,
  )

  const maxVal = Math.max(...data.map((d) => d.revenue), 1)
  const w = 620
  const h = 210
  const padX = 28
  const padY = 20
  const stepX = (w - padX * 2) / Math.max(1, data.length - 1)

  const pts = data.map((d, idx) => ({
    ...d,
    x: padX + idx * stepX,
    y: h - padY - (d.revenue / (maxVal * 1.12)) * (h - padY * 2),
  }))

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`
  const activePt = hoverIdx !== null ? pts[hoverIdx] : pts[pts.length - 1]
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0)
  const totalOrders = data.reduce((s, d) => s + d.orders, 0)

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
            Revenue &amp; Orders Trend
          </h3>
          <p className="mt-0.5 text-[12px] font-medium text-slate-500">
            {formatINR(totalRevenue)} GMV • {totalOrders} orders ({range})
          </p>
        </div>
        <div className="flex items-center rounded-xl border border-slate-200/90 bg-slate-50 p-0.5">
          {['7D', '30D', '90D'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRange(r)
                setHoverIdx(null)
              }}
              className={`cursor-pointer rounded-lg px-3 py-1 text-[11.5px] font-semibold transition ${
                range === r ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.1)] ring-1 ring-slate-200/70' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-4">
        <svg viewBox={`0 0 ${w} ${h + 22}`} className="h-[220px] w-full overflow-visible">
          <defs>
            <linearGradient id="pcRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C89B3C" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#C89B3C" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((g) => {
            const y = h - padY - g * (h - padY * 2)
            return (
              <line
                key={g}
                x1={padX}
                x2={w - padX}
                y1={y}
                y2={y}
                stroke="#EFEAE0"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            )
          })}

          <path d={areaPath} fill="url(#pcRevFill)" className="transition-all duration-500" />
          <path
            d={linePath}
            fill="none"
            stroke="#B68A2E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-500"
          />

          {pts.map((p, idx) => {
            const isActive = activePt?.label === p.label
            return (
              <g
                key={p.label}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect x={p.x - stepX / 2} y={0} width={Math.max(stepX, 40)} height={h} fill="transparent" />
                {isActive && (
                  <line x1={p.x} x2={p.x} y1={p.y} y2={h - padY} stroke="#DFC178" strokeDasharray="3 3" strokeWidth="1.5" />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 6 : 3.8}
                  fill={isActive ? '#B68A2E' : '#FFFFFF'}
                  stroke="#B68A2E"
                  strokeWidth="2.2"
                />
                <text
                  x={p.x}
                  y={h + 4}
                  textAnchor="middle"
                  className={`text-[11px] font-semibold ${isActive ? 'fill-slate-900' : 'fill-slate-400'}`}
                >
                  {p.label}
                </text>
              </g>
            )
          })}
        </svg>

        {activePt && (
          <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-[12px]">
            <span className="font-semibold text-slate-600">
              {activePt.label} Snapshot
            </span>
            <span className="font-bold text-slate-900 tabular-nums">
              {formatINR(activePt.revenue)} • {activePt.orders} orders
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function ServiceMixDonut({ orders = [] }) {
  const counts = { sell: 0, buy: 0, repair: 0, warranty: 0 }
  orders.forEach((o) => {
    const k = o.orderType === 'buy' || o.orderType === 'repair' || o.orderType === 'warranty' ? o.orderType : 'sell'
    counts[k] += 1
  })
  const total = Math.max(1, orders.length)
  const items = [
    { key: 'sell', label: 'Sell Phone', count: counts.sell, color: '#B88D3B', bg: 'bg-[#B88D3B]' },
    { key: 'buy', label: 'Buy Phone', count: counts.buy, color: '#D1B16E', bg: 'bg-[#D1B16E]' },
    { key: 'repair', label: 'Repair', count: counts.repair, color: '#E2CFA0', bg: 'bg-[#E2CFA0]' },
    { key: 'warranty', label: 'Warranty', count: counts.warranty, color: '#EFE5CA', bg: 'bg-[#EFE5CA]' },
  ]

  const r = 56
  const circ = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_rgba(15,23,42,0.03)]">
      <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
        Service Mix
      </h3>
      <p className="mt-0.5 text-[12px] font-medium text-slate-500">
        Live distribution across 4 verticals
      </p>

      <div className="my-4 flex items-center justify-center">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle cx="70" cy="70" r={r} fill="none" stroke="#F1F5F9" strokeWidth="16" />
            {items.map((it) => {
              const frac = it.count / total
              const dash = frac * circ
              const curOffset = offset
              offset += dash
              if (it.count === 0) return null
              return (
                <circle
                  key={it.key}
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  stroke={it.color}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={-curOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500"
                />
              )
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[24px] font-black text-slate-900 tabular-nums">{orders.length}</span>
            <span className="text-[10.5px] font-bold text-slate-400 uppercase">Total</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {items.map((it) => {
          const pct = Math.round((it.count / total) * 100)
          return (
            <div key={it.key} className="flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-2 font-bold text-slate-700">
                <span className={`h-2.5 w-2.5 rounded-full ${it.bg}`} />
                {it.label}
              </span>
              <span className="font-extrabold text-slate-900 tabular-nums">
                {it.count} <span className="text-[11px] font-semibold text-slate-400">({pct}%)</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
