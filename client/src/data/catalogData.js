import { BRANDS } from './homeData'
import brandGoogle from '../assets/brand-google.jpg'
import brandIqoo from '../assets/brand-iqoo.jpg'
import brandInfinix from '../assets/brand-infinix.jpg'
import brandTecno from '../assets/brand-tecno.jpg'
import brandHonor from '../assets/brand-honor.jpg'
import brandAsus from '../assets/brand-asus.jpg'
import brandSony from '../assets/brand-sony.jpg'
import brandNokia from '../assets/brand-nokia.jpg'

export const CATALOG_CATEGORIES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी', icon: '✨' },
  { id: 'phones', labelEn: 'Smartphones', labelHi: 'स्मार्टफ़ोन', icon: '📱' },
  { id: 'tablets', labelEn: 'Tablets', labelHi: 'टैबलेट', icon: '📟' },
  { id: 'laptops', labelEn: 'Laptops', labelHi: 'लैपटॉप', icon: '💻' },
  { id: 'watches', labelEn: 'Watches', labelHi: 'वॉच', icon: '⌚' },
  { id: 'audio', labelEn: 'Earbuds', labelHi: 'ईयरबड्स', icon: '🎧' },
  { id: 'gaming', labelEn: 'Gaming', labelHi: 'गेमिंग', icon: '🎮' },
]

export const EXTRA_PHONE_BRANDS = [
  {
    id: 'google',
    name: 'Google Pixel',
    category: 'phones',
    image: brandGoogle,
    topPrice: '₹42,000',
    popular: 'Pixel 8 Pro',
  },
  {
    id: 'iqoo',
    name: 'iQOO',
    category: 'phones',
    image: brandIqoo,
    topPrice: '₹31,000',
    popular: 'iQOO Neo 9 Pro',
  },
  {
    id: 'infinix',
    name: 'Infinix',
    category: 'phones',
    image: brandInfinix,
    topPrice: '₹15,500',
    popular: 'Zero 30 5G',
  },
  {
    id: 'tecno',
    name: 'TECNO',
    category: 'phones',
    image: brandTecno,
    topPrice: '₹17,000',
    popular: 'Camon 20 Pro',
  },
  {
    id: 'honor',
    name: 'HONOR',
    category: 'phones',
    image: brandHonor,
    topPrice: '₹24,000',
    popular: 'HONOR 90 5G',
  },
  {
    id: 'asus',
    name: 'ASUS ROG',
    category: 'phones',
    image: brandAsus,
    topPrice: '₹48,000',
    popular: 'ROG Phone 7',
  },
  {
    id: 'sony',
    name: 'Sony Xperia',
    category: 'phones',
    image: brandSony,
    topPrice: '₹36,000',
    popular: 'Xperia 1 V',
  },
  {
    id: 'nokia',
    name: 'Nokia',
    category: 'phones',
    image: brandNokia,
    topPrice: '₹13,500',
    popular: 'Nokia X30 5G',
  },
]

