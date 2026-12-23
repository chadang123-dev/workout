import { describe, expect, it } from 'vitest'
import { judge } from './pace'
import type { Goal } from './types'

const G = (p: Partial<Goal>): Goal => ({ id: 'g', name: '헬스장', target: 15, unit: '회', daily: true, ...p })
const base = { month: '2027-01', warnDays: 7, loggedToday: false } // 1월 = 31일

describe('출석형', () => {
  it('남은 횟수 = 남은 일수 → 긴급, 하루도 안 쉬고', () => {
    const a = judge({ ...base, goal: G({}), total: 10, day: 27 }) // L=5, R=5
    expect(a.level).toBe('urgent')
    expect(a.text).toContain('남은 5일 동안 오늘부터 하루도 안 쉬고')
  })
  it('오늘 이미 했으면 가용 일수는 내일부터', () => {
    const a = judge({ ...base, goal: G({}), total: 11, day: 27, loggedToday: true }) // A=4, R=4
    expect(a.level).toBe('urgent')
    expect(a.text).toContain('남은 4일 동안 내일부터')
  })
  it('여유 하루 → 긴급(쉴 수 있는 날 하루)', () => {
    const a = judge({ ...base, goal: G({}), total: 11, day: 27 }) // L=5, R=4
    expect(a.level).toBe('urgent')
    expect(a.text).toContain('쉴 수 있는 날은 하루뿐')
  })
  it('물리적으로 불가능 → 최대 % 응원', () => {
    const a = judge({ ...base, goal: G({ target: 20 }), total: 10, day: 27 }) // A=5 → 15/20
    expect(a.level).toBe('impossible')
    expect(a.text).toContain('최대 75%까지')
  })
  it('월말 7일 이하 + 70% 미만 → 주의', () => {
    const a = judge({ ...base, goal: G({ target: 10 }), total: 5, day: 26 }) // L=6, R=5 (여유 1 → 긴급 아님? R>=A-1 → 5>=5 긴급)
    expect(a.level).toBe('urgent')
    const b = judge({ ...base, goal: G({ target: 10 }), total: 3, day: 25 }) // L=7, R=7 → 긴급(R=A)
    expect(b.level).toBe('urgent')
    const c = judge({ ...base, goal: G({ target: 10 }), total: 6, day: 25 }) // L=7, R=4, 60% → 주의
    expect(c.level).toBe('warn')
    expect(c.text).toContain('7일밖에')
    expect(c.text).toContain('4회 더')
  })
  it('달성 완료', () => {
    expect(judge({ ...base, goal: G({}), total: 15, day: 20 }).level).toBe('done')
  })
  it('양호', () => {
    const a = judge({ ...base, goal: G({ target: 12 }), total: 5, day: 10 })
    expect(a.level).toBe('good')
  })
})

describe('수치형', () => {
  const run = G({ name: '러닝', target: 50, unit: 'km', daily: false })
  it('필요 일평균이 계획의 1.5배 이상 → 긴급 문구', () => {
    const a = judge({ ...base, goal: run, total: 32, day: 26 }) // L=6, R=18, need 3.0 vs plan 1.61
    expect(a.level).toBe('urgent')
    expect(a.text).toBe('🔥 [러닝] 목표까지 18km 남음 — 남은 6일간 하루 평균 3km씩 해야 달성!')
  })
  it('양호면 월말 예상', () => {
    const a = judge({ ...base, goal: run, total: 20, day: 10 }) // 2km/일 → 62km
    expect(a.level).toBe('good')
    expect(a.text).toContain('62km')
  })
  it('월말 주의 (긴급은 아님)', () => {
    const a = judge({ ...base, goal: run, total: 34, day: 25 }) // L=7, R=16, need 2.29 < 2.42, 68%
    expect(a.level).toBe('warn')
  })
})
