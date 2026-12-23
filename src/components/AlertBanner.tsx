import { useState } from 'react'
import type { Alert, Level } from '../lib/pace'

export const LEVEL_STYLE: Record<Level, string> = {
  urgent: 'bg-rose-50 text-rose-900 ring-rose-200',
  impossible: 'bg-orange-50 text-orange-900 ring-orange-200',
  warn: 'bg-amber-50 text-amber-900 ring-amber-200',
  good: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
  done: 'bg-blue-50 text-blue-900 ring-blue-200',
}

/** 가장 급한 알럿 1개를 크게, 나머지는 펼쳐 보기 */
export function AlertBanner({ alerts, daysLeft }: { alerts: Alert[]; daysLeft: number }) {
  const [open, setOpen] = useState(false)
  if (alerts.length === 0) return null
  const [top, ...rest] = alerts
  const allDone = alerts.every((a) => a.level === 'done')
  return (
    <section aria-label="이번 달 페이스 알림" className="space-y-2">
      <div className={`rounded-2xl p-4 ring-1 ${LEVEL_STYLE[allDone ? 'done' : top.level]}`}>
        <div className="mb-1 text-xs font-semibold opacity-70">이번 달 {daysLeft}일 남음 (오늘 포함)</div>
        <p className="text-[15px] font-bold leading-snug">{allDone ? '🏆 이번 달 목표를 모두 달성했어요! 정말 멋져요' : top.text}</p>
      </div>
      {rest.length > 0 && (
        <>
          <button className="w-full text-center text-xs font-semibold text-slate-500" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            {open ? '접기 ▲' : `다른 목표 알림 ${rest.length}개 보기 ▼`}
          </button>
          {open && (
            <ul className="space-y-1.5">
              {rest.map((a) => (
                <li key={a.goal.id} className={`rounded-xl px-3 py-2 text-sm font-medium ring-1 ${LEVEL_STYLE[a.level]}`}>
                  {a.text}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
