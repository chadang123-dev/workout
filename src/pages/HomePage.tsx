import { useMemo } from 'react'
import { useWorkout } from '../store/workout'
import { AlertBanner } from '../components/AlertBanner'
import { GoalCard } from '../components/GoalCard'
import { MiniCalendar } from '../components/MiniCalendar'
import { judgeMonth } from '../lib/pace'
import { currentStreak, monthTotals } from '../lib/stats'
import { daysInMonth, monthLabel, parseYmd } from '../lib/dates'
import { EMPTY } from '../lib/defaults'

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

export function HomePage({
  today,
  selected,
  setSelected,
  calMonth,
  setCalMonth,
  goToGoals,
}: {
  today: string
  selected: string
  setSelected: (d: string) => void
  calMonth: string
  setCalMonth: (m: string) => void
  goToGoals: () => void
}) {
  const goals = useWorkout((s) => s.goals)
  const logs = useWorkout((s) => s.logs)
  const warnDays = useWorkout((s) => s.settings.warnDays)
  const setValue = useWorkout((s) => s.setValue)
  const setMemo = useWorkout((s) => s.setMemo)
  const loadSample = useWorkout((s) => s.loadSample)

  const thisMonth = today.slice(0, 7)
  const selMonth = selected.slice(0, 7)
  const selGoals = goals[selMonth] ?? EMPTY
  const totals = useMemo(() => monthTotals(selMonth, selGoals, logs), [selMonth, selGoals, logs])
  const thisGoals = goals[thisMonth] ?? EMPTY
  const alerts = useMemo(
    () => judgeMonth(thisMonth, thisGoals, logs, today, warnDays, monthTotals(thisMonth, thisGoals, logs)),
    [thisMonth, thisGoals, logs, today, warnDays],
  )
  const levelOf = (id: string) => (selMonth === thisMonth ? alerts.find((a) => a.goal.id === id)?.level : undefined)
  const daysLeft = daysInMonth(thisMonth) - Number(today.slice(8)) + 1
  const streak = currentStreak(today, logs)
  const log = logs[selected]
  const d = parseYmd(selected)
  const isToday = selected === today
  const empty = Object.keys(goals).length === 0 && Object.keys(logs).length === 0

  return (
    <div className="space-y-4">
      {empty && (
        <div className="card text-center text-sm text-slate-300">
          <div className="mb-2 text-4xl">🏃‍♀️🏋️🧘</div>
          <p className="mb-3">처음이시네요! 목표 탭에서 이번 달 목표를 정해 보세요.</p>
          <div className="flex justify-center gap-2">
            <button className="btn-primary" onClick={goToGoals}>
              목표 정하기
            </button>
            <button className="btn-ghost" onClick={loadSample}>
              샘플 데이터 둘러보기
            </button>
          </div>
        </div>
      )}

      <AlertBanner alerts={alerts} daysLeft={daysLeft} />

      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-400">{isToday ? '오늘 기록' : '지난 날 기록 수정'}</div>
          <div className="text-xl font-extrabold">
            {d.getMonth() + 1}월 {d.getDate()}일 ({WEEK[d.getDay()]})
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isToday && (
            <button className="btn-ghost px-2.5 py-1 text-xs" onClick={() => setSelected(today)}>
              오늘로
            </button>
          )}
          {streak > 0 && (
            <span className="rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-bold text-orange-300 ring-1 ring-orange-500/30">
              {streak >= 7 ? '🔥🔥' : '🔥'} {streak}일 연속
            </span>
          )}
        </div>
      </div>

      {selGoals.length === 0 ? (
        <div className="card text-center text-sm text-slate-400">
          {monthLabel(selMonth)} 목표가 없어요.{' '}
          <button className="font-semibold text-emerald-300 underline" onClick={goToGoals}>
            목표 정하기
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {selGoals.map((g) => (
            <GoalCard key={g.id} goal={g} total={totals[g.id] ?? 0} dayValue={log?.v[g.id] ?? 0} level={levelOf(g.id)} onSet={(v) => setValue(selected, g.id, v)} />
          ))}
        </ul>
      )}

      <section className="card">
        <label className="label" htmlFor="memo">
          📝 메모 (선택) · 번외 운동이나 컨디션
        </label>
        <textarea
          id="memo"
          rows={2}
          className="field mt-1 resize-none text-left"
          placeholder="예: 자전거 30분, 컨디션 좋음"
          value={log?.memo ?? ''}
          onChange={(e) => setMemo(selected, e.target.value)}
        />
      </section>

      <MiniCalendar
        month={calMonth}
        logs={logs}
        today={today}
        selected={selected}
        onMonth={setCalMonth}
        onSelect={(x) => {
          setSelected(x)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </div>
  )
}
