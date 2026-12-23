import { describe, expect, it } from 'vitest'
import { currentStreak, longestStreak, monthStat, yearStat } from './stats'
import type { WorkoutData } from './types'

const data: WorkoutData = {
  settings: { warnDays: 7, notify: false },
  goals: {
    '2026-12': [
      { id: 'a', name: '러닝', target: 10, unit: 'km', daily: false },
      { id: 'b', name: '출석', target: 4, unit: '회', daily: true },
    ],
    '2027-01': [{ id: 'b', name: '출석', target: 2, unit: '회', daily: true }],
  },
  logs: {
    '2026-12-30': { v: { a: 5, b: 1 } },
    '2026-12-31': { v: { a: 6 } },
    '2027-01-01': { v: { b: 1 } },
    '2027-01-02': { v: {}, memo: '번외: 수영' },
    '2027-01-05': { v: { b: 1 } },
  },
}

describe('stats', () => {
  it('월 달성률: 목표별 min(%,100) 평균', () => {
    const m = monthStat('2026-12', data)
    expect(m.goals[0].pct).toBeCloseTo(110)
    expect(m.goals[1].pct).toBeCloseTo(25)
    expect(m.rate).toBeCloseTo(62.5)
    expect(m.workoutDays).toBe(2)
    expect(m.completed).toBe(1)
  })
  it('연속 기록은 월·연 경계를 넘어 이어짐', () => {
    const days = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-05']
    expect(longestStreak(days, data.logs)).toBe(4) // 12/30 ~ 1/2 (메모만 있는 날 포함)
    expect(currentStreak('2027-01-02', data.logs)).toBe(4)
    expect(currentStreak('2027-01-06', data.logs)).toBe(1)
  })
  it('연간 KPI', () => {
    const y = yearStat(2027, data)
    expect(y.workoutDays).toBe(3)
    expect(y.avgRate).toBeCloseTo(100)
    expect(y.completedGoals).toBe(1)
    expect(y.longestStreak).toBe(2) // 연도 안에서: 1/1~1/2
  })
})
