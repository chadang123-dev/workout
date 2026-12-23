import { lazy, Suspense, useEffect, useState } from 'react'
import { HomePage } from './pages/HomePage'
import { GoalsPage } from './pages/GoalsPage'
import { SettingsPage } from './pages/SettingsPage'
import { useWorkout } from './store/workout'
import { judgeMonth } from './lib/pace'
import { monthTotals, isWorkoutDay } from './lib/stats'
import { notifyOncePerDay } from './lib/notify'
import { todayStr } from './lib/dates'
import { mottoOf } from './lib/emoji'

const YearPage = lazy(() => import('./pages/YearPage').then((m) => ({ default: m.YearPage })))

const TABS = [
  { id: 'home', label: '기록', icon: '🏃' },
  { id: 'goals', label: '목표', icon: '🎯' },
  { id: 'year', label: '1년 성과', icon: '🏆' },
  { id: 'settings', label: '설정', icon: '⚙️' },
] as const
type Tab = (typeof TABS)[number]['id']
const readHash = (): Tab => {
  const h = location.hash.slice(1) as Tab
  return TABS.some((t) => t.id === h) ? h : 'home'
}

export default function App() {
  const [tab, setTab] = useState<Tab>(readHash)
  const [today, setToday] = useState(todayStr)
  const [selected, setSelected] = useState(today)
  const [calMonth, setCalMonth] = useState(today.slice(0, 7))
  const [goalMonth, setGoalMonth] = useState(today.slice(0, 7))
  const notify = useWorkout((s) => s.settings.notify)

  useEffect(() => {
    const onHash = () => setTab(readHash())
    // 자정이 지나 다시 열면 '오늘'을 갱신
    const onVis = () => {
      if (document.visibilityState !== 'visible') return
      const t = todayStr()
      setToday((prev) => {
        if (prev !== t) {
          setSelected(t)
          setCalMonth(t.slice(0, 7))
        }
        return t
      })
    }
    window.addEventListener('hashchange', onHash)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('hashchange', onHash)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  // 일일 알림: 오늘 아직 기록이 없으면 가장 급한 목표 안내 (하루 한 번)
  useEffect(() => {
    if (!notify) return
    const s = useWorkout.getState()
    if (isWorkoutDay(s.logs[today])) return
    const m = today.slice(0, 7)
    const goals = s.goals[m] ?? []
    if (!goals.length) return
    const top = judgeMonth(m, goals, s.logs, today, s.settings.warnDays, monthTotals(m, goals, s.logs))[0]
    notifyOncePerDay(today, top ? top.text : '오늘 운동 기록을 남겨 보세요!')
  }, [notify, today])

  const go = (t: Tab) => {
    location.hash = t
    setTab(t)
    window.scrollTo({ top: 0 })
  }
  const openDay = (d: string) => {
    setSelected(d)
    setCalMonth(d.slice(0, 7))
    go('home')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg">
      <header className="sticky top-0 z-20 bg-[#0b0f17]/90 px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
        {tab === 'home' ? (
          <div>
            <h1 className="text-lg font-extrabold">🏃 운동 기록</h1>
            <p className="text-xs font-medium text-emerald-300/80">{mottoOf(today)}</p>
          </div>
        ) : (
          <h1 className="text-lg font-extrabold">
            {TABS.find((t) => t.id === tab)?.icon} {TABS.find((t) => t.id === tab)?.label}
          </h1>
        )}
      </header>
      <main className="px-4 pb-28 pt-2">
        {tab === 'home' && (
          <HomePage today={today} selected={selected} setSelected={setSelected} calMonth={calMonth} setCalMonth={setCalMonth} goToGoals={() => go('goals')} />
        )}
        {tab === 'goals' && <GoalsPage month={goalMonth} setMonth={setGoalMonth} today={today} />}
        {tab === 'year' && (
          <Suspense fallback={<div className="card text-sm text-slate-400">불러오는 중…</div>}>
            <YearPage today={today} openDay={openDay} />
          </Suspense>
        )}
        {tab === 'settings' && <SettingsPage />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-800 bg-[#0b0f17]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${tab === t.id ? 'text-emerald-300' : 'text-slate-500'}`}
            >
              <span className={`text-xl leading-none transition ${tab === t.id ? 'scale-110 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'opacity-50 grayscale'}`}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