export const OTHER_DEVICES = [
  // Tablets
  { id: 'ipad', name: 'Apple iPad', category: 'tablets', icon: '📱', color: 'from-violet-500 to-purple-700', topPrice: '₹58,000', popular: 'iPad Pro M2' },
  { id: 'galaxy-tab', name: 'Galaxy Tab', category: 'tablets', icon: '📟', color: 'from-blue-500 to-indigo-700', topPrice: '₹46,000', popular: 'Tab S9 Ultra' },
  { id: 'xiaomi-pad', name: 'Xiaomi Pad', category: 'tablets', icon: '📟', color: 'from-orange-500 to-amber-600', topPrice: '₹19,500', popular: 'Xiaomi Pad 6' },
  { id: 'oneplus-pad', name: 'OnePlus Pad', category: 'tablets', icon: '📟', color: 'from-rose-500 to-red-600', topPrice: '₹24,000', popular: 'OnePlus Pad Go' },
  { id: 'lenovo-tab', name: 'Lenovo Tab', category: 'tablets', icon: '📟', color: 'from-teal-500 to-cyan-700', topPrice: '₹17,500', popular: 'Tab P11 Pro' },
  { id: 'realme-pad', name: 'realme Pad', category: 'tablets', icon: '📟', color: 'from-yellow-400 to-amber-500', topPrice: '₹14,000', popular: 'realme Pad 2' },

  // Laptops
  { id: 'macbook', name: 'MacBook', category: 'laptops', icon: '💻', color: 'from-slate-700 to-purple-800', topPrice: '₹1,15,000', popular: 'MacBook Air M2' },
  { id: 'dell', name: 'Dell Laptop', category: 'laptops', icon: '💻', color: 'from-sky-500 to-blue-700', topPrice: '₹62,000', popular: 'Dell XPS 13' },
  { id: 'hp', name: 'HP Laptop', category: 'laptops', icon: '💻', color: 'from-cyan-500 to-indigo-600', topPrice: '₹54,000', popular: 'HP Pavilion 15' },
  { id: 'lenovo', name: 'Lenovo', category: 'laptops', icon: '💻', color: 'from-red-500 to-rose-700', topPrice: '₹58,000', popular: 'ThinkPad X1' },
  { id: 'asus-lap', name: 'ASUS Laptop', category: 'laptops', icon: '💻', color: 'from-indigo-500 to-violet-700', topPrice: '₹68,000', popular: 'ROG Zephyrus' },
  { id: 'acer', name: 'Acer', category: 'laptops', icon: '💻', color: 'from-emerald-500 to-green-700', topPrice: '₹42,000', popular: 'Swift Go 14' },

  // Smartwatches
  { id: 'apple-watch', name: 'Apple Watch', category: 'watches', icon: '⌚', color: 'from-purple-600 to-fuchsia-700', topPrice: '₹38,000', popular: 'Watch Ultra 2' },
  { id: 'galaxy-watch', name: 'Galaxy Watch', category: 'watches', icon: '⌚', color: 'from-blue-600 to-sky-500', topPrice: '₹18,500', popular: 'Watch 6 Classic' },
  { id: 'oneplus-watch', name: 'OnePlus Watch', category: 'watches', icon: '⌚', color: 'from-red-500 to-pink-600', topPrice: '₹14,000', popular: 'OnePlus Watch 2' },
  { id: 'amazfit', name: 'Amazfit', category: 'watches', icon: '⌚', color: 'from-teal-500 to-emerald-600', topPrice: '₹9,500', popular: 'GTR 4' },
  { id: 'noise', name: 'Noise', category: 'watches', icon: '⌚', color: 'from-slate-600 to-slate-800', topPrice: '₹2,800', popular: 'ColorFit Pro 5' },
  { id: 'boat-watch', name: 'boAt Watch', category: 'watches', icon: '⌚', color: 'from-amber-500 to-orange-600', topPrice: '₹2,500', popular: 'Wave Ultima' },

  // Earbuds & Audio
  { id: 'airpods', name: 'AirPods', category: 'audio', icon: '🎧', color: 'from-indigo-500 to-purple-600', topPrice: '₹16,500', popular: 'AirPods Pro (2nd)' },
  { id: 'galaxy-buds', name: 'Galaxy Buds', category: 'audio', icon: '🎧', color: 'from-sky-500 to-blue-700', topPrice: '₹9,500', popular: 'Buds 2 Pro' },
  { id: 'sony-audio', name: 'Sony Audio', category: 'audio', icon: '🎧', color: 'from-slate-800 to-indigo-900', topPrice: '₹18,000', popular: 'WF-1000XM5' },
  { id: 'oneplus-buds', name: 'OnePlus Buds', category: 'audio', icon: '🎧', color: 'from-rose-500 to-purple-700', topPrice: '₹6,800', popular: 'Buds Pro 2' },
  { id: 'nothing-ear', name: 'Nothing Ear', category: 'audio', icon: '🎧', color: 'from-zinc-700 to-slate-900', topPrice: '₹7,200', popular: 'Nothing Ear (2)' },
  { id: 'jbl', name: 'JBL Audio', category: 'audio', icon: '🎧', color: 'from-orange-500 to-red-600', topPrice: '₹8,500', popular: 'JBL Tour Pro 2' },

  // Gaming Consoles
  { id: 'ps5', name: 'PlayStation', category: 'gaming', icon: '🎮', color: 'from-blue-600 to-indigo-900', topPrice: '₹39,000', popular: 'PS5 Slim 1TB' },
  { id: 'xbox', name: 'Xbox', category: 'gaming', icon: '🎮', color: 'from-emerald-600 to-green-800', topPrice: '₹33,000', popular: 'Xbox Series X' },
  { id: 'switch', name: 'Nintendo', category: 'gaming', icon: '🎮', color: 'from-red-500 to-rose-700', topPrice: '₹21,000', popular: 'Switch OLED' },
  { id: 'steam-deck', name: 'Steam Deck', category: 'gaming', icon: '🎮', color: 'from-slate-700 to-purple-900', topPrice: '₹34,000', popular: 'Steam Deck OLED' },
]

export const ALL_CATALOG_ITEMS = [
  ...BRANDS.map((b) => ({ ...b, category: 'phones' })),
  ...EXTRA_PHONE_BRANDS,
  ...OTHER_DEVICES,
]
