import type { ReactNode } from 'react'

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div role="radiogroup" className="inline-flex rounded-xl bg-slate-800 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${value === o.value ? 'bg-slate-900 text-slate-50 shadow-sm' : 'text-slate-400'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-200">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  )
}

export function Stat({ label, value, sub, emoji }: { label: string; value: ReactNode; sub?: ReactNode; emoji?: string }) {
  return (
    <div className="card relative overflow-hidden p-3">
      {emoji && <span className="pointer-events-none absolute -right-1 -top-1 text-4xl opacity-25">{emoji}</span>}
      <div className="label">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </div>
  )
}

/** 진행 바: 0~100%, 달성 시 진한 색 */
export function Progress({ pct, tone = 'green' }: { pct: number; tone?: 'green' | 'red' | 'amber' | 'blue' }) {
  const c = {
    green: 'bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.5)]',
    red: 'bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.5)]',
    amber: 'bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.45)]',
    blue: 'bg-gradient-to-r from-sky-500 to-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.5)]',
  }[tone]
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${c} transition-all`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  )
}
