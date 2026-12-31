// Phone City Admin Panel — LocalStorage + Live Store Sync Engine
// Merges realistic seeded demo data with real customer website orders,
// warranty plans, warranty claims, coins & notifications so every action
// feels 100% live like a real backend — zero server required.

export const ADMIN_SESSION_KEY = 'phonecity_admin_session'
export const ADMIN_ORDERS_KEY = 'phonecity_admin_demo_orders_v4'
export const ADMIN_CLAIMS_KEY = 'phonecity_admin_demo_claims'
export const ADMIN_PLANS_KEY = 'phonecity_admin_demo_plans'
export const ADMIN_TEAM_KEY = 'phonecity_admin_team_v2'
export const ADMIN_CATALOG_KEY = 'phonecity_admin_catalog'
export const ADMIN_COUPONS_KEY = 'phonecity_admin_coupons'
export const ADMIN_TICKETS_KEY = 'phonecity_admin_tickets'
export const ADMIN_REVIEWS_KEY = 'phonecity_admin_reviews'
export const ADMIN_AUTO_RULES_KEY = 'phonecity_admin_auto_rules'
export const ADMIN_AUTO_LOGS_KEY = 'phonecity_admin_auto_logs'
export const ADMIN_SETTINGS_KEY = 'phonecity_admin_settings'
export const ADMIN_USERS_KEY = 'phonecity_admin_users_v2'

// Real customer-facing localStorage keys (kept 100% synced!)
export const LIVE_ORDERS_KEY = 'phonecity_orders'
export const LIVE_CLAIMS_KEY = 'phonecity_warranty_claims'
export const LIVE_PLANS_KEY = 'phonecity_warranty_plans'
export const LIVE_NOTIFS_KEY = 'phonecity_notifications'
export const LIVE_COINS_KEY = 'phonecity_coins'

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

export function formatINR(num) {
  return `₹${Math.max(0, Math.round(num || 0)).toLocaleString('en-IN')}`
}

export function formatShortTime(iso) {
  if (!iso) return 'Just now'
  try {
    const d = new Date(iso)
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000)
    if (diffMin < 1) return 'Just now'
    if (diffMin < 60) return `${diffMin}m ago`
    const diffHr = Math.floor(diffMin / 60)
    if (diffHr < 24) return `${diffHr}h ago`
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  } catch {
    return 'Recent'
  }
}

export function playAdminChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.3)
  } catch {
    // ignore autoplay restriction
  }
}

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString()

export const DEFAULT_TEAM = [
  { id: 'ex-1', name: 'Rahul Kumar', role: 'Pickup & Cash Executive', zone: 'Noida • Sector 62', phone: '9811245601', status: 'available', rating: 4.9, activeJobs: 2, completed: 342, avatarColor: 'from-violet-500 to-purple-600' },
  { id: 'ex-2', name: 'Aman Verma', role: 'Senior Display Technician', zone: 'Gurugram • DLF Ph 3', phone: '9811245602', status: 'on-visit', rating: 4.8, activeJobs: 3, completed: 418, avatarColor: 'from-cyan-500 to-sky-600' },
  { id: 'ex-3', name: 'Deepak Sharma', role: 'Pickup & Quality Inspector', zone: 'East Delhi • Laxmi Nagar', phone: '9811245603', status: 'available', rating: 4.9, activeJobs: 1, completed: 289, avatarColor: 'from-emerald-500 to-teal-600' },
  { id: 'ex-4', name: 'Sandeep Yadav', role: 'Battery & Board Specialist', zone: 'Dwarka • West Delhi', phone: '9811245604', status: 'available', rating: 4.7, activeJobs: 2, completed: 215, avatarColor: 'from-amber-500 to-orange-600' },
  { id: 'ex-5', name: 'Vikas Chauhan', role: 'Express Delivery Partner', zone: 'Ghaziabad • Indirapuram', phone: '9811245605', status: 'on-visit', rating: 4.8, activeJobs: 2, completed: 196, avatarColor: 'from-pink-500 to-rose-600' },
  { id: 'ex-6', name: 'Priya Nair', role: 'Warranty & Claims Analyst', zone: 'Saket • South Delhi HQ', phone: '9811245606', status: 'break', rating: 5.0, activeJobs: 0, completed: 512, avatarColor: 'from-indigo-500 to-blue-600' },
]

