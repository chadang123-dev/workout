const p2 = (n: number) => String(n).padStart(2, '0')

export const ymd = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const ym = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}`
export const todayStr = () => ymd(new Date())

export function parseYmd(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d || 1)
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  return ym(new Date(y, m - 1 + delta, 1))
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return `${y}년 ${m}월`
}

export function addDays(s: string, n: number): string {
  const d = parseYmd(s)
  return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n))
}

/** 그달의 날짜 문자열 목록 */
export function monthDays(month: string): string[] {
  return Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${p2(i + 1)}`)
}

/** 단위로 출석형 여부 추정 */
export function guessDaily(unit: string): boolean {
  return /^(일|회|번|출석|day|days)$/i.test(unit.trim())
}
