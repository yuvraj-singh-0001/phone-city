import sellPhoneImg from '../../assets/icon-sell-phone.png'
import buyPhoneImg from '../../assets/icon-buy-phone.png'
import repairImg from '../../assets/icon-repair.png'

export function SellPhoneIcon() {
  return (
    <img
      src={sellPhoneImg}
      alt="Sell Phone"
      className="h-8 w-8 object-contain drop-shadow-sm md:h-9 md:w-9"
    />
  )
}

export function BuyRefurbIcon() {
  return (
    <img
      src={buyPhoneImg}
      alt="Buy Phone"
      className="h-8 w-8 object-contain drop-shadow-sm md:h-9 md:w-9"
    />
  )
}

export function RepairIcon() {
  return (
    <img
      src={repairImg}
      alt="Repair"
      className="h-8 w-8 object-contain drop-shadow-sm md:h-9 md:w-9"
    />
  )
}

export function WarrantyShieldIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8 drop-shadow-sm md:h-9 md:w-9" fill="none">
      <defs>
        <linearGradient id="warShieldGold" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="warShieldEmerald" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>
      <path
        d="M24 4L8 10.5V22.5C8 33.2 14.9 41.3 24 44.5C33.1 41.3 40 33.2 40 22.5V10.5L24 4Z"
        fill="url(#warShieldEmerald)"
        stroke="url(#warShieldGold)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 24.2L22 28.8L31.2 19.2"
        stroke="#FEF08A"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function QuoteClockIcon() {
  return <WarrantyShieldIcon />
}

export function CoinIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="7" fill="#FDE047" />
      <path d="M12 7.5v9M9.5 10h4.2a1.6 1.6 0 1 1 0 3.2H9.5" stroke="#A16207" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function LocationPinIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
    </svg>
  )
}

export function WhatsAppIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M12 2.5a9.3 9.3 0 0 0-8 14L2.8 21l4.7-1.2a9.3 9.3 0 1 0 4.5-17.3Z"
        fill="#22C55E"
      />
      <path
        d="M9.6 8.3c-.2-.5-.4-.5-.7-.5H8.3c-.2 0-.6.1-.9.4-.3.4-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.3 3.7 5.7 5 .8.3 1.4.5 1.9.6.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.7-.4s-1.9-.9-2.2-1c-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.4-.2-1.5-.6-2.9-1.8-1-.9-1.8-2.1-2-2.4-.2-.4 0-.5.2-.7l.5-.6c.2-.2.2-.4.3-.6 0-.2 0-.4-.1-.6l-.9-2.2Z"
        fill="white"
      />
    </svg>
  )
}
