import { useEffect, useRef } from 'react'
import type { DayLog } from '../lib/types'
import { addDays, parseYmd } from '../lib/dates'

const COLORS = ['#e9edf2', '#bbf7d0', '#4ade80', '#16a34a', '#14532d']

/** 1년 잔디: 열 = 주, 행 = 요일. 색 농도 = 그날 채운 목표 수(메모만 있으면 1단계) */
export function Heatmap({ year, logs, today, onPick }: { year: number; logs: Record<string, DayLog>; today: string; onPick: (d: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const first = `${year}-01-01`
  const start = addDays(first, -parseYmd(first).getDay())
  const weeks: string[][] = []
  for (let d = start; d <= `${year}-12-31`; d = addDays(d, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(d, i)))
  const level = (d: string) => {
    const l = logs[d]
    if (!l) return 0
    const n = Object.values(l.v).filter((x) => x > 0).length
    return n === 0 ? (l.memo ? 1 : 0) : Math.min(4, n)
  }
  useEffect(() => {
    // 이번 주가 보이도록 오른쪽으로 스크롤
    const el = ref.current
    if (el && today.startsWith(String(year))) el.scrollLeft = el.scrollWidth
  }, [year, today])
  return (
    <div>
      <div ref={ref} className="overflow-x-auto pb-1">
        <div className="flex gap-[3px]" style={{ width: weeks.length * 15 }}>
          {weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {w.map((d) => {
                const inYear = d.startsWith(String(year))
                const lv = inYear && d <= today ? level(d) : 0
                return (
                  <button
                    key={d}
                    disabled={!inYear || d > today}
                    title={`${d}${lv ? ' 운동함' : ''}`}
                    aria-label={`${d}${lv ? ' 운동함' : ''}`}
                    onClick={() => onPick(d)}
                    className="h-3 w-3 rounded-[3px]"
                    style={{ background: inYear ? (d > today ? '#f4f6f8' : COLORS[lv]) : 'transparent' }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-slate-400">
        적음
        {COLORS.map((c) => (
          <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: c }} />
        ))}
        많음
      </div>
    </div>
  )
}

