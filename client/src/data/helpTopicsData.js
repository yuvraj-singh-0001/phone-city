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

// Dedicated main Support Tab categories: Sell, Buy, Repair, Warranty Claim, Get Warranty + Orders & Help
export const SUPPORT_HUB_CATEGORIES = [
  { id: 'sell', icon: '💰', label: 'Sell Phone', sub: 'Price lock, pickup, IMEI & payout' },
  { id: 'buy', icon: '🛍️', label: 'Buy Phone', sub: 'Orders, open-box, EMI & refund' },
  { id: 'repair', icon: '🔧', label: 'Repair Service', sub: 'Screen, battery, ₹150 visit & parts' },
  { id: 'warranty-claim', icon: '🛡️', label: 'Warranty Claim', sub: 'Claim 6-Mo cover & replacement' },
  { id: 'warranty-buy', icon: '✨', label: 'Get Warranty', sub: 'Buy extended & damage protection' },
  { id: 'account', icon: '📦', label: 'Orders & Help', sub: 'Track, cancel, address & live team' },
]

export function buildSupportHubFaqs(order) {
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
  const email = order?.customer?.email || 'your registered email'

  return [
    // 1. SELL PHONE (8)
    {
      id: 'hub-sell-lock',
      cat: 'sell',
      q: 'Is my sell quote price really locked?',
      keys: ['sell', 'lock', 'fixed', 'final', 'price', 'kimat', 'bech', 'quote'],
      a: `Yes! When your phone matches the condition answers you selected in the 60s quote, you get the exact locked payout${order && !isBuy ? ` (**${priceText}**)` : ''} with **0% commission** and FREE doorstep pickup.`,
    },
    {
      id: 'hub-sell-when-paid',
      cat: 'sell',
      q: 'When and how do I get paid when selling?',
      keys: ['sell', 'paid', 'payout', 'upi', 'cash', 'bank', 'qr', 'paisa', 'kab', 'milenge'],
      a: `Our executive completes a quick 5-minute physical check at your doorstep and transfers your payout **instantly via UPI / QR / Bank / Cash BEFORE** taking your device.`,
    },
    {
      id: 'hub-sell-cut',
      cat: 'sell',
      q: 'Why can my sell price decrease during pickup?',
      keys: ['cut', 'less', 'kam', 'kyu', 'decrease', 'reduce', 'deduct', 'pickup', 'difference'],
      a: `Price only changes if an undisclosed issue is found during pickup inspection (hidden display line, broken back glass, speaker/camera fault, or heavy dents). You can always decline with **ZERO cancellation fee**!`,
    },
    {
      id: 'hub-sell-box',
      cat: 'sell',
      q: 'Can I sell without original box, charger or bill?',
      keys: ['without', 'bina', 'box', 'bill', 'charger', 'dabba', 'rasid', 'missing'],
      a: `Yes! You can sell your phone with just a valid Government ID (Aadhaar/PAN). Missing box, bill, or charger only applies a small standard deduction shown transparently in your quote.`,
    },
    {
      id: 'hub-sell-imei',
      cat: 'sell',
      q: 'How do I find my 15-digit IMEI number?',
      keys: ['imei', 'serial', 'number', 'dial', '06', 'check', 'kahan'],
      a: `Open your Phone dialer and dial ***#06#** — your 15-digit IMEI appears instantly! For dual-SIM phones, either IMEI works.`,
    },
    {
      id: 'hub-sell-region',
      cat: 'sell',
      q: 'Indian vs Global iPhone — price difference?',
      keys: ['indian', 'global', 'imported', 'dubai', 'usa', 'iphone', 'facetime', 'region'],
      a: `Indian iPhones are bought in India (full FaceTime & India warranty support). Global/imported iPhones have ~8% lower resale value due to regional band and warranty differences.`,
    },
    {
      id: 'hub-sell-prepare',
      cat: 'sell',
      q: 'How should I prepare my phone before pickup?',
      keys: ['prepare', 'backup', 'reset', 'sim', 'data', 'format', 'ready', 'delete'],
      a: `4-step checklist before handover:\n1. Backup photos & WhatsApp chats\n2. Remove SIM & SD card\n3. Sign out of iCloud / Google / Mi account\n4. Factory reset (or our executive helps you safely!)`,
    },
    {
      id: 'hub-sell-lock-emi',
      cat: 'sell',
      q: 'Can I sell an iCloud-locked or EMI phone?',
      keys: ['icloud', 'google', 'mi', 'lock', 'emi', 'finance', 'baki', 'pending'],
      a: `No — for legal safety, we only buy genuine unlocked devices with **zero active iCloud/Google/Mi lock** and **no unpaid EMI / finance balance**.`,
    },

    // 2. BUY PHONE (8)
    {
      id: 'hub-buy-quality',
      cat: 'buy',
      q: 'Are Phone City Buy phones genuine & tested?',
      keys: ['buy', 'genuine', 'original', 'real', 'fake', '32', 'quality', 'certified', 'asli'],
      a: `Yes! Every Buy phone passes our **32-Point Quality Check** (display touch, cameras, speaker, mic, 5G/Wi-Fi, Face ID/Fingerprint, clean IMEI & **88%+ battery health**) and includes a **6-Month Warranty** (Laptops: **12-Month**).`,
    },
    {
      id: 'hub-buy-openbox',
      cat: 'buy',
      q: 'Can I check the phone before sharing OTP?',
      keys: ['open', 'box', 'check', 'inspect', 'otp', 'delivery', 'khol', 'dekh'],
      a: `100% Yes! Open-box delivery check is included. Power ON the device, inspect screen, body & accessories in front of our delivery executive, and share the OTP only when satisfied.`,
    },
    {
      id: 'hub-buy-upi-offer',
      cat: 'buy',
      q: 'How do I get the ₹1,500 UPI instant discount?',
      keys: ['1500', 'upi', 'discount', 'offer', 'coupon', 'off', 'sasta', 'gpay', 'phonepe', 'paytm'],
      a: `On Buy orders above ₹5,000, simply pick **UPI** (GPay, PhonePe, Paytm, or BHIM) at checkout — **₹1,500 instant discount** applies automatically with no coupon code needed!`,
    },
    {
      id: 'hub-buy-emi',
      cat: 'buy',
      q: 'Is No-Cost EMI & Cash on Delivery available?',
      keys: ['emi', 'cod', 'cash', 'delivery', 'kist', 'month', 'interest', 'payment'],
      a: `Yes! We offer both:\n• **Cash on Delivery (COD)** — pay after open-box check\n• **No-Cost EMI** — 3, 6, 9 & 12-month easy plans with 0% hidden interest.`,
    },
    {
      id: 'hub-buy-box-items',
      cat: 'buy',
      q: 'What comes inside the Buy phone box?',
      keys: ['box', 'inside', 'charger', 'cable', 'accessory', 'dabba', 'missing', 'kya', 'milega'],
      a: `Every certified Buy order includes: Device, Compatible Fast Charger & Cable, SIM Ejector Pin, Warranty Card, and GST Invoice. If anything is missing, WhatsApp us within 24 hours for free dispatch.`,
    },
    {
      id: 'hub-buy-refund',
      cat: 'buy',
      q: 'How long does a Buy refund take?',
      keys: ['refund', 'wapas', 'return', 'money', 'days', 'kitne', 'din', 'back'],
      a: `Refunds start instantly after cancellation/return:\n• UPI: **2–24 hours**\n• Debit / Credit Card: **2–5 working days**\n• No-Cost EMI: **5–7 working days**\n• COD: Zero amount deducted.`,
    },
    {
      id: 'hub-buy-deducted',
      cat: 'buy',
      q: 'Money deducted but Buy order not confirmed?',
      keys: ['deduct', 'cut', 'kat', 'failed', 'pending', 'stuck', 'debited'],
      a: `No need to worry! Failed UPI/Card debits auto-reverse to your bank within **24–48 hours**. Save the UTR/transaction ID and tap **I want more help** if it takes longer.`,
    },
    {
      id: 'hub-buy-invoice',
      cat: 'buy',
      q: 'Will I receive a proper GST invoice / bill?',
      keys: ['bill', 'invoice', 'gst', 'pdf', 'receipt', 'email', 'gmail'],
      a: `Yes! Your GST invoice is emailed directly to **${email}** once your order is confirmed & delivered — valid for warranty claims anytime.`,
    },

    // 3. REPAIR SERVICE (7)
    {
      id: 'hub-rep-price',
      cat: 'repair',
      q: 'How does Phone City Repair pricing work?',
      keys: ['repair', 'price', 'charge', 'fee', '150', 'visit', 'cost', 'kitna', 'kharch'],
      a: `100% transparent pricing: **Genuine Part Cost + flat ₹150 doorstep visit & fitting charge**.\nYou pay only AFTER the repair is completed and tested in front of you!`,
    },
    {
      id: 'hub-rep-parts',
      cat: 'repair',
      q: 'Which repairs do you offer at doorstep?',
      keys: ['repair', 'screen', 'display', 'battery', 'charging', 'port', 'speaker', 'mic', 'back', 'glass', 'camera', 'button'],
      a: `We fix almost everything right at your doorstep:\n• Display / Broken Screen replacement\n• Battery replacement\n• Charging Port & Data Cable\n• Speaker, Mic & Ear Receiver\n• Back Glass, Camera Lens & Buttons`,
    },
    {
      id: 'hub-rep-time',
      cat: 'repair',
      q: 'How fast is doorstep mobile repair?',
      keys: ['time', 'fast', '60', '30', 'min', 'minutes', 'hour', 'kitna', 'der', 'jaldi'],
      a: `Most screen, battery, speaker & charging-port repairs finish in **30–60 minutes** right in front of you at home or office — no need to submit your phone overnight!`,
    },
    {
      id: 'hub-rep-warranty',
      cat: 'repair',
      q: 'Do repaired parts come with warranty?',
      keys: ['repair', 'warranty', 'guarantee', 'part', 'screen', 'battery', 'cover'],
      a: `Yes! Every replaced part carries up to **6-Month Repair Warranty** covering touch glitches, display dead pixels, battery drain defects & fitting faults.`,
    },
    {
      id: 'hub-rep-data',
      cat: 'repair',
      q: 'Is my phone data safe during repair?',
      keys: ['data', 'safe', 'photo', 'reset', 'backup', 'privacy', 'password'],
      a: `Completely safe! Repairs happen right in front of you at your doorstep without wiping your data. You never need to share personal apps or photos.`,
    },
    {
      id: 'hub-rep-genuine',
      cat: 'repair',
      q: 'Are original / OEM quality parts used?',
      keys: ['original', 'oem', 'quality', 'genuine', 'asli', 'fake', 'display', 'battery'],
      a: `Yes — we only use OEM-grade tested parts matched to your exact phone model, sealed & verified with you before installation.`,
    },
    {
      id: 'hub-rep-water',
      cat: 'repair',
      q: 'Do you repair water-damaged or dead phones?',
      keys: ['water', 'liquid', 'pani', 'dead', 'band', 'switch', 'motherboard', 'on'],
      a: `Yes! Switch the phone OFF immediately and book a **Water Damage / Diagnosis** visit. Our technician inspects motherboard corrosion and shares a clear repair quote before proceeding.`,
    },

    // 4. WARRANTY CLAIM (7)
    {
      id: 'hub-wc-how',
      cat: 'warranty-claim',
      q: 'How do I claim my Phone City warranty?',
      keys: ['claim', 'warranty', 'kaise', 'karu', 'process', 'steps', 'how', 'file', 'issue', 'problem'],
      a: `Claiming warranty is super simple:\n1. Keep your **Order ID / GST Invoice** (or IMEI)\n2. Tap **I want more help** or **WhatsApp** below\n3. Share a short photo/video of the issue\n4. We arrange a **FREE doorstep check, repair, or swap**!`,
    },
    {
      id: 'hub-wc-7day',
      cat: 'warranty-claim',
      q: 'How does the 7-Day Easy Replacement work?',
      keys: ['7', 'day', 'replace', 'replacement', 'exchange', 'badal', 'defect', 'fault', 'return'],
      a: `If you spot any hardware fault within **7 days of delivery**, we provide a **FREE replacement device or full refund** after a quick doorstep verification.`,
    },
    {
      id: 'hub-wc-covered',
      cat: 'warranty-claim',
      q: 'What problems are covered in a warranty claim?',
      keys: ['cover', 'covered', 'include', 'fault', 'touch', 'speaker', 'mic', 'wifi', 'network', 'battery', 'camera'],
      a: `Standard warranty covers internal hardware/manufacturing issues:\n• Display touch failure / dead lines (no crack)\n• Battery dropping below 80% health\n• Speaker, mic, Wi-Fi, Bluetooth & charging port faults\n• Camera or button malfunction`,
    },
    {
      id: 'hub-wc-not-covered',
      cat: 'warranty-claim',
      q: 'What is NOT covered in warranty claim?',
      keys: ['not', 'covered', 'crack', 'broken', 'water', 'liquid', 'pani', 'tut', 'damage', 'drop', 'physical'],
      a: `Standard warranty does **NOT** cover:\n• Physical drop / cracked screen / broken back glass\n• Water / liquid damage\n• Unauthorized third-party repair or tampered seal\n(Unless you purchased **Extended / Accidental Protection**!)`,
    },
    {
      id: 'hub-wc-docs',
      cat: 'warranty-claim',
      q: 'What documents are needed to claim warranty?',
      keys: ['document', 'bill', 'invoice', 'imei', 'card', 'proof', 'chahiye', 'needed'],
      a: `Just your **Order ID / GST Invoice** (sent to ${email}) and the device's **15-digit IMEI** (*#06#). Even if you lost the paper card, we verify digitally using your mobile number!`,
    },
    {
      id: 'hub-wc-time',
      cat: 'warranty-claim',
      q: 'How many days does a warranty claim take?',
      keys: ['time', 'days', 'kitne', 'din', 'tat', 'fast', 'claim', 'resolve', 'status'],
      a: `• Verification & approval: **Same day – 24 hours**\n• Doorstep repair claim: **Same day (60 mins)**\n• Device swap / center repair: **2–4 working days**`,
    },
    {
      id: 'hub-wc-battery',
      cat: 'warranty-claim',
      q: 'Battery draining fast — can I claim warranty?',
      keys: ['battery', 'drain', 'fast', 'health', '80', 'backup', 'heat', 'kharab'],
      a: `Yes! If your certified device's battery health drops below **80%** during the warranty period under normal use, we replace the battery **100% FREE**.`,
    },

    // 5. GET / BUY WARRANTY (6)
    {
      id: 'hub-wb-plans',
      cat: 'warranty-buy',
      q: 'What extended warranty plans can I buy?',
      keys: ['plan', 'extended', 'buy', 'get', 'lena', 'kharidna', 'warranty', 'protection', 'adld', 'price'],
      a: `Choose from 3 Phone City Protection Plans:\n• **+6 Mo Extended Warranty** — internal hardware faults (from ₹499)\n• **+12 Mo Total Cover** — full year hardware protection (from ₹899)\n• **Accidental & Liquid Shield** — cracked screen + water damage cover (from ₹1,299)`,
    },
    {
      id: 'hub-wb-how',
      cat: 'warranty-buy',
      q: 'How do I buy a warranty plan for my phone?',
      keys: ['how', 'buy', 'purchase', 'activate', 'lena', 'kaise', 'warranty', 'order'],
      a: `Super easy:\n1. Tap **I want more help** / **WhatsApp** below\n2. Share your phone model, IMEI (*#06#) & Order ID (if bought from us)\n3. Pay online via UPI/Card — digital Warranty Certificate is emailed instantly!`,
    },
    {
      id: 'hub-wb-existing',
      cat: 'warranty-buy',
      q: 'Can I buy warranty for an already-owned phone?',
      keys: ['old', 'existing', 'already', 'dusra', 'own', 'outside', 'other', 'warranty'],
      a: `Yes! Any healthy smartphone/laptop under 2 years old can get a Phone City Warranty after a quick **2-minute video/doorstep condition check**.`,
    },
    {
      id: 'hub-wb-damage',
      cat: 'warranty-buy',
      q: 'Does Accidental Shield cover broken screen & water?',
      keys: ['accidental', 'liquid', 'shield', 'screen', 'crack', 'water', 'pani', 'damage', 'glass'],
      a: `Yes! Our **Accidental & Liquid Shield** covers cracked screens, back glass breaks, drop damage, and accidental water spills — up to **2 claims per year** with minimal processing fee.`,
    },
    {
      id: 'hub-wb-activate',
      cat: 'warranty-buy',
      q: 'When does my purchased warranty become active?',
      keys: ['active', 'activate', 'start', 'kab', 'shuru', 'certificate', 'validity'],
      a: `• **Extended Warranty**: Starts automatically the day your base 6-Mo warranty ends (zero gap!)\n• **Accidental / Liquid Shield**: Activates within **24 hours** after verification.`,
    },
    {
      id: 'hub-wb-transfer',
      cat: 'warranty-buy',
      q: 'Are warranty plans transferable if I sell later?',
      keys: ['transfer', 'resale', 'sell', 'owner', 'value', 'benefit'],
      a: `Yes! Active Phone City Extended Warranty boosts resale value and transfers smoothly to the next owner (just message us to update the registered mobile/email).`,
    },

    // 6. ORDERS & HELP (6)
    {
      id: 'hub-acc-status',
      cat: 'account',
      q: 'Where is my current order right now?',
      keys: ['where', 'status', 'track', 'kaha', 'kahan', 'order', 'live', 'eta', 'kab'],
      a: order
        ? isCancelled
          ? `Order **#${ref}** (${itemName}) is cancelled. No active pickup/delivery is scheduled.`
          : `Order **#${ref}** (${itemName}) is **ACTIVE ✅**\n• Type: ${isBuy ? 'Buy Order' : 'Sell Pickup'}\n• Payment Mode: **${payMode}**\n• Scheduled: **${dateText}**\n• Address: ${addr}\n• Call alert on ${phone} 30 mins before arrival.`
        : `Open the **Orders** tab in the bottom bar to view live tracking, pickup/delivery slots, and invoices for all your orders.`,
    },
    {
      id: 'hub-acc-reschedule',
      cat: 'account',
      q: 'How do I reschedule my delivery or pickup slot?',
      keys: ['reschedule', 'change', 'date', 'slot', 'time', 'kal', 'parso'],
      a: `Open **Orders** tab → tap your active order → tap **Reschedule Pickup / Delivery** and pick your new free time slot!`,
    },
    {
      id: 'hub-acc-cancel',
      cat: 'account',
      q: 'How do I cancel an order? Any penalty?',
      keys: ['cancel', 'penalty', 'charge', 'fee', 'stop', 'band', 'hatana'],
      a: `Cancelling any Buy, Sell, or Repair order before completion is **100% FREE**. Just open **Orders** → select the order → tap red **Cancel**.`,
    },
    {
      id: 'hub-acc-address',
      cat: 'account',
      q: 'How do I edit my profile or saved address?',
      keys: ['profile', 'account', 'address', 'mobile', 'email', 'gmail', 'name', 'edit', 'update'],
      a: `Go to **Cart** tab → tap **Account** in the top right! There you can edit your Name, Gmail, Mobile, Saved Address (GPS Auto Detect), and Preferred Payment Mode anytime.`,
    },
    {
      id: 'hub-acc-history',
      cat: 'account',
      q: 'Where can I see all my past orders?',
      keys: ['past', 'history', 'old', 'all', 'sab', 'list', 'orders'],
      a: `Tap the **Orders** tab on the bottom navigation bar to filter all your Active, Completed, and Cancelled Buy/Sell orders.`,
    },
    {
      id: 'hub-acc-human',
      cat: 'account',
      q: 'I want to talk to a real support agent',
      keys: ['human', 'person', 'agent', 'team', 'call', 'whatsapp', 'support', 'manager', 'help', 'baat'],
      a: `Our Phone City Support Team is live **9 AM – 9 PM** (All 7 Days).\nTap **WhatsApp** or **Call Team** below for instant human help!`,
    },
  ]
}
