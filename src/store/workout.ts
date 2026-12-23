import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Goal, Settings, WorkoutData } from '../lib/types'
import { DEFAULT_SETTINGS, emptyData, newId } from '../lib/defaults'
import { shiftMonth } from '../lib/dates'
import { sampleData } from '../lib/sample'

interface Actions {
  addGoal: (month: string, g: Omit<Goal, 'id'>) => void
  updateGoal: (month: string, id: string, patch: Partial<Goal>) => void
  removeGoal: (month: string, id: string) => void
  /** 지난달 목표를 그대로 복사 (같은 id). 복사한 개수를 돌려줌 */
  copyPrevMonth: (month: string) => number
  /** 그날 값 설정 (0이면 지움) */
  setValue: (date: string, goalId: string, value: number) => void
  setMemo: (date: string, memo: string) => void
  updateSettings: (p: Partial<Settings>) => void
  replaceAll: (d: WorkoutData) => void
  loadSample: () => void
  resetAll: () => void
}

export type Store = WorkoutData & Actions

const round = (n: number) => Math.round(n * 100) / 100

/** 저장 데이터와 합치기: 새로 생긴 설정 항목은 기본값으로 (하위 호환) */
export function mergePersisted(persisted: unknown, current: Store): Store {
  const p = (persisted ?? {}) as Partial<WorkoutData>
  return { ...current, ...p, goals: p.goals ?? {}, logs: p.logs ?? {}, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } }
}

export const useWorkout = create<Store>()(
  persist(
    (set, get) => ({
      ...emptyData(),

      addGoal: (month, g) => set((s) => ({ goals: { ...s.goals, [month]: [...(s.goals[month] ?? []), { ...g, id: newId() }] } })),

      updateGoal: (month, id, patch) =>
        set((s) => ({ goals: { ...s.goals, [month]: (s.goals[month] ?? []).map((g) => (g.id === id ? { ...g, ...patch } : g)) } })),

      removeGoal: (month, id) => set((s) => ({ goals: { ...s.goals, [month]: (s.goals[month] ?? []).filter((g) => g.id !== id) } })),

      copyPrevMonth: (month) => {
        const prev = get().goals[shiftMonth(month, -1)] ?? []
        const cur = get().goals[month] ?? []
        const add = prev.filter((p) => !cur.some((c) => c.id === p.id)).map((g) => ({ ...g }))
        if (add.length) set((s) => ({ goals: { ...s.goals, [month]: [...cur, ...add] } }))
        return add.length
      },

      setValue: (date, goalId, value) =>
        set((s) => {
          const log = s.logs[date] ?? { v: {} }
          const v = { ...log.v }
          if (value > 0) v[goalId] = round(value)
          else delete v[goalId]
          const next = { ...log, v }
          const logs = { ...s.logs }
          if (Object.keys(v).length === 0 && !next.memo) delete logs[date]
          else logs[date] = next
          return { logs }
        }),

      setMemo: (date, memo) =>
        set((s) => {
          const log = s.logs[date] ?? { v: {} }
          const next = { ...log, memo: memo || undefined }
          const logs = { ...s.logs }
          if (Object.keys(next.v).length === 0 && !next.memo) delete logs[date]
          else logs[date] = next
          return { logs }
        }),

      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      replaceAll: (d) => set(() => ({ ...d })),
      loadSample: () => set(() => sampleData()),
      resetAll: () => set(() => emptyData()),
    }),
    {
      name: 'workout-v1',
      version: 1,
      merge: mergePersisted,
      partialize: (s) => ({ goals: s.goals, logs: s.logs, settings: s.settings }),
    },
  ),
)

export const pickData = (s: Store): WorkoutData => ({ goals: s.goals, logs: s.logs, settings: s.settings })
