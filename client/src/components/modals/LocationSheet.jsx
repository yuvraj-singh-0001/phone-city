import { LOCATIONS } from '../../data/homeData'

export function LocationSheet({ open, location, t, onSelect, onClose }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 md:hidden" />
        <h3 className="text-base font-extrabold text-slate-900">{t.chooseCity}</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {LOCATIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onSelect(city)}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
                location === city
                  ? 'border-[#6D28D9] bg-purple-50 text-[#6D28D9]'
                  : 'border-slate-200 text-slate-700 hover:border-purple-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