export const DEFAULT_DEMO_ORDERS = [
  {
    refId: 'PC-9421',
    orderType: 'sell',
    itemName: 'iPhone 15 Pro Max',
    variantLabel: '256GB • Indian',
    finalPrice: 68500,
    status: 'pending',
    stage: 'quote_locked',
    assignedTo: 'Unassigned',
    payoutMethod: 'upi',
    pickupDateText: 'Today, 4 PM – 7 PM',
    customer: { name: 'Rohit Malhotra', mobile: '9810234512', email: 'rohit.m@gmail.com', area: 'Sector 62', district: 'Noida', state: 'Uttar Pradesh', pincode: '201309' },
    imei: '356842109874512',
    photoCount: 4,
    createdAt: hoursAgo(0.4),
    isDemo: true,
  },
  {
    refId: 'PC-9420',
    orderType: 'buy',
    itemName: 'OnePlus 13 5G',
    variantLabel: '12GB / 256GB • Midnight Ocean',
    finalPrice: 54900,
    status: 'pending',
    stage: 'order_placed',
    assignedTo: 'Unassigned',
    payoutMethod: 'upi',
    pickupDateText: 'Tomorrow, 11 AM – 2 PM',
    customer: { name: 'Vikram Singh', mobile: '9811774422', email: 'vikram.s@gmail.com', area: 'DLF Phase 3', district: 'Gurugram', state: 'Haryana', pincode: '122010' },
    photoCount: 0,
    createdAt: hoursAgo(0.8),
    isDemo: true,
  },
  {
    refId: 'PC-9418',
    orderType: 'buy',
    itemName: 'Galaxy S24 Ultra',
    variantLabel: '12GB / 256GB • Titanium Gray',
    finalPrice: 79900,
    status: 'scheduled',
    stage: 'quality_checked',
    assignedTo: 'Vikas Chauhan',
    payoutMethod: 'upi',
    pickupDateText: 'Tomorrow, 10 AM – 1 PM',
    customer: { name: 'Ananya Gupta', mobile: '9871122334', email: 'ananya.g@gmail.com', area: 'Indirapuram', district: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201014' },
    photoCount: 0,
    createdAt: hoursAgo(1.8),
    isDemo: true,
  },
  {
    refId: 'PC-R9387',
    orderType: 'repair',
    itemName: 'OnePlus 12 Repair',
    variantLabel: 'Screen Replacement + Battery',
    finalPrice: 12450,
    status: 'scheduled',
    stage: 'in_progress',
    assignedTo: 'Aman Verma',
    payoutMethod: 'cod',
    pickupDateText: 'Today, 2 PM – 4 PM',
    customer: { name: 'Karan Mehta', mobile: '9910445566', email: 'karan.mehta@gmail.com', area: 'Laxmi Nagar', district: 'East Delhi', state: 'Delhi', pincode: '110092' },
    photoCount: 3,
    createdAt: hoursAgo(3.2),
    isDemo: true,
  },
  {
    refId: 'PC-W9372',
    orderType: 'warranty',
    itemName: 'Complete Care 12-Mo Plan',
    variantLabel: 'iPhone 14 Pro • PC-WAR-8821',
    finalPrice: 2499,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Auto System',
    payoutMethod: 'upi',
    pickupDateText: 'Instant Activation',
    customer: { name: 'Neha Sharma', mobile: '9899776655', email: 'neha.s@gmail.com', area: 'Sector 12', district: 'Dwarka', state: 'Delhi', pincode: '110075' },
    createdAt: hoursAgo(5.5),
    isDemo: true,
  },
  {
    refId: 'PC-9359',
    orderType: 'sell',
    itemName: 'realme GT 7 Pro',
    variantLabel: '12GB / 256GB',
    finalPrice: 31200,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Deepak Sharma',
    payoutMethod: 'bank',
    pickupDateText: 'Yesterday, 5 PM',
    customer: { name: 'Saurabh Tiwari', mobile: '9711889900', email: 'saurabh.t@gmail.com', area: 'Rohini Sec 8', district: 'North Delhi', state: 'Delhi', pincode: '110085' },
    imei: '864209123456789',
    photoCount: 4,
    createdAt: hoursAgo(14),
    isDemo: true,
  },
  {
    refId: 'PC-9344',
    orderType: 'buy',
    itemName: 'iPhone 14 Pro',
    variantLabel: '8GB • 128GB • Black Titanium',
    finalPrice: 64900,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Vikas Chauhan',
    payoutMethod: 'card',
    pickupDateText: 'Delivered Yesterday',
    customer: { name: 'Pooja Kapoor', mobile: '9818223344', email: 'pooja.k@gmail.com', area: 'Saket J-Block', district: 'South Delhi', state: 'Delhi', pincode: '110017' },
    createdAt: hoursAgo(22),
    isDemo: true,
  },
  {
    refId: 'PC-9331',
    orderType: 'buy',
    itemName: 'Pixel 9 Pro',
    variantLabel: '16GB / 256GB • Obsidian',
    finalPrice: 69900,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Sandeep Yadav',
    payoutMethod: 'upi',
    pickupDateText: 'Delivered 2 days ago',
    customer: { name: 'Ananya Gupta', mobile: '9871122334', email: 'ananya.g@gmail.com', area: 'Indirapuram', district: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201014' },
    createdAt: hoursAgo(42),
    isDemo: true,
  },
  {
    refId: 'PC-R9310',
    orderType: 'repair',
    itemName: 'iPhone 13 Battery Fix',
    variantLabel: 'Original Battery + ₹150 Fee',
    finalPrice: 3650,
    status: 'cancelled',
    stage: 'cancelled',
    assignedTo: 'Sandeep Yadav',
    payoutMethod: 'cod',
    pickupDateText: 'Cancelled by user',
    customer: { name: 'Arjun Khanna', mobile: '9876501234', email: 'arjun.k@gmail.com', area: 'Malviya Nagar', district: 'Jaipur', state: 'Rajasthan', pincode: '302017' },
    createdAt: hoursAgo(30),
    isDemo: true,
  },
  {
    refId: 'PC-9305',
    orderType: 'sell',
    itemName: 'Galaxy S23 Ultra',
    variantLabel: '12GB / 256GB • Phantom Black',
    finalPrice: 48500,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Rahul Kumar',
    payoutMethod: 'upi',
    pickupDateText: 'Picked up 2 days ago',
    customer: { name: 'Manish Joshi', mobile: '9811002299', email: 'manish.j@gmail.com', area: 'Gomti Nagar', district: 'Lucknow', state: 'Uttar Pradesh', pincode: '226010' },
    imei: '354892107654321',
    photoCount: 4,
    createdAt: hoursAgo(48),
    isDemo: true,
  },
  {
    refId: 'PC-9298',
    orderType: 'buy',
    itemName: 'iPhone 15',
    variantLabel: '128GB • Blue • Certified',
    finalPrice: 51900,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Vikas Chauhan',
    payoutMethod: 'card',
    pickupDateText: 'Delivered 2 days ago',
    customer: { name: 'Divya Bansal', mobile: '9999334455', email: 'divya.b@gmail.com', area: 'Sector 17', district: 'Chandigarh', state: 'Chandigarh', pincode: '160017' },
    createdAt: hoursAgo(54),
    isDemo: true,
  },
  {
    refId: 'PC-R9290',
    orderType: 'repair',
    itemName: 'Galaxy A55 Screen Fix',
    variantLabel: 'Super AMOLED + ₹150 Fee',
    finalPrice: 7450,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Aman Verma',
    payoutMethod: 'upi',
    pickupDateText: 'Completed 3 days ago',
    customer: { name: 'Harsh Verma', mobile: '9818554433', email: 'harsh.v@gmail.com', area: 'Baner', district: 'Pune', state: 'Maharashtra', pincode: '411045' },
    createdAt: hoursAgo(62),
    isDemo: true,
  },
  {
    refId: 'PC-W9281',
    orderType: 'warranty',
    itemName: 'Display + Battery Shield',
    variantLabel: 'OnePlus 12R • PC-WAR-6190',
    finalPrice: 1799,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Auto System',
    payoutMethod: 'upi',
    pickupDateText: 'Instant Activation',
    customer: { name: 'Shreya Nair', mobile: '9871998877', email: 'shreya.n@gmail.com', area: 'Cyber Hub', district: 'Gurugram', state: 'Haryana', pincode: '122002' },
    createdAt: hoursAgo(70),
    isDemo: true,
  },
  {
    refId: 'PC-9274',
    orderType: 'sell',
    itemName: 'iPhone 13 Pro',
    variantLabel: '256GB • Sierra Blue',
    finalPrice: 42200,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Deepak Sharma',
    payoutMethod: 'bank',
    pickupDateText: 'Picked up 3 days ago',
    customer: { name: 'Raghav Sethi', mobile: '9810334499', email: 'raghav.s@gmail.com', area: 'Pitampura', district: 'North Delhi', state: 'Delhi', pincode: '110034' },
    imei: '352910445566778',
    photoCount: 4,
    createdAt: hoursAgo(78),
    isDemo: true,
  },
  {
    refId: 'PC-9262',
    orderType: 'buy',
    itemName: 'Galaxy A56 5G',
    variantLabel: '12GB / 512GB • Titanium Gray',
    finalPrice: 35100,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Sandeep Yadav',
    payoutMethod: 'upi',
    pickupDateText: 'Delivered 4 days ago',
    customer: { name: 'Nandini Rao', mobile: '9899115522', email: 'nandini.r@gmail.com', area: 'Vaishali', district: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010' },
    createdAt: hoursAgo(92),
    isDemo: true,
  },
  {
    refId: 'PC-R9255',
    orderType: 'repair',
    itemName: 'iPhone 14 Charging Fix',
    variantLabel: 'Port Replacement + ₹150 Fee',
    finalPrice: 2450,
    status: 'completed',
    stage: 'completed',
    assignedTo: 'Aman Verma',
    payoutMethod: 'cod',
    pickupDateText: 'Completed 5 days ago',
    customer: { name: 'Kunal Arora', mobile: '9810998811', email: 'kunal.a@gmail.com', area: 'Sector 18', district: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
    createdAt: hoursAgo(110),
    isDemo: true,
  },
]

export const DEFAULT_DEMO_CLAIMS = [
  {
    claimId: 'PC-CLM-4082',
    code: 'PC-WAR-8821',
    deviceName: 'iPhone 14 Pro',
    customerName: 'Neha Sharma',
    mobile: '9899776655',
    issue: 'Display green line flicker',
    estCost: 1850,
    statusKey: 'pending',
    createdAt: hoursAgo(1.2),
    isDemo: true,
  },
  {
    claimId: 'PC-CLM-4079',
    code: 'PC-WAR-7743',
    deviceName: 'Samsung S23 Ultra',
    customerName: 'Manish Joshi',
    mobile: '9811002299',
    issue: 'Battery draining below 65% health',
    estCost: 2200,
    statusKey: 'checking',
    createdAt: hoursAgo(4.1),
    isDemo: true,
  },
  {
    claimId: 'PC-CLM-4065',
    code: 'PC-WAR-6190',
    deviceName: 'OnePlus 12R',
    customerName: 'Divya Bansal',
    mobile: '9999334455',
    issue: 'Charging port loose contact',
    estCost: 1150,
    statusKey: 'approved',
    createdAt: hoursAgo(19),
    isDemo: true,
  },
]

export const DEFAULT_DEMO_PLANS = [
  { code: 'PC-WAR-8821', deviceName: 'iPhone 14 Pro', planName: 'Complete Care 12-Mo', owner: 'Neha Sharma', price: 2499, validTill: '29 Dec 2027', status: 'active' },
  { code: 'PC-WAR-7743', deviceName: 'Samsung S23 Ultra', planName: 'Display + Battery Shield', owner: 'Manish Joshi', price: 1799, validTill: '14 Oct 2027', status: 'active' },
  { code: 'PC-WAR-6190', deviceName: 'OnePlus 12R', planName: 'Essential Protection 6-Mo', owner: 'Divya Bansal', price: 999, validTill: '30 Jun 2027', status: 'active' },
  { code: 'PC-WAR-5512', deviceName: 'Galaxy A56 5G', planName: 'Complete Care 12-Mo', owner: 'Harsh Verma', price: 1499, validTill: '18 Nov 2027', status: 'active' },
]

export const DEFAULT_CATALOG = [
  { id: 'cat-1', name: 'iPhone 16 Pro Max', brand: 'Apple', category: 'Phone', ramStorage: '8GB • 256GB', sellMax: 84000, buyPrice: 117600, repairScreen: 28500, stock: 7, status: 'in-stock' },
  { id: 'cat-2', name: 'iPhone 15 Pro', brand: 'Apple', category: 'Phone', ramStorage: '8GB • 128GB', sellMax: 61500, buyPrice: 78900, repairScreen: 22900, stock: 4, status: 'low' },
  { id: 'cat-3', name: 'Galaxy S25 Ultra', brand: 'Samsung', category: 'Phone', ramStorage: '12GB • 256GB', sellMax: 72000, buyPrice: 97100, repairScreen: 24500, stock: 6, status: 'in-stock' },
  { id: 'cat-4', name: 'Galaxy A56 5G', brand: 'Samsung', category: 'Phone', ramStorage: '12GB • 512GB', sellMax: 24800, buyPrice: 36600, repairScreen: 6800, stock: 12, status: 'in-stock' },
  { id: 'cat-5', name: 'OnePlus 13 5G', brand: 'OnePlus', category: 'Phone', ramStorage: '12GB • 256GB', sellMax: 37100, buyPrice: 54900, repairScreen: 12400, stock: 9, status: 'in-stock' },
  { id: 'cat-6', name: 'realme GT 7 Pro', brand: 'realme', category: 'Phone', ramStorage: '12GB • 256GB', sellMax: 31200, buyPrice: 44500, repairScreen: 8900, stock: 0, status: 'out' },
  { id: 'cat-7', name: 'Pixel 9 Pro', brand: 'Google', category: 'Phone', ramStorage: '16GB • 256GB', sellMax: 49500, buyPrice: 69900, repairScreen: 16500, stock: 3, status: 'low' },
  { id: 'cat-8', name: 'MacBook Air M2', brand: 'Apple', category: 'Laptop', ramStorage: '8GB • 256GB', sellMax: 52000, buyPrice: 68900, repairScreen: 26000, stock: 5, status: 'in-stock' },
]

export const DEFAULT_COUPONS = [
  { id: 'cp-1', code: 'UPI1500', title: 'Instant UPI Discount', discount: '₹1,500 OFF', minOrder: '₹5,000', used: 248, active: true },
  { id: 'cp-2', code: 'FIRST500', title: 'Welcome Bonus Offer', discount: '₹500 OFF', minOrder: '₹2,000', used: 614, active: true },
  { id: 'cp-3', code: 'FIX150', title: 'Free Repair Visit Fee', discount: '₹150 OFF', minOrder: '₹1,200', used: 183, active: true },
  { id: 'cp-4', code: 'WARRANTY20', title: 'Extended Care Launch', discount: '20% OFF', minOrder: '₹999', used: 92, active: false },
]

export const DEFAULT_TICKETS = [
  { id: 'TK-301', user: 'Rohit Malhotra', orderRef: 'PC-9421', topic: 'Pickup Slot', message: 'Can executive arrive around 5:30 PM instead of 4 PM?', status: 'open', time: hoursAgo(0.5) },
  { id: 'TK-298', user: 'Neha Sharma', orderRef: 'PC-W9372', topic: 'Warranty Claim', message: 'Uploaded screen video for claim PC-CLM-4082. Please confirm.', status: 'in-progress', time: hoursAgo(2.1) },
  { id: 'TK-291', user: 'Karan Mehta', orderRef: 'PC-R9387', topic: 'Repair Parts', message: 'Will OnePlus 12 display keep 120Hz fingerprint working?', status: 'resolved', time: hoursAgo(8) },
]

export const DEFAULT_REVIEWS = [
  { id: 'rv-1', name: 'Saurabh T.', service: 'Sell', rating: 5, comment: 'Sold realme GT 7 Pro in 10 mins, instant UPI transfer before handover!', status: 'published', time: hoursAgo(11) },
  { id: 'rv-2', name: 'Pooja K.', service: 'Buy', rating: 5, comment: 'iPhone 14 Pro looked brand new, 32-point card included inside box.', status: 'published', time: hoursAgo(20) },
  { id: 'rv-3', name: 'Arjun K.', service: 'Repair', rating: 3, comment: 'Slot got delayed by 20 mins, technician informed nicely though.', status: 'pending', time: hoursAgo(26) },
  { id: 'rv-4', name: 'Neha S.', service: 'Warranty', rating: 5, comment: 'Got PC-WAR code instantly and claim tracker is super clear.', status: 'published', time: hoursAgo(32) },
]

export const DEFAULT_AUTO_RULES = [
  { id: 'auto-assign', title: 'Auto-Assign Nearest Executive', desc: 'Balances active Sell, Buy & Repair jobs across available staff by South Delhi zone.', enabled: true, runs: 142 },
  { id: 'auto-notify', title: 'Auto-Send Live Customer Alerts', desc: 'Pushes instant notification into user app Bell drawer on every status change.', enabled: true, runs: 318 },
  { id: 'auto-claim', title: 'Auto-Approve Low-Risk Claims', desc: 'Instantly flags warranty claims under ₹2,500 with valid PC-WAR code as Approved.', enabled: true, runs: 46 },
  { id: 'auto-warranty', title: 'Auto-Generate PC-WAR Codes', desc: 'Creates digital warranty certificate & code immediately after checkout payment.', enabled: true, runs: 89 },
  { id: 'auto-coins', title: 'Auto-Credit +10 Loyalty Coins', desc: 'Credits Phone City Coins to customer wallet automatically on completed orders.', enabled: true, runs: 215 },
  { id: 'auto-imei', title: 'Auto-Flag Duplicate IMEI', desc: 'Blocks suspicious resale quotes if IMEI already exists in completed Sell history.', enabled: false, runs: 7 },
]

export const DEFAULT_AUTO_LOGS = [
  { id: 'lg-1', icon: '🤖', text: 'Auto-assigned Rahul Kumar to Sell Pickup #PC-9421 (Saket zone)', time: '4m ago', tone: 'violet' },
  { id: 'lg-2', icon: '🛡️', text: 'Generated PC-WAR-8821 digital certificate for Neha Sharma', time: '28m ago', tone: 'emerald' },
  { id: 'lg-3', icon: '🔔', text: 'Sent open-box delivery alert for #PC-9418 (Galaxy S24 Ultra)', time: '1h ago', tone: 'sky' },
  { id: 'lg-4', icon: '🪙', text: 'Credited +10 Coins to Saurabh Tiwari on #PC-9359 completion', time: '3h ago', tone: 'amber' },
]

export const DEFAULT_USERS = [
  { id: 'u-1', name: 'Aakash Verma', mobile: '9810456721', email: 'aakash.v@gmail.com', area: 'Sector 62', district: 'Noida', state: 'Uttar Pradesh', lastActivity: 'Viewed iPhone 16 Pro Max', lastSeen: '4m ago', category: 'buy' },
  { id: 'u-2', name: 'Priyanka Nair', mobile: '9871332211', email: 'priyanka.n@gmail.com', area: 'DLF Phase 4', district: 'Gurugram', state: 'Haryana', lastActivity: 'Checked Sell Quote • OnePlus 13', lastSeen: '11m ago', category: 'sell' },
  { id: 'u-3', name: 'Harshit Agarwal', mobile: '9910224466', email: 'harshit.a@gmail.com', area: 'Indirapuram', district: 'Ghaziabad', state: 'Uttar Pradesh', lastActivity: 'Browsed Screen Repair Prices', lastSeen: '18m ago', category: 'repair' },
  { id: 'u-4', name: 'Sneha Kulkarni', mobile: '9822334455', email: 'sneha.k@gmail.com', area: 'Baner', district: 'Pune', state: 'Maharashtra', lastActivity: 'Viewed Galaxy S25 Ultra', lastSeen: '26m ago', category: 'buy' },
  { id: 'u-5', name: 'Mohit Chauhan', mobile: '9711445588', email: 'mohit.c@gmail.com', area: 'Preet Vihar', district: 'East Delhi', state: 'Delhi', lastActivity: 'Checked Battery Repair Cost', lastSeen: '34m ago', category: 'repair' },
  { id: 'u-6', name: 'Nidhi Saxena', mobile: '9899665544', email: 'nidhi.s@gmail.com', area: 'Gomti Nagar', district: 'Lucknow', state: 'Uttar Pradesh', lastActivity: 'Checked Complete Care Warranty', lastSeen: '47m ago', category: 'warranty' },
  { id: 'u-7', name: 'Tarun Khanna', mobile: '9811998877', email: 'tarun.k@gmail.com', area: 'Sector 17', district: 'Chandigarh', state: 'Chandigarh', lastActivity: 'Compared iPhone 15 Pro vs 16', lastSeen: '1h ago', category: 'buy' },
  { id: 'u-8', name: 'Kavita Sharma', mobile: '9958112233', email: 'kavita.s@gmail.com', area: 'Vaishali Nagar', district: 'Jaipur', state: 'Rajasthan', lastActivity: 'Checked Sell Quote • iPhone 14', lastSeen: '1h ago', category: 'sell' },
  { id: 'u-9', name: 'Rishabh Jain', mobile: '9818776655', email: 'rishabh.j@gmail.com', area: 'Pitampura', district: 'North Delhi', state: 'Delhi', lastActivity: 'Viewed Pixel 9 Pro Details', lastSeen: '2h ago', category: 'buy' },
  { id: 'u-10', name: 'Simran Kaur', mobile: '9876443322', email: 'simran.k@gmail.com', area: 'Sector 18', district: 'Noida', state: 'Uttar Pradesh', lastActivity: 'Checked MacBook Air M2 Quote', lastSeen: '2h ago', category: 'sell' },
]

export const DEFAULT_SETTINGS = {
  storeName: 'Phone City',
  address: 'Saidulajaib Extension, South Delhi - 110068',
  phone: '+91 98112 45600',
  hours: '09:00 AM – 09:00 PM (Mon–Sun)',
  visitFee: 150,
  upiDiscount: 1500,
  gstPct: 18,
  autoPilotEnabled: true,
}

export function loadAdminState() {
  const demoOrders = readJSON(ADMIN_ORDERS_KEY, null)
  const seededOrders = demoOrders ?? DEFAULT_DEMO_ORDERS
  if (!demoOrders) writeJSON(ADMIN_ORDERS_KEY, seededOrders)

  const liveOrders = readJSON(LIVE_ORDERS_KEY, [])
  const seenRef = new Set()
  const mergedOrders = [...liveOrders, ...seededOrders].filter((o) => {
    const id = o?.refId
    if (!id || seenRef.has(id)) return false
    seenRef.add(id)
    return true
  })

  const demoClaims = readJSON(ADMIN_CLAIMS_KEY, null) ?? DEFAULT_DEMO_CLAIMS
  if (!readJSON(ADMIN_CLAIMS_KEY, null)) writeJSON(ADMIN_CLAIMS_KEY, demoClaims)
  const liveClaims = readJSON(LIVE_CLAIMS_KEY, [])
  const normalizedLiveClaims = liveClaims.map((c) => ({
    claimId: c.claimId || c.id || `PC-CLM-${Math.floor(1000 + Math.random() * 9000)}`,
    code: c.codeOrRef || c.code || 'PC-WAR-LIVE',
    deviceName: c.deviceName || 'Smartphone',
    customerName: c.customerName || 'Customer',
    mobile: c.mobile || '',
    issue: c.issues || c.issue || 'Inspection Requested',
    estCost: c.estCost || 1500,
    statusKey: c.statusKey || 'pending',
    createdAt: c.createdAt || new Date().toISOString(),
    isLive: true,
  }))
  const mergedClaims = [...normalizedLiveClaims, ...demoClaims]

  const demoPlans = readJSON(ADMIN_PLANS_KEY, null) ?? DEFAULT_DEMO_PLANS
  if (!readJSON(ADMIN_PLANS_KEY, null)) writeJSON(ADMIN_PLANS_KEY, demoPlans)
  const livePlans = readJSON(LIVE_PLANS_KEY, [])
  const normalizedLivePlans = livePlans.map((p) => ({
    code: p.code || p.warrantyCode || `PC-WAR-${Math.floor(1000 + Math.random() * 9000)}`,
    deviceName: p.deviceName || p.name || 'Device',
    planName: p.planName || p.planTitle || 'Care Plan',
    owner: p.ownerName || p.customerName || 'Customer',
    price: p.price || 1499,
    validTill: p.validTill || p.expiryDate || '12 Months',
    status: p.status || 'active',
    isLive: true,
  }))
  const mergedPlans = [...normalizedLivePlans, ...demoPlans]

  const team = readJSON(ADMIN_TEAM_KEY, DEFAULT_TEAM)
  const catalog = readJSON(ADMIN_CATALOG_KEY, DEFAULT_CATALOG)
  const coupons = readJSON(ADMIN_COUPONS_KEY, DEFAULT_COUPONS)
  const tickets = readJSON(ADMIN_TICKETS_KEY, DEFAULT_TICKETS)
  const reviews = readJSON(ADMIN_REVIEWS_KEY, DEFAULT_REVIEWS)
  const autoRules = readJSON(ADMIN_AUTO_RULES_KEY, DEFAULT_AUTO_RULES)
  const autoLogs = readJSON(ADMIN_AUTO_LOGS_KEY, DEFAULT_AUTO_LOGS)
  const settings = { ...DEFAULT_SETTINGS, ...readJSON(ADMIN_SETTINGS_KEY, {}) }
  const users = readJSON(ADMIN_USERS_KEY, DEFAULT_USERS)

  return {
    orders: mergedOrders,
    claims: mergedClaims,
    plans: mergedPlans,
    team,
    catalog,
    coupons,
    tickets,
    reviews,
    autoRules,
    autoLogs,
    settings,
    users,
  }
}

export function pushLiveCustomerNotification({ type = 'order', title, body, targetTab = 'account', targetService = 'sell' }) {
  const prev = readJSON(LIVE_NOTIFS_KEY, [])
  const entry = {
    id: `n-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    type,
    title,
    body,
    time: 'Just now',
    read: false,
    targetTab,
    targetService,
  }
  writeJSON(LIVE_NOTIFS_KEY, [entry, ...prev].slice(0, 30))
}

export function persistOrderUpdate(refId, patch) {
  // Update live store order if present
  const liveOrders = readJSON(LIVE_ORDERS_KEY, [])
  if (liveOrders.some((o) => o.refId === refId)) {
    writeJSON(
      LIVE_ORDERS_KEY,
      liveOrders.map((o) => (o.refId === refId ? { ...o, ...patch } : o)),
    )
  }
  // Update demo order if present
  const demoOrders = readJSON(ADMIN_ORDERS_KEY, DEFAULT_DEMO_ORDERS)
  if (demoOrders.some((o) => o.refId === refId)) {
    writeJSON(
      ADMIN_ORDERS_KEY,
      demoOrders.map((o) => (o.refId === refId ? { ...o, ...patch } : o)),
    )
  }
}

export function persistClaimUpdate(claimId, statusKey) {
  const statusLabel =
    statusKey === 'approved'
      ? 'Approved • Ready'
      : statusKey === 'confirmed'
        ? 'Confirmed • Completed'
        : statusKey === 'checking'
          ? 'Checking • Under Review'
          : statusKey === 'rejected'
            ? 'Rejected • Info Needed'
            : 'Pending Review'

  const liveClaims = readJSON(LIVE_CLAIMS_KEY, [])
  if (liveClaims.some((c) => (c.claimId || c.id) === claimId)) {
    writeJSON(
      LIVE_CLAIMS_KEY,
      liveClaims.map((c) =>
        (c.claimId || c.id) === claimId ? { ...c, statusKey, status: statusLabel } : c,
      ),
    )
  }
  const demoClaims = readJSON(ADMIN_CLAIMS_KEY, DEFAULT_DEMO_CLAIMS)
  if (demoClaims.some((c) => c.claimId === claimId)) {
    writeJSON(
      ADMIN_CLAIMS_KEY,
      demoClaims.map((c) => (c.claimId === claimId ? { ...c, statusKey } : c)),
    )
  }
}

export function createSimulatedOrder(team = DEFAULT_TEAM) {
  const templates = [
    { orderType: 'sell', itemName: 'iPhone 16 Pro', variantLabel: '256GB • Indian', finalPrice: 71200, payoutMethod: 'upi' },
    { orderType: 'buy', itemName: 'Galaxy S25 Ultra', variantLabel: '12GB / 256GB • Gray', finalPrice: 97100, payoutMethod: 'card' },
    { orderType: 'repair', itemName: 'iPhone 15 Screen Fix', variantLabel: 'OLED Display + ₹150 Fee', finalPrice: 18650, payoutMethod: 'cod' },
    { orderType: 'warranty', itemName: 'Complete Care 12-Mo Plan', variantLabel: 'OnePlus 13 • Auto Code', finalPrice: 1999, payoutMethod: 'upi' },
  ]
  const names = [
    { name: 'Siddharth Rao', mobile: '9811445522', area: 'Sector 18', district: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
    { name: 'Meera Joshi', mobile: '9899223311', area: 'Sohna Road', district: 'Gurugram', state: 'Haryana', pincode: '122018' },
    { name: 'Aditya Verma', mobile: '9910887766', area: 'Vaishali', district: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010' },
    { name: 'Riya Bansal', mobile: '9871556644', area: 'Preet Vihar', district: 'East Delhi', state: 'Delhi', pincode: '110092' },
    { name: 'Kunal Arora', mobile: '9810998811', area: 'Sector 10', district: 'Dwarka', state: 'Delhi', pincode: '110075' },
  ]
  const t = templates[Math.floor(Math.random() * templates.length)]
  const c = names[Math.floor(Math.random() * names.length)]
  const prefix = t.orderType === 'repair' ? 'PC-R' : t.orderType === 'warranty' ? 'PC-W' : 'PC-'
  const refId = `${prefix}${Math.floor(9500 + Math.random() * 499)}`
  const initialStage =
    t.orderType === 'sell'
      ? 'quote_locked'
      : t.orderType === 'repair'
        ? 'booked'
        : t.orderType === 'warranty'
          ? 'payment_done'
          : 'order_placed'

  const newOrder = {
    refId,
    ...t,
    status: 'pending',
    stage: initialStage,
    assignedTo: t.orderType === 'warranty' ? 'Auto System' : 'Unassigned',
    pickupDateText: t.orderType === 'warranty' ? 'Awaiting Confirm' : 'Today, 5 PM – 8 PM',
    customer: { ...c, email: `${c.name.toLowerCase().replace(/\s+/g, '.')}@gmail.com` },
    photoCount: t.orderType === 'sell' ? 4 : 2,
    createdAt: new Date().toISOString(),
    isDemo: true,
    isFresh: true,
  }

  const prev = readJSON(ADMIN_ORDERS_KEY, DEFAULT_DEMO_ORDERS)
  writeJSON(ADMIN_ORDERS_KEY, [newOrder, ...prev])
  return newOrder
}

export function resetAllAdminDemoData() {
  writeJSON(ADMIN_ORDERS_KEY, DEFAULT_DEMO_ORDERS)
  writeJSON(ADMIN_CLAIMS_KEY, DEFAULT_DEMO_CLAIMS)
  writeJSON(ADMIN_PLANS_KEY, DEFAULT_DEMO_PLANS)
  writeJSON(ADMIN_TEAM_KEY, DEFAULT_TEAM)
  writeJSON(ADMIN_CATALOG_KEY, DEFAULT_CATALOG)
  writeJSON(ADMIN_COUPONS_KEY, DEFAULT_COUPONS)
  writeJSON(ADMIN_TICKETS_KEY, DEFAULT_TICKETS)
  writeJSON(ADMIN_REVIEWS_KEY, DEFAULT_REVIEWS)
  writeJSON(ADMIN_AUTO_RULES_KEY, DEFAULT_AUTO_RULES)
  writeJSON(ADMIN_AUTO_LOGS_KEY, DEFAULT_AUTO_LOGS)
  writeJSON(ADMIN_SETTINGS_KEY, DEFAULT_SETTINGS)
}

export { readJSON, writeJSON }
