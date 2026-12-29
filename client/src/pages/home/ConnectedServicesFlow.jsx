import { useEffect, useRef, useState } from 'react'
import sellPhoneImg from '../../assets/icon-sell-phone.png'
import buyPhoneImg from '../../assets/icon-buy-phone.png'
import repairImg from '../../assets/icon-repair.png'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'

const FLOW_SERVICES = [
  {
    id: 'sell',
    titleEn: 'SELL PHONE',
    titleHi: 'फ़ोन बेचें',
    pillEn: 'Sell Phone',
    pillHi: 'फ़ोन बेचें',
    descEn: 'Get instant cash at your doorstep in 60 seconds',
    descHi: '60 सेकंड में घर पर तुरंत कैश पाएं',
    img: sellPhoneImg,
    ringGradient: 'linear-gradient(135deg, #2DD4BF 0%, #0D9488 55%, #0F766E 100%)',
    strokeColor: '#0D9488',
    titleColor: 'text-[#0F766E]',
    pillCls: 'bg-[#E6F7F6] text-[#0F766E] border-[#99E2DC] shadow-[0_8px_20px_rgba(13,148,136,0.28)]',
    idleGlow: '0 10px 26px rgba(13,148,136,0.20)',
    hoverGlow: '0 0 0 6px rgba(45,212,191,0.16), 0 14px 40px rgba(13,148,136,0.42)',
    barToNext: 'linear-gradient(90deg, #0D9488 0%, #2563EB 100%)',
  },
  {
    id: 'buy',
    titleEn: 'BUY PHONE',
    titleHi: 'फ़ोन खरीदें',
    pillEn: 'Buy Phone',
    pillHi: 'फ़ोन खरीदें',
    descEn: 'Certified refurbished & new phones with warranty',
    descHi: 'वारंटी के साथ सर्टिफाइड और नए फ़ोन',
    img: buyPhoneImg,
    ringGradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 55%, #1D4ED8 100%)',
    strokeColor: '#2563EB',
    titleColor: 'text-[#1D4ED8]',
    pillCls: 'bg-[#EBF2FF] text-[#1D4ED8] border-[#B4CEFE] shadow-[0_8px_20px_rgba(37,99,235,0.28)]',
    idleGlow: '0 10px 26px rgba(37,99,235,0.20)',
    hoverGlow: '0 0 0 6px rgba(96,165,250,0.18), 0 14px 40px rgba(37,99,235,0.42)',
    barToNext: 'linear-gradient(90deg, #2563EB 0%, #4F46E5 100%)',
  },
  {
    id: 'repair',
    titleEn: 'REPAIR',
    titleHi: 'रिपेयर',
    pillEn: 'Repair',
    pillHi: 'रिपेयर',
    descEn: 'Doorstep screen & battery repair in 30 mins',
    descHi: '30 मिनट में घर पर स्क्रीन व बैटरी रिपेयर',
    img: repairImg,
    ringGradient: 'linear-gradient(135deg, #818CF8 0%, #4F46E5 55%, #4338CA 100%)',
    strokeColor: '#4F46E5',
    titleColor: 'text-[#4338CA]',
    pillCls: 'bg-[#EEF0FF] text-[#4338CA] border-[#C2C8FE] shadow-[0_8px_20px_rgba(79,70,229,0.32)]',
    idleGlow: '0 0 0 5px rgba(129,140,248,0.14), 0 12px 32px rgba(79,70,229,0.28)',
    hoverGlow: '0 0 0 7px rgba(129,140,248,0.22), 0 16px 44px rgba(79,70,229,0.48)',
    barToNext: 'linear-gradient(90deg, #4F46E5 0%, #9333EA 100%)',
  },
  {
    id: 'warranty',
    titleEn: 'WARRANTY',
    titleHi: 'वारंटी',
    pillEn: 'Warranty',
    pillHi: 'वारंटी',
    descEn: 'Easy IMEI warranty claim & instant support',
    descHi: 'आसान IMEI वारंटी क्लेम और तुरंत सपोर्ट',
    img: quoteShieldImg,
    ringGradient: 'linear-gradient(135deg, #C084FC 0%, #9333EA 55%, #7E22CE 100%)',
    strokeColor: '#9333EA',
    titleColor: 'text-[#7E22CE]',
    pillCls: 'bg-[#F5EBFF] text-[#7E22CE] border-[#DFC0FD] shadow-[0_8px_20px_rgba(147,51,234,0.28)]',
    idleGlow: '0 10px 26px rgba(147,51,234,0.20)',
    hoverGlow: '0 0 0 6px rgba(192,132,252,0.18), 0 14px 40px rgba(147,51,234,0.42)',
    barToNext: null,
  },
]

