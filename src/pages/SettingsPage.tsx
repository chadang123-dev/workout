import { useRef, useState } from 'react'
import { pickData, useWorkout } from '../store/workout'
import { Section } from '../components/ui'
import { Modal } from '../components/Modal'
import { backupFilename, downloadText, exportJson, exportText, importJson, importText } from '../lib/backup'
import { copyText } from '../lib/clipboard'
import { notificationsSupported, requestPermission } from '../lib/notify'
import type { WorkoutData } from '../lib/types'

export function SettingsPage() {
  const settings = useWorkout((s) => s.settings)
  const { updateSettings, replaceAll, loadSample, resetAll } = useWorkout.getState()
  const [msg, setMsg] = useState<string | null>(null)
  const [paste, setPaste] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const restore = (d: WorkoutData) => {
    if (!confirm('지금 데이터를 백업 내용으로 바꿀까요?')) return
    replaceAll(d)
    setMsg(`복원했어요: 기록 ${Object.keys(d.logs).length}일, 목표 ${Object.keys(d.goals).length}개월`)
  }

  return (
    <div className="space-y-4">
      <Section title="알림">
        <label className="block">
          <span className="label">월말 경고 시작 (남은 일수)</span>
          <div className="mt-1 flex items-center gap-3">
            <input
              type="range"
              min={3}
              max={14}
              value={settings.warnDays}
              onChange={(e) => updateSettings({ warnDays: +e.target.value })}
              className="flex-1 accent-emerald-400"
              aria-label="월말 경고 시작"
            />
            <b className="w-14 text-right tabular-nums">D-{settings.warnDays}</b>
          </div>
          <p className="mt-1 text-xs text-slate-400">월말까지 {settings.warnDays}일 이하 남았는데 달성률 70% 미만이면 주황 경고를 띄워요.</p>
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-emerald-400"
            checked={settings.notify}
            disabled={!notificationsSupported()}
            onChange={async (e) => {
              if (!e.target.checked) return updateSettings({ notify: false })
              const p = await requestPermission()
              updateSettings({ notify: p === 'granted' })
              if (p !== 'granted') setMsg('알림 권한이 허용되지 않았어요. 브라우저 설정에서 허용해 주세요.')
            }}
          />
          {notificationsSupported() ? '일일 알림 (앱을 열 때 하루 한 번, 가장 급한 목표 안내)' : '이 브라우저는 알림을 지원하지 않아요'}
        </label>
        <p className="mt-1 text-xs text-slate-400">웹 앱이라 앱을 닫아 두면 알림이 오지 않아요. 홈 화면 상단 배너는 항상 표시돼요.</p>
      </Section>

      <Section title="백업 · 기기 옮기기">
        <div className="rounded-xl bg-emerald-500/15 p-3">
          <div className="text-sm font-semibold text-emerald-200">📱↔💻 텍스트로 옮기기</div>
          <p className="mt-1 text-xs text-emerald-200/80">복사한 텍스트를 카톡 "나와의 채팅"으로 보내고, 다른 기기에서 붙여넣으면 끝.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              className="btn-primary"
              onClick={async () => setMsg((await copyText(exportText(pickData(useWorkout.getState())))) ? '백업 텍스트를 복사했어요.' : '복사에 실패했어요. JSON 내보내기를 써 주세요.')}
            >
              백업 텍스트 복사
            </button>
            <button className="btn-ghost" onClick={() => setPaste('')}>
              텍스트 붙여넣기로 복원
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => downloadText(backupFilename(), exportJson(pickData(useWorkout.getState())), 'application/json')}>
            JSON 내보내기
          </button>
          <button className="btn-ghost" onClick={() => file.current?.click()}>
            JSON 불러오기
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                restore(importJson(await f.text()))
              } catch (err) {
                setMsg((err as Error).message)
              }
            }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">데이터는 이 브라우저에만 저장돼요. 가끔 백업해 두세요.</p>
      </Section>

      <Section title="테스트용">
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => confirm('샘플 데이터로 바꿀까요? 지금 기록은 사라져요.') && (loadSample(), setMsg('샘플 데이터를 불러왔어요.'))}>
            샘플 데이터 불러오기
          </button>
          <button className="btn-ghost text-rose-400" onClick={() => confirm('모든 기록과 목표를 지울까요? 되돌릴 수 없어요.') && (resetAll(), setMsg('초기화했어요.'))}>
            전체 초기화
          </button>
        </div>
      </Section>

      {msg && <p className="text-center text-sm font-semibold text-slate-200">{msg}</p>}

      {paste !== null && (
        <Modal title="텍스트 붙여넣기로 복원" onClose={() => setPaste(null)}>
          <p className="mb-2 text-xs text-slate-400">"WKT1:"로 시작하는 텍스트 전체를 붙여넣으세요. 지금 데이터는 덮어써져요.</p>
          <textarea className="field h-32 w-full text-left font-mono text-xs" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="WKT1:..." aria-label="백업 텍스트" />
          <div className="mt-3 flex gap-2">
            <button
              className="btn-primary flex-1"
              disabled={!paste.trim()}
              onClick={() => {
                try {
                  const d = importText(paste)
                  setPaste(null)
                  restore(d)
                } catch (err) {
                  setMsg((err as Error).message)
                  setPaste(null)
                }
              }}
            >
              복원
            </button>
            <button className="btn-ghost" onClick={() => setPaste(null)}>
              취소
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
