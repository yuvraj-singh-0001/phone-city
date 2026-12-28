import { PHONE_MODELS } from './phoneModels'
import brandApple from '../assets/brand-apple.jpg'
import brandSamsung from '../assets/brand-samsung.jpg'
import brandVivo from '../assets/brand-vivo.jpg'
import brandOppo from '../assets/brand-oppo.jpg'
import brandPoco from '../assets/brand-poco.jpg'
import brandMotorola from '../assets/brand-motorola.jpg'
import brandOnePlus from '../assets/brand-oneplus.jpg'
import brandRealme from '../assets/brand-realme.jpg'
import brandNothing from '../assets/brand-nothing.jpg'
import brandXiaomi from '../assets/brand-xiaomi.jpg'
import brandGoogle from '../assets/brand-google.jpg'
import brandIqoo from '../assets/brand-iqoo.jpg'
import brandInfinix from '../assets/brand-infinix.jpg'
import brandTecno from '../assets/brand-tecno.jpg'
import brandHonor from '../assets/brand-honor.jpg'
import brandAsus from '../assets/brand-asus.jpg'
import brandSony from '../assets/brand-sony.jpg'
import brandNokia from '../assets/brand-nokia.jpg'

import laptopMacbook from '../assets/laptop-macbook.webp'
import laptopDell from '../assets/laptop-dell.webp'
import laptopHp from '../assets/laptop-hp.webp'
import laptopLenovo from '../assets/laptop-lenovo.webp'
import laptopAsus from '../assets/laptop-asus.webp'

import audioAirpods from '../assets/audio-airpods.webp'
import audioAirpodsMax from '../assets/audio-airpodsmax.webp'
import audioBeats from '../assets/audio-beats.webp'

// Buyback offers are calculated at ~20% below typical Indian market resale value
export const BUYBACK_DISCOUNT_PERCENT = 20

export function formatINR(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}

export const CATALOG_CATEGORIES = [
  { id: 'all', labelEn: 'All Devices', labelHi: 'सभी डिवाइस' },
  { id: 'phones', labelEn: 'Smartphones', labelHi: 'स्मार्टफ़ोन' },
  { id: 'laptops', labelEn: 'Laptops', labelHi: 'लैपटॉप' },
  { id: 'audio', labelEn: 'Earbuds', labelHi: 'ईयरबड्स' },
]

// Additional phone brands (1 hero model each)
export const EXTRA_PHONE_MODELS = [
  { id: 'infinix-zero-30', brandId: 'infinix', brandName: 'Infinix', name: 'Infinix Zero 30', popular: 'Infinix • 256GB', storage: '256GB', category: 'phones', image: brandInfinix, marketPrice: 12000, priceValue: 9600, topPrice: '₹9,600', buyPriceValue: 13200, buyPrice: '₹13,200', repairPriceValue: 1699, repairPrice: '₹1,699', warranty: '6-Mo Warranty', time: '45 mins' },
  { id: 'tecno-camon-20', brandId: 'tecno', brandName: 'TECNO', name: 'TECNO Camon 20', popular: 'TECNO • 256GB', storage: '256GB', category: 'phones', image: brandTecno, marketPrice: 11000, priceValue: 8800, topPrice: '₹8,800', buyPriceValue: 12100, buyPrice: '₹12,100', repairPriceValue: 1599, repairPrice: '₹1,599', warranty: '6-Mo Warranty', time: '45 mins' },
  { id: 'honor-90', brandId: 'honor', brandName: 'HONOR', name: 'HONOR 90 5G', popular: 'HONOR • 256GB', storage: '256GB', category: 'phones', image: brandHonor, marketPrice: 16000, priceValue: 12800, topPrice: '₹12,800', buyPriceValue: 17600, buyPrice: '₹17,600', repairPriceValue: 2299, repairPrice: '₹2,299', warranty: '6-Mo Warranty', time: '45 mins' },
  { id: 'asus-rog-7', brandId: 'asus', brandName: 'ASUS ROG', name: 'ROG Phone 7', popular: 'ASUS • 256GB', storage: '256GB', category: 'phones', image: brandAsus, marketPrice: 36000, priceValue: 28800, topPrice: '₹28,800', buyPriceValue: 39600, buyPrice: '₹39,600', repairPriceValue: 4999, repairPrice: '₹4,999', warranty: '6-Mo Warranty', time: '60 mins' },
  { id: 'sony-xperia-1v', brandId: 'sony', brandName: 'Sony Xperia', name: 'Xperia 1 V', popular: 'Sony • 256GB', storage: '256GB', category: 'phones', image: brandSony, marketPrice: 34000, priceValue: 27200, topPrice: '₹27,200', buyPriceValue: 37400, buyPrice: '₹37,400', repairPriceValue: 4799, repairPrice: '₹4,799', warranty: '6-Mo Warranty', time: '60 mins' },
  { id: 'nokia-x30', brandId: 'nokia', brandName: 'Nokia', name: 'Nokia X30 5G', popular: 'Nokia • 256GB', storage: '256GB', category: 'phones', image: brandNokia, marketPrice: 10000, priceValue: 8000, topPrice: '₹8,000', buyPriceValue: 11000, buyPrice: '₹11,000', repairPriceValue: 1499, repairPrice: '₹1,499', warranty: '6-Mo Warranty', time: '45 mins' },
]

