import { BRANDS } from './homeData'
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

export const CATALOG_CATEGORIES = [
  { id: 'all', labelEn: 'All Devices', labelHi: 'सभी डिवाइस' },
  { id: 'phones', labelEn: 'Smartphones', labelHi: 'स्मार्टफ़ोन' },
  { id: 'laptops', labelEn: 'Laptops', labelHi: 'लैपटॉप' },
  { id: 'audio', labelEn: 'Earbuds', labelHi: 'ईयरबड्स' },
]

export const EXTRA_PHONE_BRANDS = [
  { id: 'google', name: 'Google Pixel', category: 'phones', image: brandGoogle, marketPrice: 32000, priceValue: 25500, topPrice: '₹25,500', popular: 'Pixel 8 Pro' },
  { id: 'iqoo', name: 'iQOO', category: 'phones', image: brandIqoo, marketPrice: 23000, priceValue: 18400, topPrice: '₹18,400', popular: 'iQOO Neo 9 Pro' },
  { id: 'infinix', name: 'Infinix', category: 'phones', image: brandInfinix, marketPrice: 12000, priceValue: 9600, topPrice: '₹9,600', popular: 'Zero 30 5G' },
  { id: 'tecno', name: 'TECNO', category: 'phones', image: brandTecno, marketPrice: 11000, priceValue: 8800, topPrice: '₹8,800', popular: 'Camon 20 Pro' },
  { id: 'honor', name: 'HONOR', category: 'phones', image: brandHonor, marketPrice: 16000, priceValue: 12800, topPrice: '₹12,800', popular: 'HONOR 90 5G' },
  { id: 'asus', name: 'ASUS ROG', category: 'phones', image: brandAsus, marketPrice: 36000, priceValue: 28800, topPrice: '₹28,800', popular: 'ROG Phone 7' },
  { id: 'sony', name: 'Sony Xperia', category: 'phones', image: brandSony, marketPrice: 34000, priceValue: 27200, topPrice: '₹27,200', popular: 'Xperia 1 V' },
  { id: 'nokia', name: 'Nokia', category: 'phones', image: brandNokia, marketPrice: 10000, priceValue: 8000, topPrice: '₹8,000', popular: 'Nokia X30 5G' },
]

export const OTHER_DEVICES = [
  // Laptops (market × 0.80)
  { id: 'macbook', name: 'MacBook', category: 'laptops', image: laptopMacbook, marketPrice: 60000, priceValue: 48000, topPrice: '₹48,000', popular: 'MacBook Air M2' },
  { id: 'dell', name: 'Dell Laptop', category: 'laptops', image: laptopDell, marketPrice: 48000, priceValue: 38400, topPrice: '₹38,400', popular: 'Dell XPS 13' },
  { id: 'hp', name: 'HP Laptop', category: 'laptops', image: laptopHp, marketPrice: 34000, priceValue: 27200, topPrice: '₹27,200', popular: 'HP Pavilion 15' },
  { id: 'lenovo', name: 'Lenovo', category: 'laptops', image: laptopLenovo, marketPrice: 42000, priceValue: 33600, topPrice: '₹33,600', popular: 'ThinkPad X1' },
  { id: 'asus-lap', name: 'ASUS Laptop', category: 'laptops', image: laptopAsus, marketPrice: 55000, priceValue: 44000, topPrice: '₹44,000', popular: 'ROG Zephyrus' },
  { id: 'acer', name: 'Acer', category: 'laptops', image: laptopHp, imgClass: 'hue-rotate-[-45deg] saturate-125', marketPrice: 30000, priceValue: 24000, topPrice: '₹24,000', popular: 'Swift Go 14' },

  // Earbuds & Audio (market × 0.80)
  { id: 'airpods', name: 'AirPods', category: 'audio', image: audioAirpods, marketPrice: 11500, priceValue: 9200, topPrice: '₹9,200', popular: 'AirPods Pro (2nd)' },
  { id: 'sony-audio', name: 'Sony Audio', category: 'audio', image: audioAirpodsMax, marketPrice: 14000, priceValue: 11200, topPrice: '₹11,200', popular: 'WH / WF-1000XM5' },
  { id: 'jbl', name: 'JBL Audio', category: 'audio', image: audioBeats, imgClass: 'hue-rotate-[-35deg] saturate-150', marketPrice: 6500, priceValue: 5200, topPrice: '₹5,200', popular: 'JBL Tour Pro 2' },
  { id: 'galaxy-buds', name: 'Galaxy Buds', category: 'audio', image: audioAirpods, imgClass: 'hue-rotate-180 brightness-95 contrast-105', marketPrice: 6500, priceValue: 5200, topPrice: '₹5,200', popular: 'Buds 2 Pro' },
  { id: 'oneplus-buds', name: 'OnePlus Buds', category: 'audio', image: audioBeats, imgClass: 'hue-rotate-[-95deg] saturate-150', marketPrice: 5000, priceValue: 4000, topPrice: '₹4,000', popular: 'Buds Pro 2' },
  { id: 'nothing-ear', name: 'Nothing Ear', category: 'audio', image: audioAirpodsMax, imgClass: 'grayscale contrast-125 brightness-95', marketPrice: 4800, priceValue: 3800, topPrice: '₹3,800', popular: 'Nothing Ear (2)' },
]

export const ALL_CATALOG_ITEMS = [
  ...BRANDS.map((b) => ({ ...b, category: 'phones' })),
  ...EXTRA_PHONE_BRANDS,
  ...OTHER_DEVICES,
]

// Helper to format INR cleanly
export function formatINR(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}

// Certified Refurbished Buy listings derived dynamically from catalog items
// Realistic Indian refurbished buyer price (~10% above market resale, rounded to nearest ₹100)
export const BUY_CATALOG_ITEMS = ALL_CATALOG_ITEMS.map((item) => {
  const buyPriceValue = Math.round((item.marketPrice * 1.1) / 100) * 100
  return {
    ...item,
    mode: 'buy',
    buyPriceValue,
    buyPrice: formatINR(buyPriceValue),
    warranty: item.category === 'laptops' ? '12-Mo Warranty' : '6-Mo Warranty',
  }
})

// Dynamic Repair categories & sub-services with realistic Indian starting rates
export const REPAIR_CATEGORIES = [
  { id: 'all-repairs', labelEn: 'All Repairs', labelHi: 'सभी रिपेयर' },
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
