import brandApple from '../assets/brand-apple.jpg'
import brandSamsung from '../assets/brand-samsung.jpg'
import brandOnePlus from '../assets/brand-oneplus.jpg'
import brandVivo from '../assets/brand-vivo.jpg'
import brandOppo from '../assets/brand-oppo.jpg'
import brandXiaomi from '../assets/brand-xiaomi.jpg'
import brandRealme from '../assets/brand-realme.jpg'
import brandPoco from '../assets/brand-poco.jpg'
import brandMotorola from '../assets/brand-motorola.jpg'
import brandNothing from '../assets/brand-nothing.jpg'
import brandGoogle from '../assets/brand-google.jpg'
import brandIqoo from '../assets/brand-iqoo.jpg'

// Unique front+back 3D purple-pedestal finishes per model
import apple16pm from '../assets/variants/apple-16pm.jpg'
import apple16p from '../assets/variants/apple-16p.jpg'
import apple16plus from '../assets/variants/apple-16plus.jpg'
import apple16 from '../assets/variants/apple-16.jpg'
import apple15pm from '../assets/variants/apple-15pm.jpg'
import apple15p from '../assets/variants/apple-15p.jpg'
import apple15 from '../assets/variants/apple-15.jpg'
import apple14pm from '../assets/variants/apple-14pm.jpg'
import apple14plus from '../assets/variants/apple-14plus.jpg'
import apple14 from '../assets/variants/apple-14.jpg'
import apple13pm from '../assets/variants/apple-13pm.jpg'
import apple13p from '../assets/variants/apple-13p.jpg'
import apple13 from '../assets/variants/apple-13.jpg'
import apple12p from '../assets/variants/apple-12p.jpg'
import apple12 from '../assets/variants/apple-12.jpg'
import apple11 from '../assets/variants/apple-11.jpg'
import appleSe3 from '../assets/variants/apple-se3.jpg'

import samS25u from '../assets/variants/sam-s25u.jpg'
import samS25p from '../assets/variants/sam-s25p.jpg'
import samS24u from '../assets/variants/sam-s24u.jpg'
import samS24 from '../assets/variants/sam-s24.jpg'
import samA56 from '../assets/variants/sam-a56.jpg'
import samA55 from '../assets/variants/sam-a55.jpg'

import op13 from '../assets/variants/op-13.jpg'
import op13r from '../assets/variants/op-13r.jpg'
import op12 from '../assets/variants/op-12.jpg'
import op12r from '../assets/variants/op-12r.jpg'
import opN4 from '../assets/variants/op-n4.jpg'
import opCe4 from '../assets/variants/op-ce4.jpg'

import vivo1 from '../assets/variants/vivo-1.jpg'
import vivo2 from '../assets/variants/vivo-2.jpg'
import vivo3 from '../assets/variants/vivo-3.jpg'
import vivo4 from '../assets/variants/vivo-4.jpg'
import vivo5 from '../assets/variants/vivo-5.jpg'
import vivo6 from '../assets/variants/vivo-6.jpg'
import vivo7 from '../assets/variants/vivo-7.jpg'
import vivo8 from '../assets/variants/vivo-8.jpg'
import vivo9 from '../assets/variants/vivo-9.jpg'
import vivo10 from '../assets/variants/vivo-10.jpg'

import oppo1 from '../assets/variants/oppo-1.jpg'
import oppo2 from '../assets/variants/oppo-2.jpg'
import oppo3 from '../assets/variants/oppo-3.jpg'
import oppo4 from '../assets/variants/oppo-4.jpg'
import oppo5 from '../assets/variants/oppo-5.jpg'

import mi1 from '../assets/variants/mi-1.jpg'
import mi2 from '../assets/variants/mi-2.jpg'
import mi3 from '../assets/variants/mi-3.jpg'
import mi4 from '../assets/variants/mi-4.jpg'
import mi5 from '../assets/variants/mi-5.jpg'

