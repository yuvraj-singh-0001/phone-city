export function MenuDrawer({ open, t, onClose, onSelectItem }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-64 flex-col bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="text-base font-extrabold text-[#5B21B6]">{t.menuTitle}</span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-1">
          {[...t.actions, 'Track Order', 'Store Locator', 'Help Center'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelectItem(item)}
              className="cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-purple-50 hover:text-[#6D28D9]"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
