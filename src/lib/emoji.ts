import type { Goal } from './types'

/** 목표명 키워드 → 이모지 (먼저 맞는 것) */
const RULES: [RegExp, string][] = [
  [/러닝|달리|조깅|run|jog|마라톤/i, '🏃'],
  [/헬스|gym|웨이트|근력|벤치|데드/i, '🏋️'],
  [/스트레칭|요가|필라테스|코어|명상|yoga/i, '🧘'],
  [/계단|stair/i, '🪜'],
  [/수영|swim/i, '🏊'],
  [/자전거|사이클|bike|라이딩|스피닝/i, '🚴'],
  [/걷기|걸음|산책|만보|walk|step/i, '🚶'],
  [/등산|하이킹|hike|트레킹/i, '🥾'],
  [/줄넘기|점프/i, '🤸'],
  [/축구|풋살/i, '⚽'],
  [/농구/i, '🏀'],
  [/테니스|배드민턴|탁구/i, '🎾'],
  [/골프/i, '⛳'],
  [/푸시업|팔굽|턱걸이|풀업|push|pull/i, '💪'],
  [/스쿼트|런지|하체|squat/i, '🦵'],
  [/복싱|킥복싱|주짓수|태권|격투/i, '🥊'],
  [/클라이밍|암벽/i, '🧗'],
  [/스키|보드/i, '🏂'],
  [/물|수분|water/i, '💧'],
  [/잠|수면|sleep/i, '😴'],
]

export const EMOJI_CHOICES = ['🏃', '🏋️', '🧘', '🪜', '🏊', '🚴', '🚶', '🥾', '🤸', '⚽', '🏀', '🎾', '⛳', '💪', '🦵', '🥊', '🧗', '🏂', '💧', '🔥']

export function guessEmoji(name: string): string {
  return RULES.find(([re]) => re.test(name))?.[1] ?? '🔥'
}

export const goalEmoji = (g: Goal) => g.emoji || guessEmoji(g.name)

/** 진행률에 따른 기분 이모지 */
export function moodEmoji(pct: number): string {
  if (pct >= 100) return '🏆'
  if (pct >= 70) return '🔥'
  if (pct >= 30) return '😤'
  if (pct > 0) return '🌱'
  return '😴'
}

/** 월 달성률 메달 */
export function medal(rate: number | null): string {
  if (rate === null) return ''
  if (rate >= 100) return '🥇'
  if (rate >= 80) return '🥈'
  if (rate >= 60) return '🥉'
  return ''
}

export const CHEERS = ['💪', '🔥', '⚡', '👏', '🎉', '🙌', '😎', '🚀']
export const cheer = () => CHEERS[Math.floor(Math.random() * CHEERS.length)]

const MOTTOS = ['오늘도 한 걸음 🚶', '땀은 배신하지 않아 💦', '어제의 나를 이기자 🥊', '조금씩, 꾸준히 🐢', '움직이면 기분도 UP ⚡', '오늘 운동 = 내일의 나 🦾']
export const mottoOf = (date: string) => MOTTOS[Number(date.slice(8)) % MOTTOS.length]
