import type { DayLog } from '../lib/types'
import { isWorkoutDay } from '../lib/stats'
import { monthDays, monthLabel, parseYmd, shiftMonth } from '../lib/dates'

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

export function MiniCalendar({
  month,
  logs,
  today,
  selected,
  onSelect,
  onMonth,
}: {
  month: string
  logs: Record<string, DayLog>
  today: string
  selected: string
  onSelect: (d: string) => void
  onMonth: (m: string) => void
}) {
  const days = monthDays(month)
  const lead = parseYmd(days[0]).getDay()
  const count = days.filter((d) => isWorkoutDay(logs[d])).length
  const canNext = month < today.slice(0, 7)
  return (
    <section className="card">
      <div className="mb-2 flex items-center justify-between">
        <button className="btn-ghost h-9 w-9 p-0" onClick={() => onMonth(shiftMonth(month, -1))} aria-label="이전 달">
          ◀
        </button>
        <div className="text-center">
          <div className="text-sm font-bold">{monthLabel(month)}</div>
          <div className="text-xs text-emerald-300">💪 운동한 날 {count}일</div>
        </div>
        <button className="btn-ghost h-9 w-9 p-0" onClick={() => onMonth(shiftMonth(month, 1))} disabled={!canNext} aria-label="다음 달">
          ▶
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-slate-500">
        {WEEK.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <div key={`e${i}`} />
        ))}
        {days.map((d) => {
          const worked = isWorkoutDay(logs[d])
          const future = d > today
          const isSel = d === selected
          return (
            <button
              key={d}
              disabled={future}
              onClick={() => onSelect(d)}
              aria-label={`${Number(d.slice(8))}일${worked ? ' 운동함' : ''}`}
              aria-pressed={isSel}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm tabular-nums transition ${
                isSel ? 'bg-emerald-400 font-bold text-slate-950' : worked ? 'bg-emerald-500/25 font-semibold text-emerald-200' : 'text-slate-200'
              } ${d === today && !isSel ? 'ring-2 ring-emerald-400' : ''} disabled:text-slate-600`}
            >
              {Number(d.slice(8))}
              {worked && <span className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${isSel ? 'bg-slate-950' : 'bg-emerald-400'}`} />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-500">날짜를 누르면 그날 기록을 보고 고칠 수 있어요</p>
    </section>
  )
}
