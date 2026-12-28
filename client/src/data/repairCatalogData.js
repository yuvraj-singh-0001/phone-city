import iconScreen from '../assets/repair/icon-repair-screen.png'
import iconBattery from '../assets/repair/icon-repair-battery.png'
import iconBackglass from '../assets/repair/icon-repair-backglass.png'
import iconCharging from '../assets/repair/icon-repair-charging.png'
import iconCamera from '../assets/repair/icon-repair-camera.png'
import iconSpeaker from '../assets/repair/icon-repair-speaker.png'
import iconMic from '../assets/repair/icon-repair-mic.png'
import iconButton from '../assets/repair/icon-repair-button.png'
import iconWater from '../assets/repair/icon-repair-water.png'
import iconSmallPart from '../assets/repair/icon-repair-smallpart.png'
import iconCable from '../assets/repair/icon-repair-cable.png'
import laptopMacbook from '../assets/laptop-macbook.webp'
import laptopDell from '../assets/laptop-dell.webp'
import laptopLenovo from '../assets/laptop-lenovo.webp'

// Fixed Phone City doorstep visit + fitting charge on every repair part
export const SERVICE_CHARGE = 150

export const REPAIR_PART_ICONS = {
  screen: iconScreen,
  battery: iconBattery,
  charging: iconCharging,
  cable: iconCable,
  speaker: iconSpeaker,
  mic: iconMic,
  camera: iconCamera,
  'back-glass': iconBackglass,
  buttons: iconButton,
  'water-os': iconWater,
  'small-parts': iconSmallPart,
  'laptop-fix': laptopMacbook,
}

// 10 crisp Repair filter pills inside Categories -> Repair (plus All Repairs)
export const REPAIR_FILTER_PILLS = [
  { id: 'all', labelEn: 'All Repairs', labelHi: 'सभी रिपेयर', icon: iconScreen },
  { id: 'screen', labelEn: 'Screen / Display', labelHi: 'स्क्रीन / डिस्प्ले', icon: iconScreen },
  { id: 'battery', labelEn: 'Battery', labelHi: 'बैटरी', icon: iconBattery },
  { id: 'charging', labelEn: 'Charging Port', labelHi: 'चार्जिंग पोर्ट', icon: iconCharging },
  { id: 'cable', labelEn: 'Data Cable', labelHi: 'डेटा केबल', icon: iconCable },
  { id: 'speaker', labelEn: 'Speaker', labelHi: 'स्पीकर', icon: iconSpeaker },
  { id: 'mic', labelEn: 'Mic / Earpiece', labelHi: 'माइक / ईयरपीस', icon: iconMic },
  { id: 'camera', labelEn: 'Camera & Lens', labelHi: 'कैमरा / लेंस', icon: iconCamera },
  { id: 'back-glass', labelEn: 'Back Glass', labelHi: 'बैक ग्लास', icon: iconBackglass },
  { id: 'buttons', labelEn: 'Buttons & Tray', labelHi: 'बटन / ट्रे', icon: iconButton },
  { id: 'water-os', labelEn: 'Water & OS', labelHi: 'वाटर / सॉफ्टवेयर', icon: iconWater },
  { id: 'laptop-fix', labelEn: 'Laptop Fix', labelHi: 'लैपटॉप रिपेयर', icon: laptopMacbook },
]

function inr(n) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

// Helper builds part item with transparent Part Price + ₹150 Service Charge = Total
function makePart(id, category, name, popular, partPrice, time, image, brandNote = '') {
  const total = partPrice + SERVICE_CHARGE
  return {
    id,
    category,
    name,
    popular,
    brandNote,
    partPrice,
    serviceCharge: SERVICE_CHARGE,
    priceValue: total,
    partPriceText: inr(partPrice),
    repairPrice: inr(total),
    topPrice: inr(total),
    time,
    image,
    mode: 'repair',
  }
}

