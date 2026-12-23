const KEY = 'workout-last-notified'

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window

export async function requestPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.requestPermission()
}

/** 앱을 열 때 하루 한 번만 */
export function notifyOncePerDay(today: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  if (localStorage.getItem(KEY) === today) return
  localStorage.setItem(KEY, today)
  try {
    new Notification('🏃 오늘의 운동', { body, tag: 'workout' })
  } catch {
    navigator.serviceWorker?.ready.then((r) => r.showNotification('🏃 오늘의 운동', { body, tag: 'workout' }))
  }
}
