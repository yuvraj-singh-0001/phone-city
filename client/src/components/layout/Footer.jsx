import logoFullImg from '../../assets/logo-phone-city.png'

export function Footer({ t, location }) {
  return (
    <footer className="hidden w-full border-t border-purple-100 bg-[#FAF7FF] md:block">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-xs text-slate-600 md:max-w-none md:px-4 lg:px-8 xl:px-12">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <img src={logoFullImg} alt="Phone City" className="h-8 w-auto object-contain" />
        </div>
        <p className="font-medium text-slate-500">
          {t.pickupPrefix} • {location}
        </p>
      </div>
    </footer>
  )
}
