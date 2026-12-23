import type { DayLog, Goal } from './types'
import { daysInMonth } from './dates'
import { fmt } from './num'

export type Level = 'urgent' | 'impossible' | 'warn' | 'good' | 'done'

export interface Alert {
  goal: Goal
  level: Level
  text: string
  total: number
  pct: number
  remaining: number
}

/** 심각도 순서 (작을수록 위) */
export const LEVEL_ORDER: Record<Level, number> = { urgent: 0, impossible: 1, warn: 2, good: 3, done: 4 }

export interface PaceInput {
  goal: Goal
  /** 이번 달 합계 */
  total: number
  /** 오늘 날짜 (1~말일) */
  day: number
  month: string
  /** 오늘 이 목표를 이미 기록했는지 */
  loggedToday: boolean
  warnDays: number
}

/**
 * 목표 하나의 월말 페이스 판정.
 * L = 남은 일수(오늘 포함), A = 가용 일수(출석형이고 오늘 이미 했으면 L-1), R = 남은 양.
 */
export function judge({ goal, total, day, month, loggedToday, warnDays }: PaceInput): Alert {
  const last = daysInMonth(month)
  const L = last - day + 1
  const A = goal.daily && loggedToday ? L - 1 : L
  const R = goal.target - total
  const pct = goal.target > 0 ? (total / goal.target) * 100 : 0
  const base = { goal, total, pct, remaining: Math.max(0, R) }
  const n = `[${goal.name}]`
  const u = goal.unit

  if (R <= 0) return { ...base, level: 'done', text: `🎉 ${n} 목표 달성! ${fmt(total)}${u} / ${fmt(goal.target)}${u}` }

  if (goal.daily) {
    if (R > A) {
      const max = Math.min(100, ((total + A) / goal.target) * 100)
      return {
        ...base,
        level: 'impossible',
        text: A > 0 ? `💪 ${n} 최대 ${fmt(max, 0)}%까지 달성 가능! 남은 ${A}일 끝까지 완주해 봐요` : `💪 ${n} 이번 달은 ${fmt(pct, 0)}%로 마무리! 다음 달에 더 채워 봐요`,
      }
    }
    if (R >= A - 1) {
      return {
        ...base,
        level: 'urgent',
        text: R === A ? `🔥 ${n} 남은 ${A}일 동안 ${loggedToday ? '내일부터' : '오늘부터'} 하루도 안 쉬고 해야 목표 달성!` : `🔥 ${n} 남은 ${A}일 중 ${R}일은 해야 해요. 쉴 수 있는 날은 하루뿐!`,
      }
    }
  } else {
    const need = R / L
    const plan = goal.target / last
    if (need >= plan * 1.5) {
      return { ...base, level: 'urgent', text: `🔥 ${n} 목표까지 ${fmt(R)}${u} 남음 — 남은 ${L}일간 하루 평균 ${fmt(need)}${u}씩 해야 달성!` }
    }
  }

  if (L <= warnDays && pct < 70) {
    return { ...base, level: 'warn', text: `⏰ 이번 달이 ${L}일밖에 안 남았어요! ${n} ${fmt(R)}${u} 더 채우면 목표 달성입니다.` }
  }

  // 양호: 지난 날짜 일평균으로 월말 예상
  const elapsed = Math.max(1, loggedToday || !goal.daily ? day : day - 1)
  const projected = goal.daily ? Math.min(last, (total / elapsed) * last) : (total / elapsed) * last
  const projPct = goal.target > 0 ? (projected / goal.target) * 100 : 0
  return {
    ...base,
    level: 'good',
    text:
      total > 0
        ? `👍 ${n} 현재 페이스면 월말 예상 ${fmt(projected)}${u} (${fmt(projPct, 0)}%)`
        : `🌱 ${n} 아직 시작 전 — 하루 평균 ${fmt(R / L)}${u}씩이면 충분해요`,
  }
}

/** 이번 달 모든 목표 판정 (급한 순) */
export function judgeMonth(month: string, goals: Goal[], logs: Record<string, DayLog>, today: string, warnDays: number, totals: Record<string, number>): Alert[] {
  const day = Number(today.slice(8, 10))
  const todayLog = logs[today]
  return goals
    .map((goal) => judge({ goal, total: totals[goal.id] ?? 0, day, month, loggedToday: (todayLog?.v[goal.id] ?? 0) > 0, warnDays }))
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])
}
