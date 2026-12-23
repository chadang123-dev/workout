import type { Goal, WorkoutData } from './types'
import { daysInMonth, todayStr, ym } from './dates'
import { DEFAULT_SETTINGS } from './defaults'

const GOALS = (): Goal[] => [
  { id: 'run', name: '러닝', target: 50, unit: 'km', daily: false },
  { id: 'gym', name: '헬스장 출석', target: 15, unit: '회', daily: true },
  { id: 'core', name: '코어 스트레칭', target: 20, unit: '일', daily: true },
  { id: 'stairs', name: '계단 오르기', target: 100, unit: '층', daily: false },
]

/**
 * 올해 1월부터 오늘까지 샘플 기록.
 * - 지난달들: 쉬는 날이 섞이고 목표별 달성률이 55~115%로 들쭉날쭉
 * - 이번 달: 알럿 색이 골고루 보이도록 목표마다 다른 페이스 (긴급·불가능 응원·양호 등)
 */
export function sampleData(today = todayStr()): WorkoutData {
  let seed = 11
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  const shuffle = <T,>(a: T[]) => a.map((x) => [rand(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])
  const year = Number(today.slice(0, 4))
  const thisMonth = today.slice(0, 7)
  const day = Number(today.slice(8))
  const goals: WorkoutData['goals'] = {}
  const logs: WorkoutData['logs'] = {}
  const put = (date: string, id: string, v: number) => {
    const l = (logs[date] ??= { v: {} })
    l.v[id] = Math.round(((l.v[id] ?? 0) + v) * 10) / 10
  }
  const dateOf = (month: string, d: number) => `${month}-${String(d).padStart(2, '0')}`

  for (let m = 0; m < 12; m++) {
    const month = ym(new Date(year, m, 1))
    if (month > thisMonth) break
    goals[month] = GOALS()
    const isThis = month === thisMonth
    const lastDay = isThis ? day - 1 : daysInMonth(month)
    if (lastDay < 1) continue
    // 이번 달 목표 합계: 러닝 긴급, 출석 긴급, 코어 불가능 응원, 계단 양호 (말일까지 남은 일수와 무관하게 대략 맞음)
    const share = (lastDay / daysInMonth(month)) * 1.0
    const want: Record<string, number> = isThis
      ? { run: 50 * share * 0.55, gym: Math.round(15 * share * 0.45), core: Math.round(20 * share * 0.4), stairs: 100 * share * 1.05 }
      : { run: 50 * (0.55 + rand() * 0.6), gym: Math.round(15 * (0.55 + rand() * 0.6)), core: Math.round(20 * (0.55 + rand() * 0.6)), stairs: 100 * (0.55 + rand() * 0.6) }
    const days = Array.from({ length: lastDay }, (_, i) => i + 1)
    const active = shuffle(days).slice(0, Math.max(1, Math.round(lastDay * (0.5 + rand() * 0.2)))).sort((a, b) => a - b)
    for (const id of ['gym', 'core']) {
      for (const d of shuffle(active).slice(0, Math.min(active.length, want[id]))) put(dateOf(month, d), id, 1)
    }
    for (const id of ['run', 'stairs']) {
      const picks = shuffle(active).slice(0, Math.max(1, Math.round(active.length * 0.6)))
      const weights = picks.map(() => 0.6 + rand())
      const sum = weights.reduce((a, b) => a + b, 0)
      picks.forEach((d, i) => put(dateOf(month, d), id, id === 'stairs' ? Math.round((want[id] * weights[i]) / sum) : (want[id] * weights[i]) / sum))
    }
    if (active.length > 2) {
      const d = active[Math.floor(rand() * active.length)]
      logs[dateOf(month, d)].memo = '번외: 자전거 30분'
    }
  }
  return { goals, logs, settings: { ...DEFAULT_SETTINGS } }
}
