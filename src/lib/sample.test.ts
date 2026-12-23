import { describe, expect, it } from 'vitest'
import { sampleData } from './sample'
import { judgeMonth } from './pace'
import { monthTotals, yearStat } from './stats'

describe('샘플 데이터', () => {
  it('이번 달 알럿이 여러 색으로 나오고, 지난달 달성률은 들쭉날쭉', () => {
    const today = '2026-12-23'
    const d = sampleData(today)
    const g = d.goals['2026-12']
    const levels = judgeMonth('2026-12', g, d.logs, today, 7, monthTotals('2026-12', g, d.logs)).map((a) => a.level)
    expect(new Set(levels).size).toBeGreaterThanOrEqual(3)
    const y = yearStat(2026, d)
    const rates = y.months.slice(0, 11).map((m) => m.rate!)
    expect(Math.min(...rates)).toBeLessThan(90)
    expect(y.workoutDays).toBeLessThan(280)
    expect(Object.keys(d.logs).every((k) => k < today)).toBe(true)
  })
})
