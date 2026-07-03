import { format, parseISO } from 'date-fns'

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy') {
  const value = typeof date === 'string' ? parseISO(date) : date
  return format(value, pattern)
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`
}

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const
