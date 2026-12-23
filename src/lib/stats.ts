import type { DayLog, Goal, WorkoutData } from './types'
import { addDays, monthDays } from './dates'

/** 그날 운동했는지: 실적이 하나라도 있거나 메모가 있으면 */
export function isWorkoutDay(log: DayLog | undefined): boolean {
  if (!log) return false
  return Object.values(log.v).some((n) => n > 0) || !!log.memo?.trim()
}

/** 그달 목표별 합계 */
export function monthTotals(month: string, goals: Goal[], logs: Record<string, DayLog>): Record<string, number> {
  const t: Record<string, number> = Object.fromEntries(goals.map((g) => [g.id, 0]))
  for (const d of monthDays(month)) {
    const l = logs[d]
    if (!l) continue
    for (const g of goals) t[g.id] += l.v[g.id] ?? 0
  }
  return t
}

export interface MonthStat {
  month: string
  goals: { goal: Goal; total: number; pct: number }[]
  /** 목표별 min(합계/목표, 1) 평균 (목표 없으면 null) */
  rate: number | null
  workoutDays: number
  completed: number
}

export function monthStat(month: string, data: WorkoutData): MonthStat {
  const goals = data.goals[month] ?? []
  const totals = monthTotals(month, goals, data.logs)
  const rows = goals.map((goal) => {
    const total = totals[goal.id]
    return { goal, total, pct: goal.target > 0 ? (total / goal.target) * 100 : 0 }
  })
  return {
    month,
    goals: rows,
    rate: rows.length ? rows.reduce((s, r) => s + Math.min(r.pct, 100), 0) / rows.length : null,
    workoutDays: monthDays(month).filter((d) => isWorkoutDay(data.logs[d])).length,
    completed: rows.filter((r) => r.pct >= 100).length,
  }
}

/** 가장 긴 연속 운동 일수 (날짜 목록 안에서) */
export function longestStreak(days: string[], logs: Record<string, DayLog>): number {
  let best = 0
  let cur = 0
  let prev: string | null = null
  for (const d of [...days].sort()) {
    if (!isWorkoutDay(logs[d])) continue
    cur = prev && addDays(prev, 1) === d ? cur + 1 : 1
    best = Math.max(best, cur)
    prev = d
  }
  return best
}

/** 오늘(또는 어제)까지 이어지는 현재 연속 일수 */
export function currentStreak(today: string, logs: Record<string, DayLog>): number {
  let d = isWorkoutDay(logs[today]) ? today : addDays(today, -1)
  let n = 0
  while (isWorkoutDay(logs[d])) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export interface YearStat {
  year: number
  months: MonthStat[]
  workoutDays: number
  /** 목표가 있던 달의 달성률 평균 */
  avgRate: number | null
  completedGoals: number
  longestStreak: number
}

export function yearStat(year: number, data: WorkoutData): YearStat {
  const months = Array.from({ length: 12 }, (_, i) => monthStat(`${year}-${String(i + 1).padStart(2, '0')}`, data))
  const rated = months.filter((m) => m.rate !== null)
  const days = months.flatMap((m) => monthDays(m.month))
  return {
    year,
    months,
    workoutDays: months.reduce((s, m) => s + m.workoutDays, 0),
    avgRate: rated.length ? rated.reduce((s, m) => s + m.rate!, 0) / rated.length : null,
    completedGoals: months.reduce((s, m) => s + m.completed, 0),
    longestStreak: longestStreak(days, data.logs),
  }
}
