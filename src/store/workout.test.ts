import { beforeEach, describe, expect, it } from 'vitest'
import { mergePersisted, useWorkout } from './workout'
import { exportText, importJson, importText } from '../lib/backup'
import { sampleData } from '../lib/sample'

describe('store', () => {
  beforeEach(() => useWorkout.getState().resetAll())
  it('기록 추가·삭제, 빈 날은 지움', () => {
    const s = useWorkout.getState()
    s.setValue('2027-01-03', 'a', 3.25)
    expect(useWorkout.getState().logs['2027-01-03'].v.a).toBe(3.25)
    s.setValue('2027-01-03', 'a', 0)
    expect(useWorkout.getState().logs['2027-01-03']).toBeUndefined()
    s.setMemo('2027-01-04', '수영')
    expect(useWorkout.getState().logs['2027-01-04'].memo).toBe('수영')
  })
  it('지난달 목표 불러오기: 같은 id, 중복 없음', () => {
    const s = useWorkout.getState()
    s.addGoal('2026-12', { name: '러닝', target: 50, unit: 'km', daily: false })
    expect(s.copyPrevMonth('2027-01')).toBe(1)
    expect(useWorkout.getState().copyPrevMonth('2027-01')).toBe(0)
    const st = useWorkout.getState()
    expect(st.goals['2027-01'][0].id).toBe(st.goals['2026-12'][0].id)
  })
  it('예전 데이터(설정 일부 없음)도 기본값으로 채움', () => {
    const m = mergePersisted({ goals: { '2027-01': [] }, settings: { notify: true } }, useWorkout.getState())
    expect(m.settings.warnDays).toBe(7)
    expect(m.settings.notify).toBe(true)
    expect(m.logs).toEqual({})
  })
})

describe('백업', () => {
  it('텍스트 왕복', () => {
    const d = sampleData('2027-03-15')
    const back = importText(`메모\n${exportText(d)}`)
    expect(Object.keys(back.logs).length).toBe(Object.keys(d.logs).length)
    expect(back.goals['2027-03'][0].name).toBe('러닝')
  })
  it('잘못된 입력', () => {
    expect(() => importText('hello')).toThrow()
    expect(() => importJson('{"app":"x","data":{}}')).toThrow()
  })
})
