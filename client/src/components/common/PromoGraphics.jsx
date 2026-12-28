export function TopValueBadge({ topLabel = 'TOP', middleLabel = 'VALUE', bottomLabel = 'PICKS' }) {
  return (
    <div className="relative flex h-14 w-14 select-none flex-col items-center justify-center sm:h-16 sm:w-16 md:h-20 md:w-20">
      <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full drop-shadow-md">
        <path
          d="M40 3l7.5 6.8 9.9-2.1 4.2 9.2 10 1.4 1 10.1 9.1 4.5-2.5 9.8 6.5 7.8-6.5 7.8 2.5 9.8-9.1 4.5-1 10.1-10 1.4-4.2 9.2-9.9-2.1L40 77l-7.5-6.8-9.9 2.1-4.2-9.2-10-1.4-1-10.1-9.1-4.5 2.5-9.8-6.5-7.8 6.5-7.8-2.5-9.8 9.1-4.5 1-10.1 10-1.4 4.2-9.2 9.9 2.1L40 3Z"
          fill="#6D28D9"
          stroke="#FACC15"
          strokeWidth="3.5"
        />
        <circle cx="40" cy="40" r="27" fill="#4C1D95" stroke="#FDE047" strokeWidth="1.5" />
      </svg>
      <div className="relative z-10 text-center leading-[0.95] font-black tracking-tight">
        <span className="block text-[9px] text-amber-300 md:text-[11px]">{topLabel}</span>
        <span className="block text-[10px] text-white md:text-[13px]">{middleLabel}</span>
        <span className="block text-[8px] text-amber-200 md:text-[10px]">{bottomLabel}</span>
      </div>
    </div>
  )
}

export function CashDealsRibbon({ title, subtitle }) {
  return (
    <div className="relative flex flex-col items-center px-3 pt-4 pb-3 md:pt-8 md:pb-8">
      <div className="relative flex w-full max-w-[390px] items-center justify-center sm:max-w-lg md:max-w-2xl">
        {/* Left purple ribbon tail */}
        <svg viewBox="0 0 64 36" className="-mr-4 h-7 w-12 shrink-0 translate-y-1.5 drop-shadow-sm md:-mr-5 md:h-10 md:w-16">
          <path d="M62 4H6l14 14L6 32h56V4Z" fill="#7C3AED" stroke="#EAB308" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M62 10H18" stroke="#C4B5FD" strokeWidth="1.5" strokeOpacity="0.6" />
        </svg>

        {/* Center ribbon banner */}
        <div className="relative z-10 flex items-center justify-center gap-1.5 rounded-xl border-2 border-amber-400/90 bg-gradient-to-b from-white via-violet-50 to-purple-100 px-3.5 py-1.5 shadow-[0_4px_14px_rgba(109,40,217,0.18)] md:px-7 md:py-2.5">
          <span className="text-base leading-none text-amber-400 drop-shadow-sm md:text-2xl">⚡</span>
          <span className="bg-gradient-to-b from-amber-300 via-amber-500 to-purple-800 bg-clip-text text-[17px] font-black tracking-tight text-transparent uppercase sm:text-xl md:text-3xl">
            {title}
          </span>
          <span className="text-base leading-none text-amber-400 drop-shadow-sm md:text-2xl">⚡</span>
        </div>

        {/* Right purple ribbon tail */}
        <svg viewBox="0 0 64 36" className="-ml-4 h-7 w-12 shrink-0 translate-y-1.5 drop-shadow-sm md:-ml-5 md:h-10 md:w-16">
          <path d="M2 4h56L44 18l14 14H2V4Z" fill="#7C3AED" stroke="#EAB308" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M2 10h44" stroke="#C4B5FD" strokeWidth="1.5" strokeOpacity="0.6" />
        </svg>
      </div>
      <p className="mt-1.5 text-center text-[11px] font-semibold text-purple-950/90 sm:text-xs md:mt-2.5 md:text-sm">
        {subtitle}
      </p>
    </div>
  )
}
