export const MIN_TIMER_SECONDS = 15
export const MAX_TIMER_SECONDS = 3600

export function parseTimerInput(value: string): number | null {
  const input = value.trim().toLowerCase()
  let seconds: number
  const clockValue = /^(\d{1,2}):([0-5]\d)$/.exec(input)
  const minuteValue = /^(\d+(?:\.\d+)?)\s*m(?:in(?:ute)?s?)?$/.exec(input)
  const secondValue = /^(\d+)\s*s(?:ec(?:ond)?s?)?$/.exec(input)

  if (clockValue) {
    seconds = Number(clockValue[1]) * 60 + Number(clockValue[2])
  } else if (minuteValue) {
    seconds = Number(minuteValue[1]) * 60
  } else if (secondValue) {
    seconds = Number(secondValue[1])
  } else if (/^\d+$/.test(input)) {
    seconds = Number(input)
  } else {
    return null
  }

  if (!Number.isFinite(seconds)) return null
  return Math.min(
    MAX_TIMER_SECONDS,
    Math.max(MIN_TIMER_SECONDS, Math.round(seconds)),
  )
}

export function formatTimerDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  if (remainder === 0) return `${minutes}m`
  if (minutes === 0) return `${remainder}s`
  return `${minutes}:${String(remainder).padStart(2, '0')}`
}

export function formatTimerInput(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${minutes}:${String(remainder).padStart(2, '0')}`
}
