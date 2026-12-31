import { useState } from 'react'
import logoMascotImg from '../assets/logo-mascot.png'

export function AdminLogin({ onSuccess, onBackToStore }) {
  const [email, setEmail] = useState('admin@phonecity.in')
  const [password, setPassword] = useState('demo1234')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e?.preventDefault()
    setLoading(true)
    setTimeout(() => {
      onSuccess({ name: 'Yuvraj Singh', role: 'Super Admin', email: email || 'admin@phonecity.in' })
    }, 450)
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#FAF6EC] p-4">
      <div className="w-full max-w-[440px] rounded-3xl border border-[#EAE0C8] bg-white p-8 shadow-[0_2px_6px_rgba(140,105,30,0.04),0_20px_50px_rgba(140,105,30,0.08)]">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <img src={logoMascotImg} alt="Phone City" className="h-8 w-8 object-contain" />
          </div>
          <div>
            <h1 className="text-[18px] font-bold tracking-tight text-slate-900">Phone City</h1>
            <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
              Admin Workspace
            </p>
          </div>
        </div>

        <div className="mt-7">
          <h2 className="text-[22px] font-bold tracking-tight text-slate-900">Sign in</h2>
          <p className="mt-1 text-[13px] font-medium text-slate-500">
            Demo credentials are pre-filled. All actions sync locally with the store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-[12px] font-semibold text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-[13.5px] font-medium text-slate-900 transition focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-200/60"
            />
          </div>

          <div>
            <label className="text-[12px] font-semibold text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-[13.5px] font-medium text-slate-900 transition focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-200/60"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DFC178] bg-[#F7E9C4] text-[13.5px] font-semibold text-[#5C410C] shadow-[0_4px_12px_rgba(140,105,30,0.12)] transition hover:bg-[#F0DCA6] active:scale-[0.98] disabled:opacity-70"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#C89B3C]/30 border-t-[#5C410C]" />
                <span>Opening workspace...</span>
              </>
            ) : (
              <span>Enter Admin Dashboard →</span>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Demo Ready
          </span>
          <button
            type="button"
            onClick={onBackToStore}
            className="cursor-pointer font-semibold text-slate-600 hover:text-slate-900"
          >
            ← Back to Store
          </button>
        </div>
      </div>
    </div>
  )
}
