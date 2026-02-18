import { addDays, differenceInMinutes } from 'date-fns'

export interface Problem {
  id: string
  date: string
  topic: string
  problemName: string
  platform: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  pattern: string
  timeTaken: number
  status: 'Solved Alone' | 'With Hint' | 'Saw Solution'
  notes: string
  needsRevision: boolean
  revisionCount: number
  nextRevisionDate: string | null
  solvedDate: string
  lastReviewedDate?: string | null
}

// Determine if a problem needs revision based on initial solve criteria
export function shouldNeedRevision(timeTaken: number, status: string): boolean {
  // If took more than 60 minutes OR didn't solve alone, mark for revision
  return timeTaken > 60 || status !== 'Solved Alone'
}

// Set initial revision date when problem is added
export function getInitialRevisionDate(needsRevision: boolean): string | null {
  if (!needsRevision) return null
  return addDays(new Date(), 3).toISOString()
}

// Update revision date based on revision count (spaced repetition)
export function getNextRevisionDate(revisionCount: number): string | null {
  if (revisionCount === 1) {
    return addDays(new Date(), 7).toISOString()
  } else if (revisionCount === 2) {
    return addDays(new Date(), 14).toISOString()
  }
  // After 3+ revisions, problem is mastered
  return null
}

// Check if a problem is mastered (3+ successful revisions)
export function isMastered(revisionCount: number): boolean {
  return revisionCount >= 3
}

// Check if problem is due for revision today
export function isDueForRevision(nextRevisionDate: string | null): boolean {
  if (!nextRevisionDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(nextRevisionDate)
  dueDate.setHours(0, 0, 0, 0)
  return dueDate <= today
}

// Check if problem is due in the next N days
export function isDueInNextDays(nextRevisionDate: string | null, days: number): boolean {
  if (!nextRevisionDate) return false
  const today = new Date()
  const futureDate = addDays(new Date(), days)
  const dueDate = new Date(nextRevisionDate)
  return dueDate <= futureDate && dueDate > today
}

// Reset revision count if problem is re-solved quickly and alone
export function shouldResetRevision(
  timeTaken: number,
  status: string,
  lastTimeTaken?: number
): boolean {
  // If solved alone in less than 30 minutes on re-attempt, reset
  return status === 'Solved Alone' && timeTaken < 30
}

// Get revision badge text
export function getRevisionBadgeText(problem: Problem): string | null {
  if (isMastered(problem.revisionCount)) {
    return 'Mastered'
  }
  if (problem.needsRevision) {
    if (isDueForRevision(problem.nextRevisionDate)) {
      return 'Due Today'
    }
    if (isDueInNextDays(problem.nextRevisionDate, 7)) {
      return 'Due Soon'
    }
    return `Rev ${problem.revisionCount}`
  }
  return null
}
