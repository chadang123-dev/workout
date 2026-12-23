import type { WorkoutData } from './types'
import { DEFAULT_SETTINGS } from './defaults'
import { todayStr } from './dates'

export const APP_ID = 'simple-workout'
export const SCHEMA_VERSION = 1
const TEXT_PREFIX = 'WKT1:'
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export const exportJson = (data: WorkoutData) =>
  JSON.stringify({ app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2)

export const backupFilename = () => `workout-backup-${todayStr()}.json`

export function importJson(text: string): WorkoutData {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('JSON을 읽을 수 없어요.')
  }
  if (!isObj(parsed) || parsed.app !== APP_ID || !isObj(parsed.data)) throw new Error('이 앱에서 만든 백업이 아니에요.')
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > SCHEMA_VERSION) throw new Error('더 새로운 버전 앱의 백업이에요.')
  const d = parsed.data
  return {
    goals: isObj(d.goals) ? (d.goals as WorkoutData['goals']) : {},
    logs: isObj(d.logs) ? (d.logs as WorkoutData['logs']) : {},
    settings: { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? d.settings : {}) },
  }
}

export function exportText(data: WorkoutData): string {
  const bytes = new TextEncoder().encode(exportJson(data))
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return TEXT_PREFIX + btoa(bin)
}

export function importText(text: string): WorkoutData {
  const s = text.trim()
  if (s.startsWith('{')) return importJson(s)
  const i = s.indexOf(TEXT_PREFIX)
  if (i < 0) throw new Error('백업 텍스트가 아니에요. "WKT1:"로 시작하는 텍스트 전체를 붙여넣어 주세요.')
  let json: string
  try {
    const bin = atob(s.slice(i + TEXT_PREFIX.length).replace(/\s+/g, ''))
    json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
  } catch {
    throw new Error('백업 텍스트가 잘렸거나 손상됐어요. 처음부터 끝까지 전부 복사해 주세요.')
  }
  return importJson(json)
}

export function downloadText(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