export const OTHER_DEVICES = [
  // Laptops (Sell = market × 0.80, Buy = market × 1.10)
  { id: 'macbook', brandId: 'apple', name: 'MacBook Air M2', category: 'laptops', image: laptopMacbook, marketPrice: 62000, priceValue: 49600, topPrice: '₹49,600', buyPriceValue: 68800, buyPrice: '₹68,800', repairPriceValue: 7499, repairPrice: '₹7,499', popular: 'Apple • 8GB / 256GB', warranty: '12-Mo Warranty', time: '60 mins' },
  { id: 'dell', brandId: 'dell', name: 'Dell XPS 13', category: 'laptops', image: laptopDell, marketPrice: 48000, priceValue: 38400, topPrice: '₹38,400', buyPriceValue: 52800, buyPrice: '₹52,800', repairPriceValue: 4999, repairPrice: '₹4,999', popular: 'Dell • i5 / 512GB', warranty: '12-Mo Warranty', time: '60 mins' },
  { id: 'hp', brandId: 'hp', name: 'HP Pavilion 15', category: 'laptops', image: laptopHp, marketPrice: 34000, priceValue: 27200, topPrice: '₹27,200', buyPriceValue: 37400, buyPrice: '₹37,400', repairPriceValue: 3499, repairPrice: '₹3,499', popular: 'HP • Ryzen 5 / 512GB', warranty: '12-Mo Warranty', time: '60 mins' },
  { id: 'lenovo', brandId: 'lenovo', name: 'ThinkPad X1', category: 'laptops', image: laptopLenovo, marketPrice: 42000, priceValue: 33600, topPrice: '₹33,600', buyPriceValue: 46200, buyPrice: '₹46,200', repairPriceValue: 3999, repairPrice: '₹3,999', popular: 'Lenovo • i7 / 512GB', warranty: '12-Mo Warranty', time: '60 mins' },
  { id: 'asus-lap', brandId: 'asus', name: 'ROG Zephyrus', category: 'laptops', image: laptopAsus, marketPrice: 55000, priceValue: 44000, topPrice: '₹44,000', buyPriceValue: 60500, buyPrice: '₹60,500', repairPriceValue: 5499, repairPrice: '₹5,499', popular: 'ASUS • RTX / 1TB', warranty: '12-Mo Warranty', time: '90 mins' },
  { id: 'acer', brandId: 'acer', name: 'Acer Swift Go', category: 'laptops', image: laptopHp, imgClass: 'hue-rotate-[-45deg] saturate-125', marketPrice: 30000, priceValue: 24000, topPrice: '₹24,000', buyPriceValue: 33000, buyPrice: '₹33,000', repairPriceValue: 2999, repairPrice: '₹2,999', popular: 'Acer • i5 / 512GB', warranty: '12-Mo Warranty', time: '60 mins' },

  // Earbuds & Audio
  { id: 'airpods', brandId: 'apple', name: 'AirPods Pro 2', category: 'audio', image: audioAirpods, marketPrice: 11500, priceValue: 9200, topPrice: '₹9,200', buyPriceValue: 12700, buyPrice: '₹12,700', repairPriceValue: 1499, repairPrice: '₹1,499', popular: 'Apple • USB-C Case', warranty: '6-Mo Warranty', time: '30 mins' },
  { id: 'sony-audio', brandId: 'sony', name: 'Sony XM5', category: 'audio', image: audioAirpodsMax, marketPrice: 14000, priceValue: 11200, topPrice: '₹11,200', buyPriceValue: 15400, buyPrice: '₹15,400', repairPriceValue: 1699, repairPrice: '₹1,699', popular: 'Sony • ANC Wireless', warranty: '6-Mo Warranty', time: '30 mins' },
  { id: 'jbl', brandId: 'jbl', name: 'JBL Tour Pro 2', category: 'audio', image: audioBeats, imgClass: 'hue-rotate-[-35deg] saturate-150', marketPrice: 6500, priceValue: 5200, topPrice: '₹5,200', buyPriceValue: 7200, buyPrice: '₹7,200', repairPriceValue: 899, repairPrice: '₹899', popular: 'JBL • Spatial Sound', warranty: '6-Mo Warranty', time: '30 mins' },
  { id: 'galaxy-buds', brandId: 'samsung', name: 'Galaxy Buds 2 Pro', category: 'audio', image: audioAirpods, imgClass: 'hue-rotate-180 brightness-95 contrast-105', marketPrice: 6500, priceValue: 5200, topPrice: '₹5,200', buyPriceValue: 7200, buyPrice: '₹7,200', repairPriceValue: 999, repairPrice: '₹999', popular: 'Samsung • 24-bit Hi-Fi', warranty: '6-Mo Warranty', time: '30 mins' },
  { id: 'oneplus-buds', brandId: 'oneplus', name: 'OnePlus Buds Pro 2', category: 'audio', image: audioBeats, imgClass: 'hue-rotate-[-95deg] saturate-150', marketPrice: 5000, priceValue: 4000, topPrice: '₹4,000', buyPriceValue: 5500, buyPrice: '₹5,500', repairPriceValue: 799, repairPrice: '₹799', popular: 'OnePlus • Dual Driver', warranty: '6-Mo Warranty', time: '30 mins' },
  { id: 'nothing-ear', brandId: 'nothing', name: 'Nothing Ear (2)', category: 'audio', image: audioAirpodsMax, imgClass: 'grayscale contrast-125 brightness-95', marketPrice: 4800, priceValue: 3800, topPrice: '₹3,800', buyPriceValue: 5300, buyPrice: '₹5,300', repairPriceValue: 799, repairPrice: '₹799', popular: 'Nothing • Transparent', warranty: '6-Mo Warranty', time: '30 mins' },
]

