import { useEffect, useState } from 'react'
import sellPhoneImg from '../../assets/icon-sell-phone.png'
import buyPhoneImg from '../../assets/icon-buy-phone.png'
import repairImg from '../../assets/icon-repair.png'
import quoteShieldImg from '../../assets/quote/quote-verified-shield.png'

const SERVICE_META = {
  sell: {
    image: sellPhoneImg,
    labelEn: 'Sell Phone',
    labelHi: 'फ़ोन बेचें',
    veil: 'bg-purple-950/20',
    glow: 'bg-amber-400/55',
    sweep: 'from-transparent via-amber-300/90 to-transparent',
    pill: 'bg-[#6D28D9] text-white',
  },
  buy: {
    image: buyPhoneImg,
    labelEn: 'Buy Phone',
    labelHi: 'फ़ोन खरीदें',
    veil: 'bg-pink-950/20',
    glow: 'bg-pink-400/55',
    sweep: 'from-transparent via-pink-300/90 to-transparent',
    pill: 'bg-[#BE185D] text-white',
  },
  repair: {
    image: repairImg,
    labelEn: 'Repair Service',
    labelHi: 'रिपेयर सर्विस',
    veil: 'bg-cyan-950/20',
    glow: 'bg-cyan-400/55',
    sweep: 'from-transparent via-cyan-300/90 to-transparent',
    pill: 'bg-[#0E7490] text-white',
  },
  warranty: {
    image: quoteShieldImg,
    labelEn: 'Warranty Care',
    labelHi: 'वारंटी केयर',
    veil: 'bg-emerald-950/20',
    glow: 'bg-amber-300/55',
    sweep: 'from-transparent via-emerald-300/90 to-transparent',
    pill: 'bg-[#065F46] text-white',
  },
}

function measureHeadingTarget() {
  if (typeof document === 'undefined') {
    return { x: window.innerWidth / 2, y: Math.min(Math.max(window.innerHeight * 0.46, 260), 420), width: 220 }
  }
  const el = document.querySelector('[data-brand-heading]')
  if (!el) {
    return { x: window.innerWidth / 2, y: Math.min(Math.max(window.innerHeight * 0.46, 260), 420), width: 220 }
  }
  const r = el.getBoundingClientRect()
  // Aim right into the center of the brand heading letters
  return {
    x: r.left + r.width * 0.5,
    y: r.top + r.height * 0.5,
    width: Math.max(120, r.width),
  }
}

export function ServiceTransitionOverlay({ transition, retargetTick, lang }) {
  const [phase, setPhase] = useState('start')
  const [target, setTarget] = useState(() => ({ x: 180, y: 340, width: 210 }))

  useEffect(() => {
    if (!transition) return
    setPhase('start')
    setTarget(measureHeadingTarget())

    let tFly
    let tHide
    let tDone
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase('lift')
        tFly = setTimeout(() => {
          setTarget(measureHeadingTarget())
          setPhase('fly')
        }, 150)
        tHide = setTimeout(() => {
          setTarget(measureHeadingTarget())
          setPhase('hide')
        }, 680)
        tDone = setTimeout(() => {
          setPhase('done')
        }, 1080)
      })
    })
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(tFly)
      clearTimeout(tHide)
      clearTimeout(tDone)
    }
  }, [transition])

  // Re-lock right onto the newly swapped service's exact heading letters
  useEffect(() => {
    if (!transition) return
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setTarget(measureHeadingTarget()))
    })
    return () => cancelAnimationFrame(id)
  }, [retargetTick, transition])

  if (!transition || phase === 'done') return null

  const meta = SERVICE_META[transition.service] || SERVICE_META.sell
  const startX = transition.from?.x ?? window.innerWidth / 2
  const startY = transition.from?.y ?? 92
  const dx = target.x - startX
  const dy = target.y - startY

  const veilOpacity =
    phase === 'start'
      ? 'opacity-0'
      : phase === 'lift' || phase === 'fly'
        ? 'opacity-100'
        : 'opacity-0'

  let iconTransform = 'translate3d(0px, 0px, 0px) scale(1) rotate(0deg)'
  let iconOpacity = 1
  let iconTransition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease'

  if (phase === 'lift') {
    iconTransform = 'translate3d(0px, -10px, 0px) scale(1.45) rotate(-6deg)'
    iconOpacity = 1
    iconTransition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease'
  } else if (phase === 'fly') {
    iconTransform = `translate3d(${dx}px, ${dy}px, 0px) scale(1.22) rotate(3deg)`
    iconOpacity = 1
    iconTransition = 'transform 520ms cubic-bezier(0.28, 0.08, 0.22, 1), opacity 200ms ease'
  } else if (phase === 'hide') {
    // Smoothly shrinks straight inside the brand heading letters and vanishes
    iconTransform = `translate3d(${dx}px, ${dy + 1}px, 0px) scale(0.08) rotate(0deg)`
    iconOpacity = 0
    iconTransition = 'transform 340ms cubic-bezier(0.45, 0, 0.85, 0.3), opacity 280ms ease-in'
  }

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[70] transition-opacity duration-350 ease-out ${veilOpacity}`}
      aria-hidden="true"
    >
      {/* Gentle glass blur veil so user clearly watches the path */}
      <div className={`h-full w-full backdrop-blur-[4px] ${meta.veil}`} />

      {/* Horizontal letter-width glow beam where the icon slips into the heading text */}
      <div
        className={`fixed h-7 rounded-full bg-gradient-to-r blur-md transition-all duration-350 ease-out ${meta.sweep}`}
        style={{
          left: target.x,
          top: target.y,
          width: phase === 'hide' ? target.width * 1.15 : phase === 'fly' ? 48 : 16,
          opacity: phase === 'hide' ? 0.85 : phase === 'fly' ? 0.3 : 0,
          transform: `translate(-50%, -50%) scaleY(${phase === 'hide' ? 1.15 : 0.7})`,
        }}
      />

      {/* Flying Service Icon traveling from the header card right into the brand heading letters */}
      <div
        className="fixed flex flex-col items-center will-change-transform"
        style={{
          left: startX - 24,
          top: startY - 24,
          opacity: iconOpacity,
          transform: iconTransform,
          transition: iconTransition,
        }}
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span
            className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 ${meta.glow} ${
              phase === 'lift' || phase === 'fly' ? 'scale-150 opacity-100' : 'scale-50 opacity-0'
            }`}
          />
          <img
            src={meta.image}
            alt=""
            className="relative z-10 h-11 w-11 object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.35)]"
          />
        </div>
      </div>
    </div>
  )
}
