// 36+ categorized, order-aware Phone City Help FAQs + Hinglish/English keyword analyzer

function inr(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

export const HELP_CATEGORIES = [
  { id: 'tracking', icon: '📦', label: 'Order & Tracking', sub: 'Status, ETA, delay & slot' },
  { id: 'payment', icon: '💳', label: 'Payment & Refund', sub: 'UPI, COD, EMI & refunds' },
  { id: 'delivery', icon: '🚚', label: 'Delivery & Pickup', sub: 'Open-box, address & visit' },
  { id: 'warranty', icon: '🛡️', label: 'Warranty & Quality', sub: '6-Mo cover & replacement' },
  { id: 'sell', icon: '💰', label: 'Sell Price & Device', sub: 'Price lock, IMEI & box' },
  { id: 'account', icon: '⚙️', label: 'Cancel & Account', sub: 'Cancel, invoice & support' },
]

export function buildAllHelpFaqs(order) {
  const ref = order?.refId || 'PC-XXXX'
  const itemName = order?.itemName || 'your device'
  const isBuy = order?.orderType === 'buy'
  const isCancelled = order?.status === 'cancelled'
  const payMode = (order?.payoutMethod || 'UPI').toUpperCase()
  const priceText = inr(order?.finalPrice || 0)
  const dateText = order?.pickupDateText || (isBuy ? 'Est. 2–3 Days' : 'Assigned soon')
  const addr = [order?.customer?.area, order?.customer?.district, order?.customer?.state, order?.customer?.pincode]
    .filter(Boolean)
    .join(', ') || 'your saved address'
  const phone = order?.customer?.mobile || 'your registered mobile'

  return [
    // 1. ORDER & TRACKING (6)
    {
      id: 'track-status',
      cat: 'tracking',
      q: 'Where is my order right now?',
      keys: ['where', 'status', 'track', 'kaha', 'kahan', 'kab', 'milega', 'order', 'aayega', 'live'],
      a: isCancelled
        ? `Order #${ref} (${itemName}) is cancelled. No active shipment/pickup is scheduled.`
        : `Order #${ref} (${itemName}) is ACTIVE ✅\n• Type: ${isBuy ? 'Buy Order' : 'Sell Pickup'}\n• Scheduled: ${dateText}\n• Location: ${addr}\n\nYou will get a call 30 mins before arrival.`,
    },
    {
      id: 'track-exec',
      cat: 'tracking',
      q: 'When will the executive call me?',
      keys: ['call', 'executive', 'boy', 'agent', 'delivery', 'pickup', 'phone', 'baat', 'kab'],
      a: `Our verified executive calls on ${phone} about 30 minutes before reaching ${addr}. Please keep your phone reachable around ${dateText}.`,
    },
    {
      id: 'track-delay',
      cat: 'tracking',
      q: 'My order seems delayed — why?',
      keys: ['delay', 'late', 'der', 'nahi', 'aaya', 'slow', 'time', 'wait'],
      a: `Sorry for any delay on #${ref}! Delays usually happen due to traffic, weather, or extra quality checks. Our team prioritizes delayed orders automatically. Tap "I want more help" to escalate directly.`,
    },
    {
      id: 'track-reschedule',
      cat: 'tracking',
      q: 'How do I reschedule my date or slot?',
      keys: ['reschedule', 'change', 'date', 'slot', 'time', 'kal', 'parso', 'badal'],
      a: `To change your date/slot for #${ref}:\n1. Close this chat\n2. Open Order Details\n3. Tap "Reschedule Pickup" and pick your new time slot — completely free!`,
    },
    {
      id: 'track-otp',
      cat: 'tracking',
      q: 'Do I need an OTP at delivery / pickup?',
      keys: ['otp', 'code', 'pin', 'verify', 'verification'],
      a: `Yes, a 4-digit security OTP is verified right before handover on ${phone}. Share the OTP only after checking the device (Buy) or receiving your payment (Sell).`,
    },
    {
      id: 'track-multi',
      cat: 'tracking',
      q: 'Where can I see all my past orders?',
      keys: ['all', 'past', 'history', 'previous', 'old', 'purana', 'sab', 'list'],
      a: `All your Buy and Sell orders are saved in the "Orders" tab on the bottom navigation bar. You can filter by Active, Completed, or Cancelled anytime.`,
    },

    // 2. PAYMENT & REFUND (7)
    {
      id: 'pay-mode',
      cat: 'payment',
      q: 'What is my selected payment mode?',
      keys: ['payment', 'mode', 'pay', 'upi', 'cod', 'card', 'emi', 'cash', 'paisa', 'kaise'],
      a: `For order #${ref} (${priceText}), your selected payment mode is **${payMode}**.\n${
        payMode === 'COD'
          ? 'No advance payment required — pay Cash or UPI at your doorstep after checking the box.'
          : isBuy
            ? `Order amount is processed via ${payMode}.`
            : `We pay ${priceText} instantly via ${payMode} BEFORE you hand over your phone!`
      }`,
    },
    {
      id: 'pay-refund-time',
      cat: 'payment',
      q: 'How long does a refund take?',
      keys: ['refund', 'wapas', 'money', 'return', 'days', 'time', 'kitne', 'din', 'back'],
      a: `Refunds for cancelled/returned online orders are initiated instantly:\n• UPI (GPay / PhonePe / Paytm): 2–24 hours\n• Debit / Credit Card: 2–5 working days\n• No-Cost EMI: 5–7 working days\n• COD orders: No money deducted.`,
    },
    {
      id: 'pay-deducted',
      cat: 'payment',
      q: 'Money deducted but order failed?',
      keys: ['deduct', 'cut', 'kat', 'gaya', 'failed', 'pending', 'stuck', 'debited'],
      a: `Don’t worry! If your bank debited money and the order did not confirm, banks automatically reverse failed UPI/Card transactions within 24–48 hours. Save the UTR/transaction ID and tap "I want more help" if needed.`,
    },
    {
      id: 'pay-upi-offer',
      cat: 'payment',
      q: 'How does the ₹1,500 UPI discount work?',
      keys: ['1500', 'discount', 'offer', 'coupon', 'upi', 'off', 'sasta', 'chhut'],
      a: `On Buy orders above ₹5,000, choosing **UPI** (GPay, PhonePe, Paytm, BHIM) automatically applies an instant **₹1,500 discount** at checkout — no coupon code needed!`,
    },
    {
      id: 'pay-emi',
      cat: 'payment',
      q: 'Is No-Cost EMI really 0% interest?',
      keys: ['emi', 'interest', 'kist', 'month', 'monthly', 'tenure', 'card'],
      a: `Yes! Phone City offers 3, 6, 9 & 12-month No-Cost EMI options on Buy orders. Your payable amount is split evenly without hidden interest charges.`,
    },
    {
      id: 'pay-sell-when',
      cat: 'payment',
      q: 'When do I get paid when selling my phone?',
      keys: ['sell', 'payout', 'instant', 'before', 'handover', 'milenge', 'bechne'],
      a: `When selling, our executive checks your device for 5 minutes and transfers **${priceText} instantly** to your UPI/QR/Bank/Cash **BEFORE** taking the phone.`,
    },
    {
      id: 'pay-invoice',
      cat: 'payment',
      q: 'Will I get a proper GST invoice / bill?',
      keys: ['bill', 'invoice', 'gst', 'receipt', 'pdf', 'mail', 'gmail'],
      a: `Yes! A verified Phone City GST invoice / digital pickup receipt for #${ref} is sent to your email (${order?.customer?.email || 'your registered email'}) once completed.`,
    },

    // 3. DELIVERY & PICKUP (6)
    {
      id: 'del-openbox',
      cat: 'delivery',
      q: 'Is open-box delivery check allowed?',
      keys: ['open', 'box', 'check', 'inspect', 'khol', 'dekh', 'seal'],
      a: `Yes! You can inspect the device, screen, body, accessories, and power it ON right in front of the delivery executive before sharing your OTP.`,
    },
    {
      id: 'del-fee',
      cat: 'delivery',
      q: 'Are there any delivery or pickup charges?',
      keys: ['charge', 'fee', 'free', 'shipping', 'visit', 'kiraya', 'paisa'],
      a: `• Buy Delivery: **FREE** across India\n• Sell Doorstep Pickup: **FREE** (0% commission)\n• Repair Doorstep Visit: Transparent Part Cost + flat **₹150** fitting/visit charge`,
    },
    {
      id: 'del-address',
      cat: 'delivery',
      q: 'Can I change my delivery / pickup address?',
      keys: ['address', 'location', 'pincode', 'village', 'city', 'pata', 'change'],
      a: `Your current address for #${ref} is:\n**${addr}**\n\nBefore dispatch/arrival, tap "I want more help" to request an address update with our support team.`,
    },
    {
      id: 'del-missing',
      cat: 'delivery',
      q: 'Charger, cable or box missing in parcel?',
      keys: ['charger', 'cable', 'box', 'missing', 'nahi', 'mila', 'dabba', 'accessory'],
      a: `Every certified Buy phone includes: Device, Compatible Fast Charger & Cable, SIM Ejector, and Warranty Card. If anything is missing, note it before OTP or message us on WhatsApp within 24 hours for a free dispatch.`,
    },
    {
      id: 'del-prepare',
      cat: 'delivery',
      q: 'How should I prepare my phone for pickup?',
      keys: ['prepare', 'backup', 'reset', 'sim', 'data', 'ready', 'format', 'delete'],
      a: `Quick 4-step checklist before selling:\n1. Backup photos & WhatsApp chats\n2. Remove SIM & memory card\n3. Sign out of iCloud / Google / Mi account\n4. Factory reset (or our executive can help safely!)`,
    },
    {
      id: 'del-not-home',
      cat: 'delivery',
      q: 'What if I am not at home during arrival?',
      keys: ['home', 'ghar', 'absent', 'busy', 'available', 'bahar', 'miss'],
      a: `No worries! Just ask someone at home to coordinate, or tap "Reschedule Pickup" in Order Details to shift to another slot for free.`,
    },

    // 4. WARRANTY & QUALITY (6)
    {
      id: 'war-period',
      cat: 'warranty',
      q: 'How long is the warranty on Buy phones?',
      keys: ['warranty', 'guarantee', 'month', 'cover', 'kitne', 'din', 'mahine'],
      a: `All Phone City certified smartphones and earbuds carry a **6-Month Warranty** (Laptops carry **12-Month Warranty**), plus a **7-Day Easy Replacement** window.`,
    },
    {
      id: 'war-replace',
      cat: 'warranty',
      q: 'How do I claim 7-day replacement?',
      keys: ['replace', 'replacement', 'exchange', 'fault', 'kharab', 'badal', 'defect'],
      a: `If you spot any hardware defect within 7 days of delivery:\n1. Keep your Order ID #${ref} & box\n2. Message us via "I want more help" / WhatsApp\n3. Our team verifies & arranges a free swap or full refund.`,
    },
    {
      id: 'war-32pt',
      cat: 'warranty',
      q: 'What is the 32-Point Quality Check?',
      keys: ['32', 'quality', 'check', 'test', 'certified', 'original', 'real', 'fake', 'asli'],
      a: `Every certified device passes 32 hardware tests: OLED/LCD touch, cameras, speakers, mic, 5G/Wi-Fi, charging port, Face ID/Fingerprint, clean IMEI, and battery health (88%+ guaranteed).`,
    },
    {
      id: 'war-battery',
      cat: 'warranty',
      q: 'What battery health is guaranteed?',
      keys: ['battery', 'health', 'backup', 'drain', 'percent', 'mah', 'charge'],
      a: `Certified Buy phones guarantee **88%–99% battery health** at delivery. If battery health drops below 80% during normal use within warranty, we replace it free!`,
    },
    {
      id: 'war-damage',
      cat: 'warranty',
      q: 'Does warranty cover screen crack or water?',
      keys: ['crack', 'broken', 'water', 'liquid', 'pani', 'tut', 'damage', 'glass'],
      a: `Warranty covers internal manufacturing/hardware faults. Accidental physical drops, cracked glass, or liquid damage are not covered under standard warranty — though Phone City Repair offers discounted fixes!`,
    },
    {
      id: 'war-repair',
      cat: 'warranty',
      q: 'Is repair service also covered by warranty?',
      keys: ['repair', 'screen', 'fix', 'service', 'part', 'fitting'],
      a: `Yes! All Phone City doorstep repairs include up to **6-Month Part Warranty** and a transparent **Part Cost + ₹150 visit charge** bill.`,
    },

    // 5. SELL PRICE & DEVICE (6)
    {
      id: 'sell-lock',
      cat: 'sell',
      q: 'Is my sell quote price really locked?',
      keys: ['lock', 'fixed', 'final', 'guarantee', 'same', 'kimat', 'price'],
      a: `Yes! As long as your phone matches the condition answers you picked during the quote, you receive the exact locked payout (**${priceText}**) with 0% commission.`,
    },
    {
      id: 'sell-cut',
      cat: 'sell',
      q: 'Why might price decrease during pickup?',
      keys: ['cut', 'less', 'kam', 'kyu', 'decrease', 'reduce', 'deduct', 'difference'],
      a: `Price only adjusts if an undisclosed issue is spotted during physical inspection (e.g., hidden display line, dead speaker, camera dust, or cracked back glass). You can always decline with ZERO cancellation fee!`,
    },
    {
      id: 'sell-region',
      cat: 'sell',
      q: 'Indian vs Global iPhone — what is the difference?',
      keys: ['indian', 'global', 'imported', 'dubai', 'usa', 'region', 'facetime', 'iphone'],
      a: `Indian iPhones are purchased in India (full warranty & FaceTime Audio/Video support). Global/imported iPhones have slightly lower resale value (~8%) due to warranty and regional band differences.`,
    },
    {
      id: 'sell-imei',
      cat: 'sell',
      q: 'Where do I find my 15-digit IMEI number?',
      keys: ['imei', 'serial', 'number', 'dial', '06', 'check', 'kahan'],
      a: `Just open your Phone dialer and type ***#06#** — your 15-digit IMEI appears instantly! For dual-SIM phones, either IMEI works.`,
    },
    {
      id: 'sell-box',
      cat: 'sell',
      q: 'Can I sell my phone without box or bill?',
      keys: ['without', 'bina', 'bill', 'box', 'charger', 'missing', 'dabba', 'rasid'],
      a: `Yes, you can still sell your phone with just a valid government ID. Missing original bill/box/charger only applies a small standard deduction shown transparently during the quote.`,
    },
    {
      id: 'sell-lock-emi',
      cat: 'sell',
      q: 'Can I sell an iCloud locked or EMI phone?',
      keys: ['icloud', 'google', 'mi', 'lock', 'finance', 'emi', 'baki', 'pending', 'chori'],
      a: `No — we strictly buy genuine, unlocked devices with no active iCloud/Google/Mi lock and no unpaid EMI/finance balance for complete legal safety.`,
    },

    // 6. CANCEL & ACCOUNT (5)
    {
      id: 'acc-cancel',
      cat: 'account',
      q: 'How do I cancel this order?',
      keys: ['cancel', 'stop', 'band', 'hatana', 'hatao', 'delete', 'nahi', 'chahiye'],
      a: isCancelled
        ? `Order #${ref} is already cancelled.`
        : `To cancel #${ref} for FREE:\n1. Go back to Order Details\n2. Tap the red **Cancel** button\n3. Confirm — zero penalty applies!`,
    },
    {
      id: 'acc-cancel-fee',
      cat: 'account',
      q: 'Is there any cancellation charge?',
      keys: ['penalty', 'fine', 'charge', 'fee', 'cancel'],
      a: `No! Cancelling any Phone City Buy, Sell, or Repair order before completion is **100% FREE** with zero penalty.`,
    },
    {
      id: 'acc-reorder',
      cat: 'account',
      q: 'Can I re-order a cancelled phone?',
      keys: ['reorder', 'again', 'dubara', 'phir', 'buy', 'sell'],
      a: `Yes! Open the Home or Categories tab anytime to pick the model again at current live prices and lock a fresh order.`,
    },
    {
      id: 'acc-contact',
      cat: 'account',
      q: 'How do I update my mobile number or Gmail?',
      keys: ['mobile', 'number', 'email', 'gmail', 'update', 'edit', 'naam', 'name'],
      a: `For active order #${ref}, contact our team via WhatsApp/Call below to update your delivery phone or email immediately.`,
    },
    {
      id: 'acc-human',
      cat: 'account',
      q: 'I want to talk to a real support person',
      keys: ['human', 'person', 'agent', 'team', 'call', 'whatsapp', 'support', 'manager', 'help', 'baat'],
      a: `Our Phone City Support Team is live **9 AM – 9 PM** (All 7 Days).\nTap **WhatsApp** or **Call Team** below for instant human assistance on #${ref}!`,
    },
  ]
}

// Lightweight English + Hinglish word analyzer returning ranked best FAQ matches
export function analyzeUserQuestion(text, faqs) {
  const clean = (text || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .trim()
  if (!clean) return { best: null, related: [] }

  const words = clean.split(/\s+/).filter((w) => w.length >= 2)
  const scored = faqs
    .map((faq) => {
      let score = 0
      const qLower = faq.q.toLowerCase()
      const aLower = faq.a.toLowerCase()
      words.forEach((w) => {
        if (faq.keys.some((k) => k === w)) score += 6
        else if (faq.keys.some((k) => k.startsWith(w) || (w.length >= 4 && w.startsWith(k)))) score += 3.5
        if (qLower.includes(w)) score += 3
        else if (w.length >= 4 && aLower.includes(w)) score += 1
      })
      return { faq, score }
    })
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score)

  return {
    best: scored[0]?.score >= 4 ? scored[0].faq : null,
    related: scored.slice(scored[0]?.score >= 4 ? 1 : 0, 4).map((s) => s.faq),
  }
}