export function ConnectedServicesFlow({ lang = 'en', location = 'Delhi NCR', onSelectService }) {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const [hoveredId, setHoveredId] = useState(null)
  const hi = lang === 'hi'

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTimeout(() => setRevealed(true), 80)
          io.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="core-services-flow-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#F9FAFC] via-white to-[#F7F9FC] px-4 py-12 lg:px-8 lg:py-16 xl:px-14"
    >
      {/* Subtle Ambient Corner Glows matching reference image */}
      <div className="pointer-events-none absolute top-0 left-0 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl" />
      <div className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-purple-100/45 blur-3xl" />

      <div className="relative z-10 w-full">
        {/* Big Bold Primary Heading at Top of Connected Services Diagram */}
        <div className="mx-auto mb-10 flex max-w-3xl flex-col items-center text-center lg:mb-14">
          <h2
            id="core-services-flow-heading"
            className="bg-gradient-to-r from-[#0F766E] via-[#1D4ED8] to-[#7E22CE] bg-clip-text text-[32px] leading-tight font-black tracking-tight text-transparent lg:text-[42px]"
          >
            {hi ? 'हमारी 4 प्रमुख सेवाएं' : 'Our Core Services'}
          </h2>
          <p className="mt-1.5 text-[14.5px] font-semibold text-slate-500 lg:text-[16px]">
            {hi
              ? 'अपनी ज़रूरत की सर्विस चुनें और तुरंत शुरू करें'
              : 'Click any service below to get started in seconds'}
          </p>
        </div>

        {/* Full-Width 4 Connected Circular Nodes */}
        <div className="relative grid w-full grid-cols-4 items-start gap-2 lg:gap-4">
          {FLOW_SERVICES.map((svc, idx) => {
            const nodeDelay = idx * 480
            const barDelay = nodeDelay + 260
            const isHovered = hoveredId === svc.id

            return (
              <div
                key={svc.id}
                onMouseEnter={() => setHoveredId(svc.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectService?.(svc.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectService?.(svc.id)}
                className="group relative flex cursor-pointer flex-col items-center select-none focus:outline-none"
              >
                {/* Top Text Block Positioned Above-Right of Circle (beside the comet dots) */}
                <div
                  className="mb-3 min-h-[78px] w-full pl-[42%] pr-2 text-left transition-all duration-550 ease-[cubic-bezier(0.22,1,0.36,1)] lg:mb-4 lg:min-h-[82px] lg:pl-[46%]"
                  style={{
                    opacity: revealed ? 1 : 0,
                    transform: revealed ? 'translateY(0px)' : 'translateY(14px)',
                    transitionDelay: revealed ? `${nodeDelay + 160}ms` : '0ms',
                  }}
                >
                  <h3 className={`text-[14px] leading-tight font-black tracking-wide uppercase lg:text-[16px] xl:text-[17px] ${svc.titleColor}`}>
                    {hi ? svc.titleHi : svc.titleEn}
                  </h3>
                  <p className="mt-1 max-w-[190px] text-[11.5px] leading-[1.35] font-semibold text-slate-600 lg:text-[12.5px] xl:text-[13px]">
                    {hi ? svc.descHi : svc.descEn}
                  </p>
                </div>

                {/* Middle Stage: Horizontal Connector Bar + Diagonal Tails + Glowing Ring */}
                <div className="relative flex w-full items-center justify-center">
                  {/* Sleek Thin Horizontal Gradient Line connecting each circle smoothly */}
                  {svc.barToNext && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[4px] w-[calc(100%+12px)] origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-[5px] lg:w-[calc(100%+20px)]"
                      style={{
                        background: svc.barToNext,
                        boxShadow: '0 2px 8px rgba(79,70,229,0.20)',
                        transform: revealed ? 'translateY(-50%) scaleX(1)' : 'translateY(-50%) scaleX(0)',
                        transitionDelay: revealed ? `${barDelay}ms` : '0ms',
                      }}
                    />
                  )}

                  {/* Circle + Tangent Diagonal Comet Tails */}
                  <div
                    className="relative z-10 flex h-[132px] w-[132px] shrink-0 items-center justify-center transition-all duration-550 ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-[158px] lg:w-[158px] xl:h-[178px] xl:w-[178px]"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transform: revealed
                        ? isHovered
                          ? 'scale(1.06) translateY(-4px)'
                          : 'scale(1)'
                        : 'scale(0.65)',
                      transitionDelay: revealed && !isHovered ? `${nodeDelay}ms` : '0ms',
                    }}
                  >
                    {/* Top-Right Tangent Line + 2 Dots */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 100"
                      className="pointer-events-none absolute -top-12 -right-4 z-0 h-24 w-24 overflow-visible transition-opacity duration-500 lg:-top-14 lg:-right-6 lg:h-28 lg:w-28"
                      style={{
                        opacity: revealed ? 1 : 0,
                        transitionDelay: revealed ? `${nodeDelay + 140}ms` : '0ms',
                      }}
                    >
                      <line
                        x1="8"
                        y1="88"
                        x2="66"
                        y2="24"
                        stroke={svc.strokeColor}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="77" cy="12" r="3" fill={svc.strokeColor} />
                      <circle cx="88" cy="1" r="2" fill={svc.strokeColor} fillOpacity="0.6" />
                    </svg>

                    {/* Bottom-Left Tangent Line + 2 Dots */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 100"
                      className="pointer-events-none absolute -bottom-11 -left-4 z-0 h-24 w-24 overflow-visible transition-opacity duration-500 lg:-bottom-13 lg:-left-6 lg:h-28 lg:w-28"
                      style={{
                        opacity: revealed ? 1 : 0,
                        transitionDelay: revealed ? `${nodeDelay + 140}ms` : '0ms',
                      }}
                    >
                      <line
                        x1="88"
                        y1="10"
                        x2="30"
                        y2="74"
                        stroke={svc.strokeColor}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="19" cy="86" r="3" fill={svc.strokeColor} />
                      <circle cx="9" cy="97" r="2" fill={svc.strokeColor} fillOpacity="0.6" />
                    </svg>

                    {/* Outer Gradient Ring with Smooth Colored Glow Shadow */}
                    <div
                      className="relative z-10 flex h-full w-full items-center justify-center rounded-full p-[9px] transition-shadow duration-300 lg:p-[11px]"
                      style={{
                        background: svc.ringGradient,
                        boxShadow: isHovered ? svc.hoverGlow : svc.idleGlow,
                      }}
                    >
                      {/* Raised / Popped-Out White Disc (3D outward shadow, NOT sunken!) */}
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-white via-[#FFFFFF] to-[#F3F6FA] p-5 ring-1 ring-white shadow-[0_12px_26px_rgba(15,23,42,0.22),0_4px_10px_rgba(15,23,42,0.12),inset_0_2px_2px_rgba(255,255,255,1)] transition-transform duration-300 group-hover:scale-[1.04] lg:p-6">
                        <img
                          src={svc.img}
                          alt={hi ? svc.pillHi : svc.pillEn}
                          className="h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(15,23,42,0.18)] transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Glowing Soft-Pastel Pill Button */}
                <div
                  className="mt-14 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:mt-16"
                  style={{
                    opacity: revealed ? 1 : 0,
                    transform: revealed
                      ? isHovered
                        ? 'translateY(-3px)'
                        : 'translateY(0px)'
                      : 'translateY(12px)',
                    transitionDelay: revealed && !isHovered ? `${nodeDelay + 200}ms` : '0ms',
                  }}
                >
                  <span
                    className={`inline-flex min-w-[126px] items-center justify-center rounded-full border px-6 py-2.5 text-[14px] font-extrabold transition-all duration-200 group-hover:brightness-[0.97] active:scale-95 lg:min-w-[152px] lg:px-7 lg:py-3 lg:text-[15.5px] ${svc.pillCls}`}
                  >
                    {hi ? svc.pillHi : svc.pillEn}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Clean, Spacious, Large-Readable Formatting BELOW the 4 Connected Circles */}
        <div
          className="mx-auto mt-12 flex w-full max-w-6xl flex-col items-center border-t border-slate-200/80 pt-10 text-center transition-all duration-600 lg:mt-14 lg:pt-11"
          style={{
            opacity: revealed ? 1 : 0,
            transform: revealed ? 'translateY(0px)' : 'translateY(14px)',
            transitionDelay: revealed ? '1200ms' : '0ms',
          }}
        >
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-4 py-1 text-[12.5px] font-extrabold tracking-[0.14em] text-indigo-700 uppercase">
            {hi ? 'आपका भरोसेमंद स्मार्टफ़ोन पार्टनर' : 'Why Choose Phone City'}
          </span>

          <h3 className="mt-3 text-[24px] leading-tight font-black tracking-tight text-slate-900 lg:text-[28px]">
            {hi
              ? 'फ़ोन बेचें, खरीदें, रिपेयर और वारंटी — सब एक जगह'
              : 'Sell, Buy, Repair & Protect — All in One Place'}
          </h3>

          <p className="mt-3 max-w-4xl text-[16px] leading-[1.7] font-medium text-slate-600 lg:text-[17.5px]">
            {hi
              ? `फ़ोन सिटी (${location}) पर हर सेवा साफ़, तेज़ और पूरी तरह पारदर्शी है। 60 सेकंड में पुराने फ़ोन की सही कीमत जानकर फ्री होम पिकअप से तुरंत UPI कैश पाएं, 32-पॉइंट जांचे हुए सर्टिफाइड स्मार्टफ़ोन 6 महीने वारंटी के साथ खरीदें, घर बैठे जेनुइन पार्ट्स से स्क्रीन/बैटरी रिपेयर करवाएं, या डिजिटल PC-WAR कोड के साथ अपना फ़ोन सुरक्षित रखें।`
              : `Trusted smartphone care in ${location} — honest prices, fast doorstep service, and zero hidden charges. Sell your used phone in 60 seconds with free pickup and instant UPI cash, shop 32-point certified phones backed by a 6-month warranty, book doorstep repairs using genuine parts with pay-after-fix comfort, or protect your device with a transparent PC-WAR digital warranty code.`}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {[
              { id: 'sell', labelEn: 'Instant Cash', labelHi: 'तुरंत कैश', dot: 'bg-[#0D9488]', ring: 'hover:border-teal-300 hover:text-teal-800' },
              { id: 'buy', labelEn: 'Certified Phones', labelHi: 'सर्टिफाइड फ़ोन', dot: 'bg-[#2563EB]', ring: 'hover:border-blue-300 hover:text-blue-800' },
              { id: 'repair', labelEn: '30-Min Repair', labelHi: '30 मिनट रिपेयर', dot: 'bg-[#4F46E5]', ring: 'hover:border-indigo-300 hover:text-indigo-800' },
              { id: 'warranty', labelEn: 'Easy Warranty', labelHi: 'आसान वारंटी', dot: 'bg-[#9333EA]', ring: 'hover:border-purple-300 hover:text-purple-800' },
            ].map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => onSelectService?.(tag.id)}
                className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-[14.5px] font-extrabold text-slate-800 shadow-[0_3px_10px_rgba(15,23,42,0.06)] transition active:scale-95 lg:text-[15px] ${tag.ring}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${tag.dot}`} />
                <span>{hi ? tag.labelHi : tag.labelEn}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[14px] font-bold text-slate-700 lg:text-[14.5px]">
            {(hi
              ? ['फ्री होम पिकअप', '100% सुरक्षित डेटा वाइप', 'कोई छुपा शुल्क नहीं', '7 दिन आसान रिप्लेस', 'काम के बाद पेमेंट']
              : ['Free Doorstep Pickup', '100% Safe Data Wipe', 'Zero Hidden Charges', '7-Day Easy Replace', 'Pay After Repair']
            ).map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-black text-emerald-700">
                  ✓
                </span>
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