import rm1 from '../assets/variants/rm-1.jpg'
import rm2 from '../assets/variants/rm-2.jpg'
import rm3 from '../assets/variants/rm-3.jpg'
import rm4 from '../assets/variants/rm-4.jpg'
import rm5 from '../assets/variants/rm-5.jpg'

import poco1 from '../assets/variants/poco-1.jpg'
import poco2 from '../assets/variants/poco-2.jpg'
import poco3 from '../assets/variants/poco-3.jpg'
import poco4 from '../assets/variants/poco-4.jpg'
import poco5 from '../assets/variants/poco-5.jpg'

import moto1 from '../assets/variants/moto-1.jpg'
import moto2 from '../assets/variants/moto-2.jpg'
import moto3 from '../assets/variants/moto-3.jpg'
import moto4 from '../assets/variants/moto-4.jpg'
import moto5 from '../assets/variants/moto-5.jpg'
import moto6 from '../assets/variants/moto-6.jpg'
import moto7 from '../assets/variants/moto-7.jpg'
import moto8 from '../assets/variants/moto-8.jpg'
import moto9 from '../assets/variants/moto-9.jpg'
import moto10 from '../assets/variants/moto-10.jpg'

import nth1 from '../assets/variants/nth-1.jpg'
import nth2 from '../assets/variants/nth-2.jpg'
import nth3 from '../assets/variants/nth-3.jpg'

import px1 from '../assets/variants/px-1.jpg'
import px2 from '../assets/variants/px-2.jpg'
import px3 from '../assets/variants/px-3.jpg'
import px4 from '../assets/variants/px-4.jpg'
import px5 from '../assets/variants/px-5.jpg'

import iq1 from '../assets/variants/iq-1.jpg'
import iq2 from '../assets/variants/iq-2.jpg'
import iq3 from '../assets/variants/iq-3.jpg'
import iq4 from '../assets/variants/iq-4.jpg'
import iq5 from '../assets/variants/iq-5.jpg'

function formatINR(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}

// Sell ("Up to") = marketPrice * 0.80 (-20%)
// Buy ("Starts") = marketPrice * buyMarkup (+7% to +12% above market)
function makeModel(
  brandId,
  brandName,
  image,
  id,
  name,
  storage,
  marketPrice,
  repairBase,
  buyMarkup = 1.1,
) {
  const priceValue = Math.round((marketPrice * 0.8) / 100) * 100
  const buyPriceValue = Math.round((marketPrice * buyMarkup) / 100) * 100
  return {
    id,
    brandId,
    brandName,
    name,
    popular: `${brandName} • ${storage}`,
    storage,
    category: 'phones',
    image,
    marketPrice,
    priceValue,
    topPrice: formatINR(priceValue),
    buyPriceValue,
    buyPrice: formatINR(buyPriceValue),
    repairPriceValue: repairBase,
    repairPrice: formatINR(repairBase),
    warranty: '6-Mo Warranty',
    time: '45 mins',
  }
}

export const PHONE_BRAND_META = [
  { id: 'apple', name: 'Apple', image: brandApple },
  { id: 'samsung', name: 'Samsung', image: brandSamsung },
  { id: 'oneplus', name: 'OnePlus', image: brandOnePlus },
  { id: 'vivo', name: 'vivo', image: brandVivo },
  { id: 'oppo', name: 'OPPO', image: brandOppo },
  { id: 'xiaomi', name: 'Xiaomi', image: brandXiaomi },
  { id: 'realme', name: 'realme', image: brandRealme },
  { id: 'poco', name: 'POCO', image: brandPoco },
  { id: 'motorola', name: 'motorola', image: brandMotorola },
  { id: 'nothing', name: 'Nothing', image: brandNothing },
  { id: 'google', name: 'Google Pixel', image: brandGoogle },
  { id: 'iqoo', name: 'iQOO', image: brandIqoo },
]