export const ALL_CATALOG_ITEMS = [
  ...PHONE_MODELS,
  ...EXTRA_PHONE_MODELS,
  ...OTHER_DEVICES,
]

export const BUY_CONDITION_FILTERS = [
  { id: 'all', labelEn: 'All Phones', labelHi: 'सभी फ़ोन', badgeEn: '', badgeHi: '', multiplier: 1 },
  { id: 'new', labelEn: 'New Phone', labelHi: 'नया फ़ोन', badgeEn: 'New', badgeHi: 'नया', multiplier: 1.08 },
  { id: '3m', labelEn: '3 Months Old', labelHi: '3 महीने पुराना', badgeEn: '3m Old', badgeHi: '3म.', multiplier: 1.03 },
  { id: '6m', labelEn: '6 Months Old', labelHi: '6 महीने पुराना', badgeEn: '6m Old', badgeHi: '6म.', multiplier: 0.98 },
  { id: '8m', labelEn: '8 Months Old', labelHi: '8 महीने पुराना', badgeEn: '8m Old', badgeHi: '8म.', multiplier: 0.95 },
  { id: '10m', labelEn: '10 Months Old', labelHi: '10 महीने पुराना', badgeEn: '10m Old', badgeHi: '10म.', multiplier: 0.93 },
  { id: '1y', labelEn: '1 Year Old', labelHi: '1 साल पुराना', badgeEn: '1y Old', badgeHi: '1सा.', multiplier: 0.9 },
  { id: '18m', labelEn: '18 Months Old', labelHi: '1.5 साल पुराना', badgeEn: '18m Old', badgeHi: '1.5सा.', multiplier: 0.86 },
  { id: '2y', labelEn: '2 Years Old', labelHi: '2 साल पुराना', badgeEn: '2y Old', badgeHi: '2सा.', multiplier: 0.82 },
  { id: 'superb', labelEn: 'Superb', labelHi: 'सुपर्ब', badgeEn: 'Superb', badgeHi: 'सुपर्ब', multiplier: 0.96 },
]

