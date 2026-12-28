import { BRANDS } from './homeData'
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
