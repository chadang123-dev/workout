export interface Goal {
  id: string
  name: string
  target: number
  unit: string
  /** 출석형: 하루에 1번까지만 (일/회/번 단위) */
  daily: boolean
  /** 카드에 보일 이모지 (없으면 목표명으로 자동) */
  emoji?: string
}

export interface DayLog {
  /** 목표 id → 그날 실적 */
  v: Record<string, number>
  memo?: string
}

export interface Settings {
  /** 월말 경고 시작: 남은 일수 이하 */
  warnDays: number
  notify: boolean
}

export interface WorkoutData {
  /** 'YYYY-MM' → 그달 목표 */
  goals: Record<string, Goal[]>
  /** 'YYYY-MM-DD' → 그날 기록 */
  logs: Record<string, DayLog>
  settings: Settings
}