// Complete realistic Indian market repair parts list (starting from ₹50 part cost + ₹150 service charge!)
export const REPAIR_PARTS_CATALOG = [
  // Screen / Display
  makePart('rep-iphone-16pm-scr', 'screen', 'iPhone 16 Pro Max Display', 'Original LTPO OLED panel', 28500, '60 mins', iconScreen, 'Apple'),
  makePart('rep-iphone-15p-scr', 'screen', 'iPhone 15 Pro Display', 'Original Super Retina XDR', 25000, '60 mins', iconScreen, 'Apple'),
  makePart('rep-iphone-14p-scr', 'screen', 'iPhone 14 Pro Display', '120Hz ProMotion OLED', 19500, '60 mins', iconScreen, 'Apple'),
  makePart('rep-sam-s24u-scr', 'screen', 'S24 Ultra AMOLED Screen', 'Dynamic AMOLED 2X display', 18500, '60 mins', iconScreen, 'Samsung'),
  makePart('rep-op-12-scr', 'screen', 'OnePlus 12/13 Display', 'Curved 120Hz AMOLED panel', 10500, '50 mins', iconScreen, 'OnePlus'),
  makePart('rep-screen-oled', 'screen', 'Mid-Range AMOLED Screen', 'vivo, OPPO, realme, iQOO', 3200, '45 mins', iconScreen),
  makePart('rep-screen-lcd', 'screen', 'Budget LCD / Display', 'Cracked or dead touch fix', 1100, '45 mins', iconScreen),
  makePart('rep-touch-glass', 'screen', 'Outer Touch Glass', 'Display OK, only glass broken', 650, '60 mins', iconScreen),

  // Battery
  makePart('rep-battery-iphone-pro', 'battery', 'iPhone Pro Battery', '100% health high-cap cell', 4200, '35 mins', iconBattery, 'Apple'),
  makePart('rep-battery-iphone', 'battery', 'iPhone Standard Battery', 'iPhone 11–15 certified cell', 2100, '30 mins', iconBattery, 'Apple'),
  makePart('rep-battery-flagship', 'battery', 'Samsung / Pixel Battery', 'S-series & Pixel OEM pack', 1850, '35 mins', iconBattery),
  makePart('rep-battery-fast', 'battery', 'Fast-Charge Battery Cell', '65W–120W OnePlus / iQOO', 1050, '35 mins', iconBattery),
  makePart('rep-battery-std', 'battery', 'Standard Phone Battery', 'Redmi, realme, vivo, POCO', 550, '30 mins', iconBattery),

  // Charging Port
  makePart('rep-charge-iphone', 'charging', 'iPhone Charging Flex', 'USB-C / Lightning original', 1200, '40 mins', iconCharging, 'Apple'),
  makePart('rep-charge-ic', 'charging', 'Charging IC Repair', 'No charge / slow charging', 1100, '90 mins', iconCharging),
  makePart('rep-charge-port', 'charging', 'Type-C Charging Board', 'Sub-board OEM replacement', 350, '30 mins', iconCharging),
  makePart('rep-charge-pin', 'charging', 'Charging Pin / Jack', 'Loose cable or damaged pin', 150, '30 mins', iconCharging),

  // Data Cables & Fast Chargers (from ₹50!)
  makePart('rep-cable-micro', 'cable', 'Micro-USB Data Cable', '1m fast sync & charge', 50, 'Same day', iconCable),
  makePart('rep-cable-typec', 'cable', 'Type-C Data Cable', 'Durable 3A fast charging', 99, 'Same day', iconCable),
  makePart('rep-cable-braided', 'cable', '65W Braided Type-C', 'Heavy-duty Warp/SuperVOOC', 249, 'Same day', iconCable),
  makePart('rep-cable-lightning', 'cable', 'iPhone Lightning Cable', 'MFi-grade fast sync lead', 350, 'Same day', iconCable, 'Apple'),
  makePart('rep-cable-usbc-apple', 'cable', 'iPhone 15/16 USB-C', '60W braided original feel', 599, 'Same day', iconCable, 'Apple'),
  makePart('rep-adapter-20w', 'cable', '20W PD Fast Adapter', 'Safe dual-chip wall brick', 499, 'Same day', iconCable),
  makePart('rep-adapter-65w', 'cable', '65W Super Fast Charger', 'OnePlus, realme, vivo, iQOO', 999, 'Same day', iconCable),
  makePart('rep-car-charger', 'cable', 'Dual-Port Car Charger', '36W fast drive charging', 299, 'Same day', iconCable),

  // Speaker
  makePart('rep-speaker-flagship', 'speaker', 'iPhone / S-Series Speaker', 'Stereo loud speaker module', 950, '35 mins', iconSpeaker),
  makePart('rep-speaker', 'speaker', 'Loud Speaker Module', 'Low or crackling ring sound', 350, '30 mins', iconSpeaker),
  makePart('rep-speaker-mesh', 'speaker', 'Speaker Dust Mesh', 'Blocked grille deep clean', 50, '20 mins', iconSpeaker),

  // Mic & Earpiece
  makePart('rep-earpiece-flag', 'mic', 'iPhone Earpiece Flex', 'Top call speaker + sensor', 1150, '40 mins', iconMic, 'Apple'),
  makePart('rep-earpiece', 'mic', 'Call Earpiece Speaker', 'Can’t hear caller voice', 280, '30 mins', iconMic),
  makePart('rep-mic', 'mic', 'Primary Mic Flex', 'Voice unclear on calls', 220, '30 mins', iconMic),
  makePart('rep-earpiece-net', 'mic', 'Earpiece Net / Clean', 'Low voice dust blockage', 70, '20 mins', iconMic),

  // Camera & Lens
  makePart('rep-rear-cam-flag', 'camera', 'iPhone / Ultra Rear Cam', 'OIS triple lens module', 6500, '50 mins', iconCamera),
  makePart('rep-rear-cam', 'camera', 'Rear Camera Module', 'Blurry or shaky camera fix', 950, '45 mins', iconCamera),
  makePart('rep-front-cam', 'camera', 'Selfie Camera Sensor', 'Front lens replacement', 650, '40 mins', iconCamera),
  makePart('rep-cam-glass', 'camera', 'Camera Lens Glass', 'Cracked outer ring glass', 50, '20 mins', iconCamera),

  // Back Glass
  makePart('rep-back-iphone', 'back-glass', 'iPhone Back Glass', 'Laser removal & MagSafe fit', 3200, '60 mins', iconBackglass, 'Apple'),
  makePart('rep-body-frame', 'back-glass', 'Full Body Housing', 'Bent frame or cracked panel', 1250, '90 mins', iconBackglass),
  makePart('rep-back-glass', 'back-glass', 'Android Back Panel', 'Glossy OEM back glass swap', 450, '45 mins', iconBackglass),

  // Buttons & Small ₹50+ Parts
  makePart('rep-sim-tray', 'buttons', 'SIM Tray Replacement', 'Matching color tray slot', 60, '10 mins', iconSmallPart),
  makePart('rep-power-btn', 'buttons', 'Power Button Strip', 'Stuck or broken switch', 90, '30 mins', iconButton),
  makePart('rep-vol-btn', 'buttons', 'Volume Button Set', 'Up / down side key flex', 100, '30 mins', iconButton),
  makePart('rep-sensor-prox', 'buttons', 'Proximity Sensor Flex', 'Screen off call bug fix', 220, '35 mins', iconButton),

  // Water & Software
  makePart('rep-water', 'water-os', 'Water Damage Service', 'Ultrasonic board cleaning', 650, '120 mins', iconWater),
  makePart('rep-os-flash', 'water-os', 'Software / OS Flash', 'Bootloop, hang, update fix', 350, '45 mins', iconWater),
  makePart('rep-clean-port', 'water-os', 'Full Port & Dust Clean', 'Charging & audio tune-up', 50, '20 mins', iconWater),

  // Laptop Fix
  makePart('rep-lap-screen', 'laptop-fix', 'Laptop Display Panel', 'LCD / IPS FHD screen swap', 3350, '60 mins', laptopMacbook),
  makePart('rep-lap-battery', 'laptop-fix', 'Laptop Battery Pack', 'OEM high-cycle battery', 1850, '45 mins', laptopDell),
  makePart('rep-lap-keyboard', 'laptop-fix', 'Keyboard / SSD Fix', 'Sticky keys or SSD upgrade', 1350, '45 mins', laptopLenovo),
]

