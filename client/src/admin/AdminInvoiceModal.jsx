import { useState } from 'react'
import logoMascotImg from '../assets/logo-mascot.png'
import { formatINR } from './adminStore'

const REJECT_CHIPS = [
  'Customer unreachable',
  'Price / condition mismatch',
  'Customer requested cancel',
  'Stock / part unavailable',
  'Duplicate or invalid details',
]

// ─── 1. 2-STEP SAFE REJECT / CANCEL MODAL (Reason Required + Double Confirm) ──
export function RejectConfirmModal({ target, onCancel, onConfirm }) {
  const [step, setStep] = useState(1)
  const [reason, setReason] = useState('')

  if (!target) return null
  const isClaim = target.kind === 'claim'
  const label = isClaim ? 'Claim' : 'Order'
  const actionWord = target.actionLabel || (isClaim ? 'Reject' : 'Cancel / Reject')
  const trimmed = reason.trim()

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-stone-900/45 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-rose-200/80 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.24)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-rose-100 bg-rose-50/70 px-5 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200/80">
              Step {step} of 2 • Safety Check
            </span>
            <h3 className="mt-1.5 text-[17px] font-bold text-slate-900">
              {step === 1 ? `${actionWord} ${label} #${target.refId}` : `Final Confirm: ${actionWord}?`}
            </h3>
            <p className="text-[11.5px] font-medium text-slate-500">
              {target.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-lg text-slate-500 ring-1 ring-slate-200 hover:text-slate-900"
          >
            ×
          </button>
        </div>

        {step === 1 ? (
          <div className="space-y-4 p-5">
            <div>
              <p className="mb-2 text-[11.5px] font-bold text-slate-600">
                Select or write reason (required) *
              </p>
              <div className="flex flex-wrap gap-1.5">
                {REJECT_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setReason(chip)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      reason === chip
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Write clear reason why this order/claim is being rejected..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-[12.5px] font-medium text-slate-900 focus:border-rose-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-100"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Keep {label}
              </button>
              <button
                type="button"
                disabled={trimmed.length < 3}
                onClick={() => setStep(2)}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next: Confirm →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-[12.5px]">
              <p className="font-bold text-rose-800">
                Please double-check before rejecting #{target.refId}:
              </p>
              <p className="mt-2 rounded-xl border border-rose-200/80 bg-white px-3 py-2 font-medium text-slate-800">
                Reason: “{trimmed}”
              </p>
              <p className="mt-2 text-[11.5px] font-medium text-rose-700">
                This will cancel/reject the {label.toLowerCase()} and send this reason to the customer&apos;s live notification bell.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                ← Change Reason
              </button>
              <button
                type="button"
                onClick={() => onConfirm(trimmed)}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-[12px] font-bold text-white shadow-sm transition hover:bg-rose-700"
              >
                Yes, Reject {label}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── 2. PROFESSIONAL GST INVOICE / BILL GENERATOR (Logo + Print + Download) ───
export function InvoiceModal({ order, settings, onClose }) {
  if (!order) return null

  const gstPct = Number(settings?.gstPct ?? 18)
  const total = Number(order.finalPrice) || 0
  const isSell = order.orderType === 'sell'
  const taxable = isSell ? total : total / (1 + gstPct / 100)
  const gstTotal = isSell ? 0 : total - taxable
  const cgst = gstTotal / 2
  const sgst = gstTotal / 2

  const docTitle =
    order.orderType === 'sell'
      ? 'Purchase Receipt & Payout Bill'
      : order.orderType === 'repair'
        ? 'Service Repair Tax Invoice'
        : order.orderType === 'warranty'
          ? 'Warranty Certificate & Tax Invoice'
          : 'Tax Invoice (GST)'

  const invoiceNo = `INV-${order.refId}`
  const dateStr = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const storeName = settings?.storeName || 'Phone City'
  const storeAddress = settings?.address || 'Saidulajaib Extension, South Delhi - 110068'
  const storePhone = settings?.phone || '+91 98112 45600'

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadHTML = () => {
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>${invoiceNo} — ${storeName}</title>
<style>
  body { font-family: Arial, sans-serif; color:#0f172a; background:#f8fafc; margin:0; padding:24px; }
  .sheet { max-width:780px; margin:0 auto; background:#fff; border:1px solid #e5d8b8; border-radius:16px; padding:32px; }
  .row { display:flex; justify-content:space-between; align-items:flex-start; gap:20px; }
  .brand { font-size:22px; font-weight:800; margin:0; }
  .muted { color:#64748b; font-size:12px; line-height:1.5; }
  table { width:100%; border-collapse:collapse; margin-top:20px; font-size:13px; }
  th, td { border-bottom:1px solid #e2e8f0; padding:10px 8px; text-align:left; }
  th { background:#fcf7ea; font-size:11px; text-transform:uppercase; color:#5c410c; }
  .right { text-align:right; }
  .total { font-size:18px; font-weight:800; color:#0f172a; }
  .badge { display:inline-block; padding:3px 10px; border-radius:999px; background:#f7e9c4; color:#5c410c; font-size:11px; font-weight:700; }
  @media print { body { background:#fff; padding:0; } .sheet { border:none; } }
</style></head><body><div class="sheet">
  <div class="row">
    <div><h1 class="brand">${storeName}</h1><div class="muted">${storeAddress}<br/>Phone: ${storePhone}<br/>GSTIN: 07AABCP4928K1Z5</div></div>
    <div style="text-align:right"><span class="badge">${docTitle}</span><div class="muted" style="margin-top:8px"><strong>Invoice No:</strong> ${invoiceNo}<br/><strong>Order Ref:</strong> #${order.refId}<br/><strong>Date:</strong> ${dateStr}</div></div>
  </div>
  <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
  <div class="row">
    <div><div class="muted"><strong>${isSell ? 'Seller / Customer' : 'Billed To'}</strong></div><div style="font-weight:700;margin-top:4px">${order.customer?.name || 'Customer'}</div><div class="muted">+91 ${order.customer?.mobile || ''}<br/>${order.customer?.area || ''}, ${order.customer?.district || ''} ${order.customer?.state || ''} - ${order.customer?.pincode || ''}</div></div>
    <div style="text-align:right"><div class="muted"><strong>Payment Mode:</strong> ${(order.payoutMethod || 'UPI').toUpperCase()}<br/><strong>Status:</strong> ${(order.status || 'pending').toUpperCase()}<br/>${order.imei ? `<strong>IMEI:</strong> ${order.imei}` : ''}</div></div>
  </div>
  <table><thead><tr><th>#</th><th>Item & Description</th><th>HSN/SAC</th><th class="right">Amount</th></tr></thead><tbody>
    <tr><td>1</td><td><strong>${order.itemName}</strong><br/><span class="muted">${order.variantLabel || 'Standard Variant'}</span></td><td>8517</td><td class="right">${formatINR(taxable)}</td></tr>
  </tbody></table>
  <table style="max-width:300px;margin-left:auto;margin-top:12px"><tbody>
    <tr><td class="muted">${isSell ? 'Agreed Buyback Value' : 'Taxable Subtotal'}</td><td class="right">${formatINR(taxable)}</td></tr>
    ${isSell ? '' : `<tr><td class="muted">CGST (${(gstPct / 2).toFixed(1)}%)</td><td class="right">${formatINR(cgst)}</td></tr><tr><td class="muted">SGST (${(gstPct / 2).toFixed(1)}%)</td><td class="right">${formatINR(sgst)}</td></tr>`}
    <tr><td class="total">${isSell ? 'Net Payout' : 'Grand Total'}</td><td class="right total">${formatINR(total)}</td></tr>
  </tbody></table>
  <div class="row" style="margin-top:36px;padding-top:16px;border-top:1px dashed #cbd5e1">
    <div class="muted">Thank you for choosing ${storeName}!<br/>Computer-generated bill • 7-day replacement policy applies.</div>
    <div style="text-align:right;font-size:12px"><strong>For ${storeName}</strong><br/><br/>Authorized Signatory</div>
  </div>
</div></body></html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${invoiceNo}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-stone-900/45 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
    >
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #pc-printable-invoice, #pc-printable-invoice * { visibility: visible; }
          #pc-printable-invoice { position: fixed; left: 0; top: 0; width: 100%; padding: 24px; background: #fff; box-shadow: none !important; border: none !important; }
          .pc-no-print { display: none !important; }
        }
      `}</style>

      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#EAE0C8] bg-white shadow-[0_24px_64px_rgba(15,23,42,0.24)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div className="pc-no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] bg-[#FCF7EA] px-5 py-3">
          <div>
            <p className="text-[13.5px] font-bold text-[#4A350B]">{docTitle}</p>
            <p className="text-[11px] font-medium text-[#7A6027]">#{invoiceNo} • Ready to Print or Download</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer rounded-xl border border-[#E5C989] bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-[#5C410C] shadow-xs hover:bg-[#F7E9C4]/60"
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadHTML}
              className="cursor-pointer rounded-xl border border-[#DFC178] bg-[#F7E9C4] px-3.5 py-1.5 text-[11.5px] font-bold text-[#4A350B] shadow-xs hover:bg-[#F0DCA6]"
            >
              ↓ Download Bill
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-slate-500 hover:text-slate-900"
            >
              ×
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div id="pc-printable-invoice" className="flex-1 overflow-y-auto bg-white p-6 sm:p-8">
          {/* Header with Logo */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E8D8B5] bg-[#FCF7EA] p-2">
                <img src={logoMascotImg} alt={storeName} className="h-full w-full object-contain" />
              </div>
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">{storeName}</h2>
                <p className="text-[11.5px] font-medium text-slate-500">{storeAddress}</p>
                <p className="text-[11px] font-medium text-slate-500">
                  {storePhone} • GSTIN: <span className="font-mono font-semibold text-slate-700">07AABCP4928K1Z5</span>
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block rounded-full border border-[#E5C989] bg-[#FCF7EA] px-3 py-1 text-[10.5px] font-bold text-[#5C410C]">
                {docTitle}
              </span>
              <p className="mt-2 font-mono text-[12px] font-bold text-slate-800">{invoiceNo}</p>
              <p className="text-[11.5px] font-medium text-slate-500">Order Ref: #{order.refId}</p>
              <p className="text-[11.5px] font-medium text-slate-500">Date: {dateStr}</p>
            </div>
          </div>

          {/* Customer & Payment Metadata */}
          <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-[#FAF9F6] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                {isSell ? 'Seller / Customer Details' : 'Billed To'}
              </p>
              <p className="mt-1 text-[14px] font-bold text-slate-900">{order.customer?.name || 'Customer'}</p>
              <p className="text-[12px] font-semibold text-slate-600">+91 {order.customer?.mobile || '—'}</p>
              {order.customer?.email && <p className="text-[11.5px] text-slate-500">{order.customer.email}</p>}
              <p className="mt-1 text-[11.5px] font-medium text-slate-600">
                {order.customer?.area || ''}{order.customer?.district ? `, ${order.customer.district}` : ''}
                {order.customer?.state ? `, ${order.customer.state}` : ''}
                {order.customer?.pincode ? ` — ${order.customer.pincode}` : ''}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Invoice Summary</p>
              <p className="mt-1 text-[12px] font-medium text-slate-600">
                Payment Mode: <span className="font-bold uppercase text-slate-900">{order.payoutMethod || 'UPI'}</span>
              </p>
              <p className="mt-0.5 text-[12px] font-medium text-slate-600">
                Order Status: <span className="font-bold capitalize text-slate-900">{order.status === 'scheduled' ? 'Confirmed' : order.status}</span>
              </p>
              {order.imei && (
                <p className="mt-0.5 font-mono text-[11.5px] font-semibold text-slate-700">
                  IMEI: {order.imei}
                </p>
              )}
              <p className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                Assigned: {order.assignedTo || 'Phone City Hub'}
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#FCF7EA] text-[10.5px] font-bold tracking-wide text-[#5C410C] uppercase">
                <tr>
                  <th className="px-4 py-2.5">#</th>
                  <th className="px-4 py-2.5">Device / Service Description</th>
                  <th className="px-3 py-2.5">HSN</th>
                  <th className="px-3 py-2.5 text-center">Qty</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-500">1</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{order.itemName}</p>
                    <p className="text-[11px] font-medium text-slate-500">
                      {order.variantLabel || 'Standard Variant'}
                      {order.orderType === 'buy' ? ' • 32-Point Certified • 6-Mo Warranty' : ''}
                    </p>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11.5px] text-slate-500">8517</td>
                  <td className="px-3 py-3 text-center font-semibold text-slate-700">1</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatINR(taxable)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* GST Totals Breakdown */}
          <div className="mt-5 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 rounded-2xl border border-[#EAE0C8] bg-[#FCF7EA]/60 p-4 text-[12.5px]">
              <div className="flex justify-between text-slate-600">
                <span>{isSell ? 'Agreed Buyback Value' : 'Taxable Subtotal'}</span>
                <span className="font-semibold tabular-nums">{formatINR(taxable)}</span>
              </div>
              {!isSell && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST ({(gstPct / 2).toFixed(1)}%)</span>
                    <span className="font-semibold tabular-nums">{formatINR(cgst)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST ({(gstPct / 2).toFixed(1)}%)</span>
                    <span className="font-semibold tabular-nums">{formatINR(sgst)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-[#E5C989] pt-2 text-[15px] font-extrabold text-slate-900">
                <span>{isSell ? 'Net Payout Amount' : 'Grand Total'}</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>
          </div>

          {/* Footer & Signatory */}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-slate-300 pt-5 text-[11px] text-slate-500">
            <div>
              <p className="font-bold text-slate-700">Terms &amp; Assurance</p>
              <p className="mt-0.5">
                {isSell
                  ? 'Device ownership transferred with verified ID & IMEI. Instant payout completed.'
                  : 'Genuine device/parts backed by Phone City warranty. Computer-generated GST bill.'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-800">For {storeName}</p>
              <p className="mt-5 border-t border-slate-300 pt-1 text-[10.5px] font-semibold text-slate-500">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
