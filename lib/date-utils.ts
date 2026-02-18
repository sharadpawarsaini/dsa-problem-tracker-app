import { differenceInDays, startOfDay, endOfDay, startOfWeek, endOfWeek, format, subWeeks } from 'date-fns'
import type { Problem } from './revision-utils'

// Get current streak (consecutive days with problems solved)
export function getCurrentStreak(problems: Problem[]): number {
  if (problems.length === 0) return 0

  const sortedProblems = [...problems].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const problem of sortedProblems) {
    const problemDate = new Date(problem.date)
    problemDate.setHours(0, 0, 0, 0)
    
    const diff = differenceInDays(currentDate, problemDate)
    
    if (diff === streak) {
      streak++
    } else {
      break
    }
  }

  return streak
}

// Get problems solved in a specific date range
export function getProblemsInDateRange(
  problems: Problem[],
  startDate: Date,
  endDate: Date
): Problem[] {
  return problems.filter((problem) => {
    const date = new Date(problem.date)
    return date >= startDate && date <= endDate
  })
}

// Get week data for chart (Mon-Sun)
export function getWeekData(problems: Problem[], weeksBack: number = 0) {
  const today = new Date()
  const weekStart = startOfWeek(subWeeks(today, weeksBack), { weekStartsOn: 1 })
  const weekEnd = endOfWeek(subWeeks(today, weeksBack), { weekStartsOn: 1 })

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const data = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + i)
    
    const dayProblems = getProblemsInDateRange(
      problems,
      startOfDay(date),
      endOfDay(date)
    )

    data.push({
      day: days[i],
      date: format(date, 'MMM d'),
      count: dayProblems.length,
      fullDate: date.toISOString(),
    })
  }

  return data
}

// Format date for display
export function formatProblemDate(date: string): string {
  return format(new Date(date), 'MMM d, yyyy')
}

// Get week label (e.g., "Feb 10 - Feb 16" or "This Week")
export function getWeekLabel(weeksBack: number = 0): string {
  const today = new Date()
  const weekStart = startOfWeek(subWeeks(today, weeksBack), { weekStartsOn: 1 })
  const weekEnd = endOfWeek(subWeeks(today, weeksBack), { weekStartsOn: 1 })

  if (weeksBack === 0) {
    return 'This Week'
  }

  return `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')}`
}

// Get days until next revision
export function getDaysUntilRevision(nextRevisionDate: string | null): number | null {
  if (!nextRevisionDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(nextRevisionDate)
  dueDate.setHours(0, 0, 0, 0)
  const diff = differenceInDays(dueDate, today)
  return diff >= 0 ? diff : 0
}

// Format time taken (e.g., "45 min" or "1h 30min")
export function formatTimeTaken(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}
