import type { Settings, WorkoutData } from './types'

export const DEFAULT_SETTINGS: Settings = { warnDays: 7, notify: false }

export const emptyData = (): WorkoutData => ({ goals: {}, logs: {}, settings: { ...DEFAULT_SETTINGS } })

export const newId = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3)
export const EMPTY: never[] = []
