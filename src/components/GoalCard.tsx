import type { Goal } from '../lib/types'
import type { Level } from '../lib/pace'
import { fmt } from '../lib/num'
import { Progress } from './ui'
import { NumberInput } from './NumberInput'

const TONE: Record<Level, 'green' | 'red' | 'amber' | 'blue'> = { urgent: 'red', impossible: 'amber', warn: 'amber', good: 'green', done: 'blue' }

export function GoalCard({
  goal,
  total,
  dayValue,
  level,
  onSet,
}: {
  goal: Goal
  /** 그달 합계 */
  total: number
  /** 선택한 날의 값 */
  dayValue: number
  level?: Level
  onSet: (v: number) => void
}) {
  const pct = goal.target > 0 ? (total / goal.target) * 100 : 0
  const left = Math.max(0, goal.target - total)
  const done = dayValue > 0
  return (
    <li className="card p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-bold">{goal.name}</div>
          <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
            <b className="text-slate-800">{fmt(total)}</b> / {fmt(goal.target)}
            {goal.unit} · {left > 0 ? `${fmt(left)}${goal.unit} 남음` : '달성!'}
          </div>
        </div>
        <span className={`shrink-0 text-lg font-extrabold tabular-nums ${pct >= 100 ? 'text-blue-600' : 'text-slate-700'}`}>{fmt(Math.min(pct, 999), 0)}%</span>
      </div>
      <div className="mt-2">
        <Progress pct={pct} tone={level ? TONE[level] : 'green'} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        {goal.daily ? (
          <button
            onClick={() => onSet(done ? 0 : 1)}
            aria-pressed={done}
            className={`btn h-12 flex-1 text-base ${done ? 'bg-emerald-600 text-white' : 'border-2 border-dashed border-emerald-400 bg-white text-emerald-700'}`}
          >
            {done ? '✓ 오늘 했어요' : '+1 했어요'}
          </button>
        ) : (
          <>
            <button onClick={() => onSet(dayValue + 1)} className="btn h-12 w-20 bg-emerald-600 text-base text-white" aria-label={`${goal.name} 1${goal.unit} 추가`}>
              +1
            </button>
            <NumberInput className="flex-1" ariaLabel={`${goal.name} 그날 기록`} value={dayValue} decimals={2} suffix={goal.unit} placeholder="그날 기록" onChange={onSet} />
          </>
        )}
      </div>
    </li>
  )
}