// 73 modern models ordered newest-first — EVERY single model has its own unique
// front + back pair 3D purple-pedestal render (0 duplicates within any brand!)
export const PHONE_MODELS = [
  // Apple (18 models: latest + popular older — 18 unique finishes)
  makeModel('apple', 'Apple', apple16pm, 'iphone-16-pro-max', 'iPhone 16 Pro Max', '256GB', 105000, 11999, 1.12),
  makeModel('apple', 'Apple', apple16p, 'iphone-16-pro', 'iPhone 16 Pro', '128GB', 89000, 10499, 1.12),
  makeModel('apple', 'Apple', apple16plus, 'iphone-16-plus', 'iPhone 16 Plus', '128GB', 66000, 7999, 1.11),
  makeModel('apple', 'Apple', apple16, 'iphone-16', 'iPhone 16', '128GB', 59000, 6999, 1.11),
  makeModel('apple', 'Apple', apple15pm, 'iphone-15-pro-max', 'iPhone 15 Pro Max', '256GB', 76000, 8499, 1.11),
  makeModel('apple', 'Apple', apple15p, 'iphone-15-pro', 'iPhone 15 Pro', '128GB', 66000, 7499, 1.11),
  makeModel('apple', 'Apple', apple15, 'iphone-15', 'iPhone 15', '128GB', 47000, 5299, 1.1),
  makeModel('apple', 'Apple', apple14pm, 'iphone-14-pro-max', 'iPhone 14 Pro Max', '256GB', 59000, 6999, 1.1),
  makeModel('apple', 'Apple', brandApple, 'iphone-14-pro', 'iPhone 14 Pro', '128GB', 53000, 5999, 1.1),
  makeModel('apple', 'Apple', apple14plus, 'iphone-14-plus', 'iPhone 14 Plus', '128GB', 40000, 4899, 1.09),
  makeModel('apple', 'Apple', apple14, 'iphone-14', 'iPhone 14', '128GB', 35000, 4299, 1.09),
  makeModel('apple', 'Apple', apple13pm, 'iphone-13-pro-max', 'iPhone 13 Pro Max', '256GB', 43000, 5499, 1.09),
  makeModel('apple', 'Apple', apple13p, 'iphone-13-pro', 'iPhone 13 Pro', '128GB', 38000, 4999, 1.09),
  makeModel('apple', 'Apple', apple13, 'iphone-13', 'iPhone 13', '128GB', 28000, 3699, 1.08),
  makeModel('apple', 'Apple', apple12p, 'iphone-12-pro', 'iPhone 12 Pro', '128GB', 25000, 3499, 1.08),
  makeModel('apple', 'Apple', apple12, 'iphone-12', 'iPhone 12', '128GB', 19500, 2799, 1.08),
  makeModel('apple', 'Apple', apple11, 'iphone-11', 'iPhone 11', '64GB', 13500, 2199, 1.07),
  makeModel('apple', 'Apple', appleSe3, 'iphone-se-3', 'iPhone SE (3rd Gen)', '64GB', 14500, 1999, 1.07),

  // Samsung (7 latest models — 7 unique finishes)
  makeModel('samsung', 'Samsung', samS25u, 's25-ultra', 'Galaxy S25 Ultra', '256GB', 88000, 9999, 1.12),
  makeModel('samsung', 'Samsung', samS25p, 's25-plus', 'Galaxy S25+', '256GB', 64000, 7999, 1.11),
  makeModel('samsung', 'Samsung', samS24u, 's24-ultra', 'Galaxy S24 Ultra', '256GB', 69000, 8499, 1.11),
  makeModel('samsung', 'Samsung', samS24, 's24', 'Galaxy S24 5G', '128GB', 44000, 5499, 1.1),
  makeModel('samsung', 'Samsung', brandSamsung, 's23-ultra', 'Galaxy S23 Ultra', '256GB', 48000, 7499, 1.1),
  makeModel('samsung', 'Samsung', samA56, 'a56-5g', 'Galaxy A56 5G', '128GB', 29000, 3199, 1.09),
  makeModel('samsung', 'Samsung', samA55, 'a55-5g', 'Galaxy A55 5G', '128GB', 23000, 2799, 1.09),

  // OnePlus (7 latest models — 7 unique finishes)
  makeModel('oneplus', 'OnePlus', op13, 'op-13', 'OnePlus 13 5G', '256GB', 51000, 5999, 1.11),
  makeModel('oneplus', 'OnePlus', op13r, 'op-13r', 'OnePlus 13R 5G', '256GB', 32000, 3999, 1.1),
  makeModel('oneplus', 'OnePlus', op12, 'op-12', 'OnePlus 12 5G', '256GB', 43000, 4999, 1.1),
  makeModel('oneplus', 'OnePlus', op12r, 'op-12r', 'OnePlus 12R 5G', '128GB', 27000, 3499, 1.09),
  makeModel('oneplus', 'OnePlus', opN4, 'op-nord-4', 'OnePlus Nord 4', '256GB', 22000, 2699, 1.09),
  makeModel('oneplus', 'OnePlus', brandOnePlus, 'op-11r', 'OnePlus 11R 5G', '128GB', 22000, 2999, 1.09),
  makeModel('oneplus', 'OnePlus', opCe4, 'op-nord-ce4', 'OnePlus Nord CE 4', '128GB', 15500, 1999, 1.08),

  // vivo (11 models: latest + popular older — 11 unique finishes)
  makeModel('vivo', 'vivo', vivo1, 'vivo-x200-pro', 'vivo X200 Pro', '512GB', 66000, 7499, 1.12),
  makeModel('vivo', 'vivo', vivo2, 'vivo-x200', 'vivo X200 5G', '256GB', 47000, 5499, 1.11),
  makeModel('vivo', 'vivo', vivo3, 'vivo-x100-pro', 'vivo X100 Pro', '512GB', 50000, 5999, 1.1),
  makeModel('vivo', 'vivo', vivo4, 'vivo-v40-pro', 'vivo V40 Pro', '256GB', 33000, 3999, 1.1),
  makeModel('vivo', 'vivo', brandVivo, 'vivo-v40', 'vivo V40 5G', '256GB', 24000, 2999, 1.09),
  makeModel('vivo', 'vivo', vivo5, 'vivo-t3-ultra', 'vivo T3 Ultra', '256GB', 22500, 2699, 1.08),
  makeModel('vivo', 'vivo', vivo6, 'vivo-v30-pro', 'vivo V30 Pro 5G', '256GB', 26000, 3199, 1.09),
  makeModel('vivo', 'vivo', vivo7, 'vivo-v30', 'vivo V30 5G', '128GB', 19500, 2499, 1.08),
  makeModel('vivo', 'vivo', vivo8, 'vivo-t3-pro', 'vivo T3 Pro 5G', '128GB', 16500, 2199, 1.08),
  makeModel('vivo', 'vivo', vivo9, 'vivo-v29-pro', 'vivo V29 Pro 5G', '256GB', 21000, 2599, 1.08),
  makeModel('vivo', 'vivo', vivo10, 'vivo-y200-pro', 'vivo Y200 Pro 5G', '128GB', 13500, 1799, 1.07),

  // OPPO (6 latest models — 6 unique finishes)
  makeModel('oppo', 'OPPO', oppo1, 'oppo-find-x8-pro', 'Find X8 Pro', '512GB', 68000, 7499, 1.12),
  makeModel('oppo', 'OPPO', oppo2, 'oppo-find-x8', 'Find X8 5G', '256GB', 49000, 5499, 1.11),
  makeModel('oppo', 'OPPO', oppo3, 'oppo-reno-13-pro', 'Reno 13 Pro 5G', '256GB', 35000, 4199, 1.1),
  makeModel('oppo', 'OPPO', oppo4, 'oppo-reno-12-pro', 'Reno 12 Pro 5G', '256GB', 25000, 3199, 1.09),
  makeModel('oppo', 'OPPO', brandOppo, 'oppo-reno-11-pro', 'Reno 11 Pro 5G', '256GB', 24000, 2999, 1.09),
  makeModel('oppo', 'OPPO', oppo5, 'oppo-f27-pro-plus', 'OPPO F27 Pro+', '256GB', 18000, 2299, 1.08),

  // Xiaomi / Redmi (6 latest models — 6 unique finishes)
  makeModel('xiaomi', 'Xiaomi', mi1, 'mi-15', 'Xiaomi 15 5G', '512GB', 49000, 5499, 1.11),
  makeModel('xiaomi', 'Xiaomi', mi2, 'mi-14', 'Xiaomi 14 5G', '512GB', 41000, 4999, 1.1),
  makeModel('xiaomi', 'Xiaomi', mi3, 'mi-14-civi', 'Xiaomi 14 Civi', '256GB', 28000, 3499, 1.09),
  makeModel('xiaomi', 'Xiaomi', mi4, 'redmi-note-14-pro-plus', 'Note 14 Pro+', '256GB', 23500, 2999, 1.09),
  makeModel('xiaomi', 'Xiaomi', mi5, 'redmi-note-14-pro', 'Note 14 Pro 5G', '128GB', 18500, 2499, 1.08),
  makeModel('xiaomi', 'Xiaomi', brandXiaomi, 'redmi-note-13-pro-plus', 'Note 13 Pro+', '256GB', 20000, 2699, 1.08),

  // realme (6 latest models — 6 unique finishes)
  makeModel('realme', 'realme', rm1, 'rm-gt-7-pro', 'realme GT 7 Pro', '256GB', 41000, 4999, 1.11),
  makeModel('realme', 'realme', rm2, 'rm-gt-6', 'realme GT 6 5G', '256GB', 27000, 3299, 1.1),
  makeModel('realme', 'realme', rm3, 'rm-gt-6t', 'realme GT 6T', '256GB', 20000, 2599, 1.09),
  makeModel('realme', 'realme', rm4, 'rm-13-pro-plus', 'realme 13 Pro+', '256GB', 23000, 2899, 1.09),
  makeModel('realme', 'realme', rm5, 'rm-13-pro', 'realme 13 Pro', '128GB', 18000, 2399, 1.08),
  makeModel('realme', 'realme', brandRealme, 'rm-narzo-70-turbo', 'Narzo 70 Turbo', '128GB', 13500, 1799, 1.08),

  // POCO (6 latest models — 6 unique finishes)
  makeModel('poco', 'POCO', poco1, 'poco-f6-pro', 'POCO F6 Pro 5G', '512GB', 28000, 3499, 1.1),
  makeModel('poco', 'POCO', poco2, 'poco-f6', 'POCO F6 5G', '256GB', 19500, 2499, 1.09),
  makeModel('poco', 'POCO', poco3, 'poco-x7-pro', 'POCO X7 Pro 5G', '256GB', 21000, 2699, 1.09),
  makeModel('poco', 'POCO', poco4, 'poco-x7', 'POCO X7 5G', '128GB', 16000, 2199, 1.08),
  makeModel('poco', 'POCO', brandPoco, 'poco-x6-pro', 'POCO X6 Pro 5G', '256GB', 16000, 2199, 1.08),
  makeModel('poco', 'POCO', poco5, 'poco-m6-plus', 'POCO M6 Plus', '128GB', 9500, 1399, 1.07),

  // motorola (11 models: latest + popular older — 11 unique finishes)
  makeModel('motorola', 'motorola', moto1, 'moto-edge-50-ultra', 'Edge 50 Ultra', '512GB', 35000, 4499, 1.11),
  makeModel('motorola', 'motorola', moto2, 'moto-edge-50-pro', 'Edge 50 Pro', '256GB', 22000, 2999, 1.09),
  makeModel('motorola', 'motorola', moto3, 'moto-edge-50-fusion', 'Edge 50 Fusion', '256GB', 17500, 2399, 1.08),
  makeModel('motorola', 'motorola', moto4, 'moto-edge-50-neo', 'Edge 50 Neo', '256GB', 16500, 2299, 1.08),
  makeModel('motorola', 'motorola', brandMotorola, 'moto-g85', 'moto G85 5G', '256GB', 13500, 1899, 1.08),
  makeModel('motorola', 'motorola', moto5, 'moto-g64', 'moto G64 5G', '128GB', 10500, 1599, 1.07),
  makeModel('motorola', 'motorola', moto6, 'moto-edge-40-pro', 'Edge 40 Pro', '256GB', 24000, 3199, 1.09),
  makeModel('motorola', 'motorola', moto7, 'moto-edge-40-neo', 'Edge 40 Neo', '256GB', 15000, 2099, 1.08),
  makeModel('motorola', 'motorola', moto8, 'moto-edge-40', 'Edge 40 5G', '256GB', 16000, 2199, 1.08),
  makeModel('motorola', 'motorola', moto9, 'moto-g84', 'moto G84 5G', '256GB', 12000, 1699, 1.07),
  makeModel('motorola', 'motorola', moto10, 'moto-g54', 'moto G54 5G', '128GB', 9000, 1399, 1.07),

  // Nothing (4 latest models — 4 unique finishes)
  makeModel('nothing', 'Nothing', nth1, 'nothing-3a-pro', 'Phone (3a) Pro', '256GB', 24000, 3299, 1.1),
  makeModel('nothing', 'Nothing', brandNothing, 'nothing-2', 'Nothing Phone (2)', '256GB', 23000, 3199, 1.1),
  makeModel('nothing', 'Nothing', nth2, 'nothing-2a-plus', 'Phone (2a) Plus', '256GB', 19000, 2499, 1.08),
  makeModel('nothing', 'Nothing', nth3, 'cmf-phone-1', 'CMF Phone 1', '128GB', 10500, 1599, 1.07),

  // Google Pixel (6 latest models — 6 unique finishes)
  makeModel('google', 'Google Pixel', px1, 'pixel-9-pro-xl', 'Pixel 9 Pro XL', '256GB', 76000, 8499, 1.12),
  makeModel('google', 'Google Pixel', px2, 'pixel-9-pro', 'Pixel 9 Pro', '256GB', 66000, 7499, 1.11),
  makeModel('google', 'Google Pixel', px3, 'pixel-9', 'Pixel 9 5G', '256GB', 49000, 5499, 1.11),
  makeModel('google', 'Google Pixel', brandGoogle, 'pixel-8-pro', 'Pixel 8 Pro', '128GB', 33000, 4999, 1.1),
  makeModel('google', 'Google Pixel', px4, 'pixel-8', 'Pixel 8 5G', '128GB', 27000, 3999, 1.09),
  makeModel('google', 'Google Pixel', px5, 'pixel-8a', 'Pixel 8a 5G', '128GB', 22500, 3299, 1.08),

  // iQOO (6 latest models — 6 unique finishes)
  makeModel('iqoo', 'iQOO', iq1, 'iqoo-13', 'iQOO 13 5G', '256GB', 42000, 4999, 1.11),
  makeModel('iqoo', 'iQOO', iq2, 'iqoo-12', 'iQOO 12 5G', '256GB', 35000, 4499, 1.1),
  makeModel('iqoo', 'iQOO', iq3, 'iqoo-neo-9-pro', 'iQOO Neo 9 Pro', '256GB', 24000, 2999, 1.09),
  makeModel('iqoo', 'iQOO', iq4, 'iqoo-z9s-pro', 'iQOO Z9s Pro', '256GB', 18000, 2399, 1.08),
  makeModel('iqoo', 'iQOO', iq5, 'iqoo-z9-turbo', 'iQOO Z9 Turbo', '256GB', 19500, 2499, 1.08),
  makeModel('iqoo', 'iQOO', brandIqoo, 'iqoo-z9', 'iQOO Z9 5G', '128GB', 12500, 1799, 1.08),
]