const CONDITION_ROTATION = [
  'new',
  '3m',
  'superb',
  '6m',
  '8m',
  '10m',
  '1y',
  '18m',
  '2y',
  'superb',
  '3m',
  '6m',
  'new',
  '8m',
  '10m',
  '1y',
]

const CONDITION_BADGE_MAP = {
  new: { labelEn: 'New', labelHi: 'नया', cls: 'bg-emerald-500 text-white' },
  '3m': { labelEn: '3m Old', labelHi: '3म.', cls: 'bg-teal-500 text-white' },
  '6m': { labelEn: '6m Old', labelHi: '6म.', cls: 'bg-sky-500 text-white' },
  '8m': { labelEn: '8m Old', labelHi: '8म.', cls: 'bg-indigo-500 text-white' },
  '10m': { labelEn: '10m Old', labelHi: '10म.', cls: 'bg-violet-500 text-white' },
  '1y': { labelEn: '1y Old', labelHi: '1सा.', cls: 'bg-amber-500 text-slate-950' },
  '18m': { labelEn: '18m Old', labelHi: '1.5सा.', cls: 'bg-orange-500 text-white' },
  '2y': { labelEn: '2y Old', labelHi: '2सा.', cls: 'bg-slate-600 text-white' },
  superb: { labelEn: 'Superb', labelHi: 'सुपर्ब', cls: 'bg-[#BE185D] text-white' },
}

export const BUY_CATALOG_ITEMS = ALL_CATALOG_ITEMS.map((item, idx) => {
  const conditionTag = CONDITION_ROTATION[idx % CONDITION_ROTATION.length]
  const badgeInfo = CONDITION_BADGE_MAP[conditionTag]
  return {
    ...item,
    mode: 'buy',
    conditionTag,
    conditionBadgeEn: badgeInfo.labelEn,
    conditionBadgeHi: badgeInfo.labelHi,
    conditionBadgeClass: badgeInfo.cls,
  }
})

// Dynamic Repair categories & sub-services
export const REPAIR_CATEGORIES = [
  { id: 'all-repairs', labelEn: 'All Repairs', labelHi: 'सभी रिपेयर' },
  { id: 'by-phone', labelEn: 'By Phone', labelHi: 'मॉडल अनुसार' },
  { id: 'screen', labelEn: 'Screen Fix', labelHi: 'स्क्रीन रिपेयर' },
  { id: 'battery', labelEn: 'Battery', labelHi: 'बैटरी' },
  { id: 'charging', labelEn: 'Charging', labelHi: 'चार्जिंग' },
  { id: 'audio-mic', labelEn: 'Speaker & Mic', labelHi: 'स्पीकर/माइक' },
  { id: 'camera', labelEn: 'Camera', labelHi: 'कैमरा' },
  { id: 'back-glass', labelEn: 'Back Glass', labelHi: 'बैक ग्लास' },
  { id: 'software', labelEn: 'Water & OS', labelHi: 'वाटर/सॉफ्टवेयर' },
  { id: 'laptop-fix', labelEn: 'Laptop Fix', labelHi: 'लैपटॉप रिपेयर' },
]