function roundPrice(n) {
  if (n >= 1000) return Math.round(n / 100) * 100
  return Math.max(50, Math.round(n / 10) * 10)
}

// Compute realistic Indian market PART price + ₹150 fitting charge for ANY specific phone model!
export function getModelPartPrice(model, partType = 'screen') {
  const m = model.marketPrice || 15000
  const isApple = model.brandId === 'apple'
  const isSamsung = model.brandId === 'samsung'
  const nameLower = (model.name || '').toLowerCase()

  let partPrice = 1200

  if (partType === 'screen') {
    if (isApple) {
      if (nameLower.includes('16 pro max')) partPrice = 28500
      else if (nameLower.includes('16 pro') || nameLower.includes('15 pro max')) partPrice = 25000
      else if (nameLower.includes('15 pro')) partPrice = 24500
      else if (nameLower.includes('14 pro')) partPrice = 19500
      else if (nameLower.includes('16')) partPrice = 18500
      else if (nameLower.includes('15')) partPrice = 15500
      else partPrice = roundPrice(m * 0.28)
    } else if (isSamsung) {
      if (nameLower.includes('ultra')) partPrice = m > 75000 ? 21500 : 18500
      else if (m >= 45000) partPrice = roundPrice(m * 0.24)
      else partPrice = roundPrice(Math.max(2200, m * 0.22))
    } else if (m >= 40000) {
      partPrice = roundPrice(m * 0.22)
    } else if (m >= 20000) {
      partPrice = roundPrice(m * 0.19)
    } else {
      partPrice = roundPrice(Math.max(1050, m * 0.16))
    }
  } else if (partType === 'battery') {
    if (isApple) partPrice = m >= 65000 ? 4200 : 2800
    else if (m >= 50000) partPrice = 2400
    else if (m >= 25000) partPrice = 1350
    else partPrice = roundPrice(Math.max(550, m * 0.055))
  } else if (partType === 'charging') {
    if (isApple) partPrice = m >= 65000 ? 1400 : 950
    else if (m >= 40000) partPrice = 850
    else if (m >= 20000) partPrice = 420
    else partPrice = roundPrice(Math.max(180, m * 0.02))
  } else if (partType === 'cable') {
    if (isApple) partPrice = nameLower.includes('15') || nameLower.includes('16') ? 599 : 350
    else if (m >= 40000) partPrice = 299
    else if (m >= 20000) partPrice = 199
    else partPrice = 99
  } else if (partType === 'speaker') {
    if (isApple) partPrice = 1200
    else if (m >= 40000) partPrice = 750
    else partPrice = roundPrice(Math.max(200, m * 0.02))
  } else if (partType === 'mic') {
    if (isApple) partPrice = 950
    else if (m >= 40000) partPrice = 550
    else partPrice = roundPrice(Math.max(140, m * 0.015))
  } else if (partType === 'camera') {
    if (isApple) partPrice = m >= 65000 ? 7500 : 4800
    else if (m >= 50000) partPrice = 4200
    else if (m >= 20000) partPrice = 1450
    else partPrice = roundPrice(Math.max(450, m * 0.05))
  } else if (partType === 'back-glass') {
    if (isApple) partPrice = m >= 65000 ? 3800 : 2600
    else if (m >= 40000) partPrice = 1650
    else partPrice = roundPrice(Math.max(450, m * 0.035))
  } else if (partType === 'buttons') {
    partPrice = isApple ? 450 : m >= 35000 ? 250 : 90
  } else if (partType === 'water-os') {
    partPrice = m >= 50000 ? 950 : 550
  } else if (partType === 'cam-glass') {
    partPrice = isApple ? 290 : m >= 35000 ? 150 : 50
  }

  return {
    partPrice,
    serviceCharge: SERVICE_CHARGE,
    total: partPrice + SERVICE_CHARGE,
    partPriceText: inr(partPrice),
    totalText: inr(partPrice + SERVICE_CHARGE),
  }
}

