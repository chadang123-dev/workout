const UNIT: Record<string, number> = { 억: 1e8, 만: 1e4, 천: 1e3 }

/** "1,234", "3.5", "2만" 같은 입력을 숫자로. 해석할 수 없으면 null */
export function parseAmount(raw: string): number | null {
  const s = raw.replace(/[,\s]/g, '').trim()
  if (s === '') return 0
  if (/[억만천]/.test(s)) {
    const re = /(\d+(?:\.\d+)?)([억만천]?)/g
    let total = 0
    let consumed = ''
    let m: RegExpExecArray | null
    while ((m = re.exec(s)) !== null) {
      total += parseFloat(m[1]) * (m[2] ? UNIT[m[2]] : 1)
      consumed += m[0]
    }
    return consumed === s ? total : null
  }
  if (!/^\d*\.?\d*$/.test(s) || s === '.') return null
  return parseFloat(s)
}

/** 소수는 최대 1자리, 천 단위 콤마 */
export function fmt(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '0'
  return n.toLocaleString('ko-KR', { maximumFractionDigits: digits })
}
