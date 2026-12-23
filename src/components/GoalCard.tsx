import { useState } from 'react'
import type { Goal } from '../lib/types'
import type { Level } from '../lib/pace'
import { fmt } from '../lib/num'
import { cheer, goalEmoji, moodEmoji } from '../lib/emoji'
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
  const [pops, setPops] = useState<{ id: number; e: string }[]>([])
  const [wiggle, setWiggle] = useState(0)
  const celebrate = () => {
    const id = Date.now() + Math.random()
    setPops((p) => [...p, { id, e: cheer() }])
    setWiggle((w) => w + 1)
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 950)
  }
  const reached = pct >= 100
  return (
    <li className={`card p-3.5 ${reached ? 'border-sky-500/40 shadow-sky-500/10' : ''}`}>
      <div className="flex items-center gap-3">
        <div key={wiggle} className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-800/80 text-2xl ring-1 ring-slate-700 ${wiggle ? 'wiggle' : ''}`} aria-hidden>
          {goalEmoji(goal)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-bold">{goal.name}</div>
          <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
            <b className="text-slate-100">{fmt(total)}</b> / {fmt(goal.target)}
            {goal.unit} · {left > 0 ? `${fmt(left)}${goal.unit} 남음` : '달성!'}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className={`text-lg font-extrabold tabular-nums ${reached ? 'text-sky-300' : 'text-slate-100'}`}>{fmt(Math.min(pct, 999), 0)}%</div>
          <div className="text-base leading-none" aria-hidden>
            {moodEmoji(pct)}
          </div>
        </div>
      </div>
      <div className="mt-2.5">
        <Progress pct={pct} tone={level ? TONE[level] : 'green'} />
      </div>
      <div className="relative mt-3 flex items-center gap-2">
        {pops.map((p) => (
          <span key={p.id} className="emoji-pop" aria-hidden>
            {p.e}
          </span>
        ))}
        {goal.daily ? (
          <button
            onClick={() => {
              if (!done) celebrate()
              onSet(done ? 0 : 1)
            }}
            aria-pressed={done}
            className={`btn h-12 flex-1 text-base ${done ? 'bg-emerald-400 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.35)]' : 'border-2 border-dashed border-emerald-500/60 text-emerald-300'}`}
          >
            {done ? '✅ 오늘 했어요!' : '💪 +1 했어요'}
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                celebrate()
                onSet(dayValue + 1)
              }}
              className="btn h-12 w-20 bg-emerald-400 text-base text-slate-950"
              aria-label={`${goal.name} 1${goal.unit} 추가`}
            >
              +1
            </button>
            <NumberInput className="flex-1" ariaLabel={`${goal.name} 그날 기록`} value={dayValue} decimals={2} suffix={goal.unit} placeholder="그날 기록" onChange={onSet} />
          </>
        )}
      </div>
    </li>
  )
}
