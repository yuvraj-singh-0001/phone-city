// Generates realistic Flipkart-style colors (with In Stock / Currently Not Available),
// RAM/Storage variants, charger wattage, ratings, and full specs for any Buy item.

function hashStr(str = '') {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

const BRAND_COLORS = {
  apple: [
    { id: 'desert', name: 'Desert Titanium', hex: '#C6A382', tint: 'hue-rotate-[-12deg] saturate-110' },
    { id: 'natural', name: 'Natural Titanium', hex: '#A9A59B', tint: 'saturate-75 contrast-105' },
    { id: 'black', name: 'Black Titanium', hex: '#26272B', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'white', name: 'White Titanium', hex: '#F1F2F4', tint: 'saturate-50 brightness-110' },
  ],
  samsung: [
    { id: 'ti-gray', name: 'Titanium Gray', hex: '#8E8E93', tint: 'saturate-60 contrast-105' },
    { id: 'ti-black', name: 'Titanium Black', hex: '#1F2024', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'ti-violet', name: 'Titanium Violet', hex: '#6F6399', tint: 'hue-rotate-[18deg] saturate-115' },
    { id: 'ti-blue', name: 'Silverblue', hex: '#94B4D8', tint: 'hue-rotate-[-15deg] saturate-110' },
  ],
  oneplus: [
    { id: 'emerald', name: 'Flowy Emerald', hex: '#1F6A57', tint: 'hue-rotate-[110deg] saturate-115' },
    { id: 'obsidian', name: 'Midnight Obsidian', hex: '#23262E', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'arctic', name: 'Arctic Dawn', hex: '#C7D3E3', tint: 'saturate-60 brightness-108' },
  ],
  vivo: [
    { id: 'blue', name: 'Cosmic Blue', hex: '#25589E', tint: 'hue-rotate-[10deg] saturate-120' },
    { id: 'black', name: 'Asteroid Black', hex: '#22242A', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'gold', name: 'Sunset Gold', hex: '#D6AC78', tint: 'hue-rotate-[-24deg] saturate-115' },
    { id: 'green', name: 'Lotus Green', hex: '#5E9382', tint: 'hue-rotate-[85deg] saturate-110' },
  ],
  oppo: [
    { id: 'pearl', name: 'Pearl White', hex: '#ECEEF2', tint: 'saturate-45 brightness-110' },
    { id: 'luminous', name: 'Luminous Blue', hex: '#3B7EA1', tint: 'hue-rotate-[-10deg] saturate-115' },
    { id: 'graphite', name: 'Graphite Black', hex: '#2B2D33', tint: 'grayscale brightness-90 contrast-115' },
  ],
  xiaomi: [
    { id: 'jade', name: 'Jade Green', hex: '#4B8269', tint: 'hue-rotate-[95deg] saturate-110' },
    { id: 'black', name: 'Classic Black', hex: '#1F2024', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'white', name: 'Ceramic White', hex: '#F3F4F6', tint: 'saturate-45 brightness-110' },
  ],
  realme: [
    { id: 'silver', name: 'Titanium Silver', hex: '#AEB3BB', tint: 'saturate-50 brightness-106' },
    { id: 'green', name: 'Emerald Green', hex: '#2D7D63', tint: 'hue-rotate-[105deg] saturate-115' },
    { id: 'navy', name: 'Navigator Blue', hex: '#244A7B', tint: 'hue-rotate-[12deg] saturate-115' },
  ],
  motorola: [
    { id: 'cobalt', name: 'Pantone Blue', hex: '#2B5B8E', tint: 'hue-rotate-[10deg] saturate-115' },
    { id: 'peach', name: 'Peach Fuzz', hex: '#D99375', tint: 'hue-rotate-[-28deg] saturate-115' },
    { id: 'charcoal', name: 'Luxe Charcoal', hex: '#2C2D31', tint: 'grayscale brightness-90 contrast-115' },
  ],
  poco: [
    { id: 'yellow', name: 'POCO Yellow', hex: '#EAB308', tint: 'hue-rotate-[-36deg] saturate-125' },
    { id: 'black', name: 'Power Black', hex: '#202124', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'cyan', name: 'Glacier Blue', hex: '#38BDF8', tint: 'hue-rotate-[-12deg] saturate-115' },
  ],
  nothing: [
    { id: 'white', name: 'Transparent White', hex: '#E5E7EB', tint: 'saturate-35 brightness-108' },
    { id: 'dark', name: 'Dark Grey', hex: '#374151', tint: 'grayscale brightness-88 contrast-115' },
    { id: 'blue', name: 'Special Blue', hex: '#2563EB', tint: 'hue-rotate-[12deg] saturate-120' },
  ],
  google: [
    { id: 'obsidian', name: 'Obsidian', hex: '#25262B', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'porcelain', name: 'Porcelain', hex: '#EAE6DF', tint: 'saturate-50 brightness-108' },
    { id: 'hazel', name: 'Hazel', hex: '#7C857A', tint: 'hue-rotate-[50deg] saturate-80' },
  ],
  iqoo: [
    { id: 'legend', name: 'Legend White', hex: '#F3F4F6', tint: 'saturate-50 brightness-110' },
    { id: 'alpha', name: 'Alpha Black', hex: '#1F2024', tint: 'grayscale brightness-90 contrast-115' },
    { id: 'orange', name: 'Flare Orange', hex: '#DC6B3A', tint: 'hue-rotate-[-32deg] saturate-120' },
  ],
}

const DEFAULT_PHONE_COLORS = [
  { id: 'black', name: 'Midnight Black', hex: '#232428', tint: 'grayscale brightness-90 contrast-115' },
  { id: 'blue', name: 'Ocean Blue', hex: '#2E629E', tint: 'hue-rotate-[8deg] saturate-115' },
  { id: 'silver', name: 'Starlight Silver', hex: '#C7CCD1', tint: 'saturate-50 brightness-108' },
]

const LAPTOP_COLORS = [
  { id: 'midnight', name: 'Midnight', hex: '#242B3B', tint: 'brightness-92 contrast-112' },
  { id: 'starlight', name: 'Starlight Silver', hex: '#D6D4CE', tint: 'saturate-45 brightness-108' },
  { id: 'spacegray', name: 'Space Gray', hex: '#63666A', tint: 'grayscale contrast-108' },
]

const AUDIO_COLORS = [
  { id: 'white', name: 'Pure White', hex: '#F3F4F6', tint: 'saturate-35 brightness-108' },
  { id: 'black', name: 'Matte Black', hex: '#222428', tint: 'grayscale brightness-88 contrast-115' },
  { id: 'blue', name: 'Sky Titanium', hex: '#60A5FA', tint: 'hue-rotate-[-10deg] saturate-120' },
]

function buildSpecsForPhone(item, seed) {
  const brand = (item.brandId || '').toLowerCase()
  const name = (item.name || '').toLowerCase()
  const isPro = name.includes('pro') || name.includes('ultra')
  const market = item.marketPrice || 25000

  if (brand === 'apple') {
    const chip = name.includes('16')
      ? isPro ? 'Apple A18 Pro (3nm)' : 'Apple A18 (3nm)'
      : name.includes('15')
        ? isPro ? 'Apple A17 Pro (3nm)' : 'Apple A16 Bionic'
        : name.includes('14')
          ? isPro ? 'Apple A16 Bionic' : 'Apple A15 Bionic'
          : name.includes('13')
            ? 'Apple A15 Bionic'
            : name.includes('12')
              ? 'Apple A14 Bionic'
              : 'Apple A13 Bionic'
    const displaySize = name.includes('pro max') || name.includes('plus') ? '6.7"–6.9"' : name.includes('se') ? '4.7"' : '6.1"–6.3"'
    const chargerW = name.includes('15') || name.includes('16') ? '20W–27W USB-C PD' : '20W Lightning PD'
    return {
      display: `${displaySize} Super Retina XDR${isPro ? ' • 120Hz ProMotion' : ' • OLED'}`,
      processor: chip,
      rearCamera: isPro ? '48MP Main + 12MP Ultra-Wide + Telephoto' : '48MP / 12MP Dual Fusion Camera',
      frontCamera: '12MP TrueDepth Autofocus',
      battery: name.includes('pro max') || name.includes('plus') ? '4,323–4,685 mAh • All-day' : '3,279–3,582 mAh • Fast Charge',
      charger: `${chargerW} + Cable Included`,
      os: 'iOS 18 (Latest Supported)',
      network: '5G Dual SIM (Nano + eSIM) • Face ID',
      thickness: isPro ? '8.25 mm Titanium Frame' : '7.80 mm Aerospace Aluminum',
      baseRam: isPro ? '8GB' : name.includes('16') ? '8GB' : '6GB',
    }
  }

  if (brand === 'samsung') {
    const isUltra = name.includes('ultra')
    const isFlagship = name.includes('s25') || name.includes('s24') || name.includes('s23')
    return {
      display: isUltra
        ? '6.8"–6.9" QHD+ Dynamic AMOLED 2X • 120Hz'
        : isFlagship
          ? '6.2"–6.7" FHD+ Dynamic AMOLED 2X • 120Hz'
          : '6.6" FHD+ Super AMOLED • 120Hz',
      processor: isFlagship ? 'Snapdragon 8 Gen 3 / 8 Elite' : 'Exynos 1480 Octa-Core 5G',
      rearCamera: isUltra ? '200MP Quad Camera • 100x Space Zoom' : '50MP OIS Triple Camera',
      frontCamera: isFlagship ? '12MP Dual Pixel AF' : '32MP HDR Selfie',
      battery: isUltra ? '5,000 mAh • 45W Fast Charge' : '4,000–5,000 mAh • Fast Charge',
      charger: isFlagship ? '45W Super Fast Charger (Compatible)' : '25W Fast Charger Included',
      os: 'Android 15 • One UI 7',
      network: '5G Dual SIM • In-Display Fingerprint',
      thickness: isUltra ? '8.2–8.6 mm Armor Frame' : '7.6–8.2 mm Gorilla Glass',
      baseRam: isUltra ? '12GB' : '8GB',
    }
  }

  if (brand === 'oneplus') {
    return {
      display: isPro || name.includes('13') || name.includes('12')
        ? '6.82" 2K ProXDR AMOLED • 120Hz'
        : '6.7" FHD+ AMOLED • 120Hz',
      processor: name.includes('13') ? 'Snapdragon 8 Elite' : name.includes('12') ? 'Snapdragon 8 Gen 3' : 'Snapdragon 7+ Gen 3',
      rearCamera: name.includes('13') || name.includes('12') ? '50MP Hasselblad Triple OIS' : '50MP Sony LYT OIS Dual Cam',
      frontCamera: '32MP / 16MP Punch-Hole',
      battery: '5,400–6,000 mAh • All-Day Backup',
      charger: '80W–100W SUPERVOOC Fast Charger',
      os: 'Android 15 • OxygenOS 15',
      network: '5G Dual SIM • Wi-Fi 7 • Alert Slider',
      thickness: '8.4 mm Sleek Curve Frame',
      baseRam: name.includes('13') || name.includes('12') ? '12GB' : '8GB',
    }
  }

  const chargerByTier = market >= 35000 ? '80W–120W FlashCharge' : market >= 18000 ? '67W–80W Fast Charger' : '33W–45W Fast Charger'
  const procByTier =
    market >= 45000
      ? 'Snapdragon 8 Gen 3 / Dimensity 9300'
      : market >= 24000
        ? 'Snapdragon 7 Gen 3 / Dimensity 8300'
        : ['Snapdragon 6 Gen 1', 'Dimensity 7200 5G', 'Snapdragon 7s Gen 2'][seed % 3]

  return {
    display: `${market >= 20000 ? '6.7" 1.5K Curved AMOLED' : '6.67" FHD+ AMOLED'} • 120Hz`,
    processor: procByTier,
    rearCamera: market >= 30000 ? '50MP OIS Sony IMX Triple Cam' : '50MP OIS Dual AI Camera',
    frontCamera: market >= 25000 ? '50MP / 32MP Autofocus Selfie' : '16MP HDR Selfie',
    battery: '5,000–5,500 mAh • Long Backup',
    charger: `${chargerByTier} Included`,
    os: 'Android 14 / 15 • Clean Verified OS',
    network: '5G Dual SIM • Fingerprint + Face Unlock',
    thickness: '7.5–8.1 mm Slim Edge Design',
    baseRam: market >= 35000 ? '12GB' : '8GB',
  }
}

export function getBuyProductDetails(item) {
  const seed = hashStr(item?.id || item?.name || 'phonecity')
  const category = item?.category || 'phones'
  const basePrice = item?.buyPriceValue || Math.round(((item?.priceValue || 15000) * 1.35) / 100) * 100

  // Select palette by category / brand
  const rawPalette =
    category === 'laptops'
      ? LAPTOP_COLORS
      : category === 'audio'
        ? AUDIO_COLORS
        : BRAND_COLORS[(item?.brandId || '').toLowerCase()] || DEFAULT_PHONE_COLORS

  // Deterministic availability:
  // ~35% of models have ALL colors available; ~65% mark 1 or 2 colors "Currently Not Available"
  const allAvailable = seed % 3 === 0
  const unavailCount = allAvailable ? 0 : rawPalette.length >= 4 && seed % 2 === 0 ? 2 : 1
  const colors = rawPalette.map((c, idx) => {
    let available = true
    if (unavailCount === 1 && idx === (seed % (rawPalette.length - 1)) + 1) available = false
    if (unavailCount === 2 && idx >= rawPalette.length - 2) available = false
    const lowStock = available && (seed + idx) % 4 === 0
    return {
      ...c,
      available,
      stockLabel: !available
        ? 'Currently Not Available'
        : lowStock
          ? 'Only 2 left!'
          : 'In Stock',
    }
  })

  // Ensure first available color is selected safely
  const defaultColor = colors.find((c) => c.available) || colors[0]

  // Build RAM / Storage variants
  let variants = []
  let specs = null

  if (category === 'laptops') {
    variants = [
      { id: '8-256', label: '8GB / 256GB SSD', delta: 0 },
      { id: '16-512', label: '16GB / 512GB SSD', delta: Math.round((basePrice * 0.16) / 500) * 500 },
      { id: '16-1t', label: '16GB / 1TB SSD', delta: Math.round((basePrice * 0.28) / 500) * 500 },
    ]
    specs = {
      display: '13.3"–15.6" Retina / FHD IPS Anti-Glare',
      processor: item.popular || 'Apple M2 / Intel i5 / Ryzen 5',
      rearCamera: '1080p HD Webcam with Mic Array',
      frontCamera: 'Stereo Spatial Audio Speakers',
      battery: 'Up to 12–18 Hrs • Low Cycle Battery',
      charger: '65W–67W Original USB-C Adapter Included',
      os: item.brandId === 'apple' ? 'macOS Sequoia' : 'Windows 11 Home Genuine',
      network: 'Wi-Fi 6 • Bluetooth 5.3 • USB-C / HDMI',
      thickness: '11.3–16.5 mm Aluminum Unibody',
      baseRam: '8GB / 16GB',
    }
  } else if (category === 'audio') {
    variants = [
      { id: 'std', label: 'Standard Case', delta: 0 },
      { id: 'anc', label: 'ANC + Fast Charge', delta: Math.round((basePrice * 0.1) / 100) * 100 },
    ]
    specs = {
      display: 'LED Battery Charge Indicator',
      processor: 'Low-Latency Spatial Audio Chip',
      rearCamera: 'Active Noise Cancellation (up to 48dB)',
      frontCamera: 'Dual ENC Call Microphones',
      battery: 'Up to 30–36 Hrs with Charging Case',
      charger: 'USB-C Fast Charging Cable Included',
      os: 'Works with Android & iPhone',
      network: 'Bluetooth 5.3 • Multi-Point Connect',
      thickness: 'IP54 Sweat & Splash Resistant',
      baseRam: 'Spatial Hi-Fi',
    }
  } else {
    specs = buildSpecsForPhone(item, seed)
    const isApple = (item?.brandId || '').toLowerCase() === 'apple'
    variants = isApple
      ? [
          { id: '128', label: `${specs.baseRam} • 128GB`, storageOnly: '128GB', delta: 0 },
          { id: '256', label: `${specs.baseRam} • 256GB`, storageOnly: '256GB', delta: Math.round((basePrice * 0.1) / 500) * 500 },
          { id: '512', label: `${specs.baseRam} • 512GB`, storageOnly: '512GB', delta: Math.round((basePrice * 0.22) / 500) * 500 },
        ]
      : [
          { id: '128', label: `${specs.baseRam} / 128GB`, storageOnly: '128GB', delta: 0 },
          { id: '256', label: `${specs.baseRam === '8GB' ? '8GB' : '12GB'} / 256GB`, storageOnly: '256GB', delta: Math.round((basePrice * 0.09) / 100) * 100 },
          { id: '512', label: `12GB / 512GB`, storageOnly: '512GB', delta: Math.round((basePrice * 0.18) / 100) * 100 },
        ]
  }

  const rating = (4.4 + (seed % 5) * 0.1).toFixed(1)
  const reviewCount = 320 + (seed % 2800)
  const batteryHealth = `${88 + (seed % 11)}%`

  const qualityChecks = [
    { label: 'Display & Touch', ok: true },
    { label: `Battery Health ${batteryHealth}`, ok: true },
    { label: 'Cameras & Flash', ok: true },
    { label: 'Speakers & Mic', ok: true },
    { label: '5G / Calls / Wi-Fi', ok: true },
    { label: 'Charging Port', ok: true },
    { label: 'Face ID / Fingerprint', ok: true },
    { label: 'Clean IMEI / Zero Lock', ok: true },
  ]

  return {
    colors,
    defaultColor,
    variants,
    specs,
    rating,
    reviewCount,
    batteryHealth,
    qualityChecks,
    warranty: item.warranty || '6-Month Phone City Warranty',
  }
}
