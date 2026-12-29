import logoFullImg from '../../assets/logo-phone-city.png'

const FOOTER_SERVICES = ['Buy Phones', 'Sell Your Phone', 'Phone Repair', 'Phone Protection']
const FOOTER_HELP = ['Customer Support', 'Track an Order', 'Warranty Help', 'FAQs']

export function Footer({ t, location }) {
  return (
    <footer className="phone-city-footer hidden w-full border-t border-slate-700 bg-slate-950 text-white md:block">
      <div className="phone-city-footer-grid mx-auto grid w-full max-w-7xl gap-10 px-6 py-10 md:grid-cols-2 md:px-8 lg:grid-cols-4 lg:px-12 lg:py-14">
        <div className="md:col-span-2 lg:col-span-1">
          <img src={logoFullImg} alt="Phone City" className="h-11 w-auto max-w-52 object-contain object-left" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-200">
            Your trusted destination to buy, sell, repair and protect smartphones.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Serving {location}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide text-white">OUR SERVICES</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-200">
            {FOOTER_SERVICES.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide text-white">HELP & SUPPORT</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-200">
            {FOOTER_HELP.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide text-white">THE PHONE CITY PROMISE</h3>
          <p className="mt-4 text-sm leading-6 text-slate-200">
            Clear prices, verified devices and dependable care at every step.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Verified Quality', 'Secure Payments', 'Dedicated Support'].map((item) => (
              <span key={item} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4 text-xs text-slate-400 md:px-8 lg:px-12">
          <span>© {new Date().getFullYear()} Phone City. All rights reserved.</span>
          <span className="font-medium">{t.pickupPrefix} · {location}</span>
        </div>
      </div>
    </footer>
  )
}