export const REPAIR_SERVICES = [
  { id: 'rep-screen-lcd', category: 'screen', name: 'Display / LCD', popular: 'Cracked or dead touch', priceValue: 1199, topPrice: '₹1,199', time: '45 mins', image: brandApple },
  { id: 'rep-screen-oled', category: 'screen', name: 'AMOLED Screen', popular: 'Original grade display', priceValue: 2499, topPrice: '₹2,499', time: '45 mins', image: brandSamsung },
  { id: 'rep-touch-glass', category: 'screen', name: 'Outer Glass', popular: 'Display works, glass cracked', priceValue: 799, topPrice: '₹799', time: '60 mins', image: brandOnePlus },

  { id: 'rep-battery-std', category: 'battery', name: 'Phone Battery', popular: 'Fast drain or swelling', priceValue: 699, topPrice: '₹699', time: '30 mins', image: brandXiaomi },
  { id: 'rep-battery-iphone', category: 'battery', name: 'iPhone Battery', popular: 'High-capacity cell', priceValue: 1499, topPrice: '₹1,499', time: '30 mins', image: brandApple },
  { id: 'rep-battery-fast', category: 'battery', name: 'Fast-Charge Cell', popular: '65W–120W certified cell', priceValue: 1099, topPrice: '₹1,099', time: '40 mins', image: brandIqoo },

  { id: 'rep-charge-port', category: 'charging', name: 'Charging Port', popular: 'Type-C / Lightning jack', priceValue: 599, topPrice: '₹599', time: '30 mins', image: brandOppo },
  { id: 'rep-charge-ic', category: 'charging', name: 'Charging IC', popular: 'Not charging / slow charge', priceValue: 1299, topPrice: '₹1,299', time: '90 mins', image: brandVivo },
  { id: 'rep-power-btn', category: 'charging', name: 'Power / Volume', popular: 'Stuck or broken buttons', priceValue: 499, topPrice: '₹499', time: '30 mins', image: brandRealme },

  { id: 'rep-speaker', category: 'audio-mic', name: 'Loud Speaker', popular: 'Low or crackling sound', priceValue: 499, topPrice: '₹499', time: '30 mins', image: audioAirpods },
  { id: 'rep-earpiece', category: 'audio-mic', name: 'Call Earpiece', popular: 'Can’t hear caller voice', priceValue: 449, topPrice: '₹449', time: '30 mins', image: brandMotorola },
  { id: 'rep-mic', category: 'audio-mic', name: 'Mic Replacement', popular: 'Voice not clear on calls', priceValue: 499, topPrice: '₹499', time: '30 mins', image: brandNokia },

  { id: 'rep-rear-cam', category: 'camera', name: 'Rear Camera', popular: 'Blurry / shaky photo fix', priceValue: 999, topPrice: '₹999', time: '45 mins', image: brandGoogle },
  { id: 'rep-front-cam', category: 'camera', name: 'Selfie Camera', popular: 'Front lens replacement', priceValue: 799, topPrice: '₹799', time: '40 mins', image: brandNothing },
  { id: 'rep-cam-glass', category: 'camera', name: 'Camera Glass', popular: 'Cracked lens cover fix', priceValue: 399, topPrice: '₹399', time: '20 mins', image: brandPoco },

  { id: 'rep-back-glass', category: 'back-glass', name: 'Back Glass', popular: 'Laser removal & fit', priceValue: 899, topPrice: '₹899', time: '60 mins', image: brandApple },
  { id: 'rep-body-frame', category: 'back-glass', name: 'Body Housing', popular: 'Bent frame or panel', priceValue: 1399, topPrice: '₹1,399', time: '90 mins', image: brandHonor },

  { id: 'rep-water', category: 'software', name: 'Water Damage', popular: 'Deep board cleaning', priceValue: 799, topPrice: '₹799', time: '120 mins', image: brandTecno },
  { id: 'rep-os-flash', category: 'software', name: 'Software / OS', popular: 'Bootloop, hang, update', priceValue: 499, topPrice: '₹499', time: '45 mins', image: brandInfinix },

  { id: 'rep-lap-screen', category: 'laptop-fix', name: 'Laptop Screen', popular: 'LCD / IPS panel swap', priceValue: 3499, topPrice: '₹3,499', time: '60 mins', image: laptopMacbook },
  { id: 'rep-lap-battery', category: 'laptop-fix', name: 'Laptop Battery', popular: 'OEM replacement pack', priceValue: 1999, topPrice: '₹1,999', time: '45 mins', image: laptopDell },
  { id: 'rep-lap-keyboard', category: 'laptop-fix', name: 'Keyboard / SSD', popular: 'Sticky keys or upgrade', priceValue: 1499, topPrice: '₹1,499', time: '45 mins', image: laptopLenovo },
].map((s) => ({ ...s, mode: 'repair' }))
