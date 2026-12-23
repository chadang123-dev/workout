import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useWorkout } from '../store/workout'
import { yearStat, type MonthStat } from '../lib/stats'
import { Section, Stat, Progress } from '../components/ui'
import { Heatmap } from '../components/Heatmap'
import { Modal } from '../components/Modal'
import { fmt } from '../lib/num'
import { goalEmoji, medal } from '../lib/emoji'
import { monthLabel, parseYmd } from '../lib/dates'

const axis = { fontSize: 11, fill: '#64748b' }
const tip = { borderRadius: 12, border: '1px solid #334155', background: '#0f172a', color: '#e2e8f0', fontSize: 12 }

export function YearPage({ today, openDay }: { today: string; openDay: (d: string) => void }) {
  const goals = useWorkout((s) => s.goals)
  const logs = useWorkout((s) => s.logs)
  const settings = useWorkout((s) => s.settings)
  const data = useMemo(() => ({ goals, logs, settings }), [goals, logs, settings])
  const [year, setYear] = useState(Number(today.slice(0, 4)))
  const [detail, setDetail] = useState<MonthStat | null>(null)
  const ys = useMemo(() => yearStat(year, data), [year, data])
  const chart = ys.months.map((m, i) => ({ name: `${i + 1}`, rate: m.rate === null ? 0 : Math.round(m.rate), days: m.workoutDays, has: m.rate !== null, m }))
  const thisYear = Number(today.slice(0, 4))

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between p-3">
        <button className="btn-ghost h-10 w-10 p-0" onClick={() => setYear(year - 1)} aria-label="이전 해">
          ◀
        </button>
        <div className="text-lg font-extrabold">{year}년 성과</div>
        <button className="btn-ghost h-10 w-10 p-0" onClick={() => setYear(year + 1)} disabled={year >= thisYear} aria-label="다음 해">
          ▶
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat emoji="📅" label="총 운동 일수" value={`${ys.workoutDays}일`} sub={year === thisYear ? `올해 ${dayOfYear(today)}일 중` : undefined} />
        <Stat emoji="🎯" label="월평균 달성률" value={ys.avgRate === null ? '-' : `${fmt(ys.avgRate, 0)}%`} sub="목표 있던 달 평균" />
        <Stat emoji="🏅" label="달성 완료 목표" value={`${ys.completedGoals}개`} sub="월별 목표 100% 달성 합계" />
        <Stat emoji="🔥" label="최장 연속 운동" value={`${ys.longestStreak}일`} sub="스트릭" />
      </div>

      <Section title="📊 월별 달성률 (%)" right={<span className="text-xs text-slate-500">막대를 누르면 상세</span>}>
        <div className="h-48">
          <ResponsiveContainer>
            <BarChart data={chart} margin={{ top: 16, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#1e293b" />
              <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={axis} axisLine={false} tickLine={false} domain={[0, 100]} ticks={[0, 50, 100]} />
              <Tooltip labelFormatter={(l) => `${l}월`} contentStyle={tip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} formatter={(v) => [`${v}%`, '달성률']} />
              <Bar dataKey="rate" radius={[4, 4, 0, 0]} isAnimationActive={false} onClick={(d) => (d as unknown as { has: boolean; m: MonthStat }).has && setDetail((d as unknown as { m: MonthStat }).m)} className="cursor-pointer">
                {chart.map((c) => (
                  <Cell key={c.name} fill={c.rate >= 100 ? '#60a5fa' : 'var(--series-1)'} />
                ))}
                <LabelList dataKey="rate" position="top" fontSize={10} fill="#94a3b8" formatter={(v) => (Number(v) > 0 ? v : '')} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      <Section title="🗓️ 월별 운동 일수">
        <div className="h-40">
          <ResponsiveContainer>
            <BarChart data={chart} margin={{ top: 16, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#1e293b" />
              <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} interval={0} />
              <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip labelFormatter={(l) => `${l}월`} contentStyle={tip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} formatter={(v) => [`${v}일`, '운동 일수']} />
              <Bar dataKey="days" fill="var(--series-2)" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="days" position="top" fontSize={10} fill="#94a3b8" formatter={(v) => (Number(v) > 0 ? v : '')} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      <Section title={`🌱 ${year}년 운동 잔디`} right={<span className="text-xs text-slate-500">칸을 누르면 그날 기록</span>}>
        <Heatmap year={year} logs={data.logs} today={today} onPick={openDay} />
      </Section>

      <Section title="🏅 월별 메달 · 상세">
        <div className="grid grid-cols-4 gap-2">
          {ys.months.map((m, i) => (
            <button
              key={m.month}
              disabled={m.rate === null}
              onClick={() => setDetail(m)}
              className={`rounded-xl p-2 text-center ring-1 ${m.rate === null ? 'text-slate-600 ring-slate-800' : m.rate >= 100 ? 'bg-blue-500/15 ring-blue-500/40' : 'bg-emerald-500/10 ring-emerald-500/20'}`}
            >
              <div className="text-xs font-semibold">{i + 1}월</div>
              <div className="text-sm font-bold tabular-nums">{m.rate === null ? '-' : `${fmt(m.rate, 0)}%`}</div>
              <div className="h-4 text-sm leading-4">{medal(m.rate)}</div>
            </button>
          ))}
        </div>
      </Section>

      {detail && (
        <Modal title={`${monthLabel(detail.month)} 상세`} onClose={() => setDetail(null)}>
          <p className="mb-3 text-sm text-slate-400">
            달성률 {detail.rate === null ? '-' : `${fmt(detail.rate, 0)}%`} · 운동 {detail.workoutDays}일 · 완료 {detail.completed}/{detail.goals.length}
          </p>
          <ul className="space-y-3">
            {detail.goals.map((g) => (
              <li key={g.goal.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <b>
                    {goalEmoji(g.goal)} {g.goal.name}
                  </b>
                  <span className="tabular-nums text-slate-300">
                    {fmt(g.total)} / {fmt(g.goal.target)}
                    {g.goal.unit} ({fmt(g.pct, 0)}%)
                  </span>
                </div>
                <Progress pct={g.pct} tone={g.pct >= 100 ? 'blue' : 'green'} />
              </li>
            ))}
          </ul>
          <button className="btn-ghost mt-4 w-full" onClick={() => setDetail(null)}>
            닫기
          </button>
        </Modal>
      )}
    </div>
  )
}

function dayOfYear(today: string): number {
  const d = parseYmd(today)
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86_400_000) + 1
}