export function getModelAllRepairBreakdown(model) {
  return [
    { id: 'screen', labelEn: 'Screen', labelHi: 'स्क्रीन', icon: iconScreen, ...getModelPartPrice(model, 'screen') },
    { id: 'battery', labelEn: 'Battery', labelHi: 'बैटरी', icon: iconBattery, ...getModelPartPrice(model, 'battery') },
    { id: 'charging', labelEn: 'Charging', labelHi: 'चार्जिंग', icon: iconCharging, ...getModelPartPrice(model, 'charging') },
    { id: 'cable', labelEn: 'Data Cable', labelHi: 'डेटा केबल', icon: iconCable, ...getModelPartPrice(model, 'cable') },
    { id: 'speaker', labelEn: 'Speaker', labelHi: 'स्पीकर', icon: iconSpeaker, ...getModelPartPrice(model, 'speaker') },
    { id: 'mic', labelEn: 'Mic', labelHi: 'माइक', icon: iconMic, ...getModelPartPrice(model, 'mic') },
    { id: 'camera', labelEn: 'Camera', labelHi: 'कैमरा', icon: iconCamera, ...getModelPartPrice(model, 'camera') },
    { id: 'back-glass', labelEn: 'Back Glass', labelHi: 'बैक ग्लास', icon: iconBackglass, ...getModelPartPrice(model, 'back-glass') },
    { id: 'buttons', labelEn: 'Buttons', labelHi: 'बटन', icon: iconButton, ...getModelPartPrice(model, 'buttons') },
    { id: 'cam-glass', labelEn: 'Lens Glass', labelHi: 'लेंस ग्लास', icon: iconSmallPart, ...getModelPartPrice(model, 'cam-glass') },
  ]
}
