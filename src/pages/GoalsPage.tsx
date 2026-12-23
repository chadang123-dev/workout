import { useState } from 'react'
import { useWorkout } from '../store/workout'
import { monthLabel, shiftMonth, guessDaily } from '../lib/dates'
import { fmt, parseAmount } from '../lib/num'
import type { Goal } from '../lib/types'
import { EMPTY } from '../lib/defaults'

export function GoalsPage({ month, setMonth, today }: { month: string; setMonth: (m: string) => void; today: string }) {
  const goals = useWorkout((s) => s.goals[month] ?? EMPTY)
  const prev = useWorkout((s) => s.goals[shiftMonth(month, -1)] ?? EMPTY)
  const { addGoal, updateGoal, removeGoal, copyPrevMonth } = useWorkout.getState()
  const [msg, setMsg] = useState<string | null>(null)
  const isPast = month < today.slice(0, 7)

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between p-3">
        <button className="btn-ghost h-10 w-10 p-0" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="이전 달">
          ◀
        </button>
        <div className="text-lg font-extrabold">{monthLabel(month)}</div>
        <button className="btn-ghost h-10 w-10 p-0" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="다음 달">
          ▶
        </button>
      </div>

      {prev.length > 0 && (
        <button
          className="btn-ghost w-full py-3"
          onClick={() => {
            const n = copyPrevMonth(month)
            setMsg(n > 0 ? `지난달 목표 ${n}개를 불러왔어요` : '지난달 목표가 이미 모두 있어요')
            setTimeout(() => setMsg(null), 2500)
          }}
        >
          📋 지난달 목표 그대로 불러오기 ({prev.length}개)
        </button>
      )}
      {msg && <p className="text-center text-sm font-semibold text-emerald-700">{msg}</p>}
      {isPast && <p className="text-center text-xs text-slate-500">지난 달 목표를 고치면 그달 달성률도 다시 계산돼요.</p>}

      <ul className="space-y-2">
        {goals.map((g) => (
          <GoalRow key={g.id} g={g} onChange={(p) => updateGoal(month, g.id, p)} onRemove={() => confirm(`"${g.name}" 목표를 지울까요? (기록은 남아요)`) && removeGoal(month, g.id)} />
        ))}
      </ul>
      {goals.length === 0 && <p className="text-center text-sm text-slate-500">이번 달 목표가 아직 없어요. 아래에서 추가해 보세요.</p>}

      <AddGoal onAdd={(g) => addGoal(month, g)} />
    </div>
  )
}

function GoalRow({ g, onChange, onRemove }: { g: Goal; onChange: (p: Partial<Goal>) => void; onRemove: () => void }) {
  return (
    <li className="card space-y-2 p-3">
      <div className="grid grid-cols-[1fr_5rem_4.5rem] gap-2">
        <input className="field text-left" value={g.name} aria-label="목표명" onChange={(e) => onChange({ name: e.target.value })} />
        <input
          className="field"
          inputMode="decimal"
          value={g.target || ''}
          aria-label="목표 수치"
          onChange={(e) => {
            const n = parseAmount(e.target.value)
            if (n !== null) onChange({ target: n })
          }}
        />
        <input className="field text-left" value={g.unit} aria-label="단위" onChange={(e) => onChange({ unit: e.target.value })} />
      </div>
      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 text-slate-600">
          <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={g.daily} onChange={(e) => onChange({ daily: e.target.checked })} />
          하루 1번까지 (출석형: +1 버튼이 체크로)
        </label>
        <button className="text-slate-400 hover:text-rose-600" onClick={onRemove}>
          삭제
        </button>
      </div>
    </li>
  )
}

function AddGoal({ onAdd }: { onAdd: (g: Omit<Goal, 'id'>) => void }) {
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [unit, setUnit] = useState('')
  const t = parseAmount(target)
  const ok = name.trim() && t && t > 0 && unit.trim()
  return (
    <form
      className="card space-y-2 border-dashed p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ok) return
        onAdd({ name: name.trim(), target: t!, unit: unit.trim(), daily: guessDaily(unit) })
        setName('')
        setTarget('')
        setUnit('')
      }}
    >
      <div className="text-sm font-bold text-slate-700">+ 새 목표</div>
      <div className="grid grid-cols-[1fr_5rem_4.5rem] gap-2">
        <input className="field text-left" placeholder="목표명 (러닝)" value={name} onChange={(e) => setName(e.target.value)} aria-label="새 목표명" />
        <input className="field" inputMode="decimal" placeholder="50" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="새 목표 수치" />
        <input className="field text-left" placeholder="km" value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="새 목표 단위" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {['km', '회', '일', '분', '층'].map((u) => (
          <button type="button" key={u} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600" onClick={() => setUnit(u)}>
            {u}
          </button>
        ))}
      </div>
      <button className="btn-primary w-full py-3" type="submit" disabled={!ok}>
        추가{ok ? ` — ${name.trim()} ${fmt(t!)}${unit.trim()}` : ''}
      </button>
      <p className="text-[11px] text-slate-400">단위가 일·회·번이면 하루 1번만 세는 출석형으로 자동 설정돼요.</p>
    </form>
  )
}
