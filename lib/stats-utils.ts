import type { Problem } from './revision-utils'

// Get total number of problems
export function getTotalProblems(problems: Problem[]): number {
  return problems.length
}

// Get percentage of problems solved alone
export function getPercentageSolvedAlone(problems: Problem[]): number {
  if (problems.length === 0) return 0
  const solvedAlone = problems.filter((p) => p.status === 'Solved Alone').length
  return Math.round((solvedAlone / problems.length) * 100)
}

// Get the topic with most problems (weakest topic)
export function getWeakestTopic(problems: Problem[]): string {
  if (problems.length === 0) return 'N/A'

  const topicCounts: Record<string, number> = {}
  problems.forEach((p) => {
    topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1
  })

  return Object.entries(topicCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A'
}

// Get average solve time in minutes
export function getAverageSolveTime(problems: Problem[]): number {
  if (problems.length === 0) return 0
  const total = problems.reduce((sum, p) => sum + p.timeTaken, 0)
  return Math.round(total / problems.length)
}

// Get total number of mastered problems (3+ revisions)
export function getTotalMastered(problems: Problem[]): number {
  return problems.filter((p) => p.revisionCount >= 3).length
}

// Get total number of problems pending revision
export function getTotalPendingRevisions(problems: Problem[]): number {
  return problems.filter((p) => p.needsRevision && p.revisionCount < 3).length
}

// Get problems due for revision today
export function getRevisionDueToday(problems: Problem[]): Problem[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  return problems.filter((p) => {
    if (!p.nextRevisionDate || !p.needsRevision) return false
    const dueDate = new Date(p.nextRevisionDate)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate.getTime() === today.getTime()
  })
}

// Get problems due for revision in next 7 days
export function getUpcomingRevisions(problems: Problem[]): Problem[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)

  return problems.filter((p) => {
    if (!p.nextRevisionDate || !p.needsRevision) return false
    const dueDate = new Date(p.nextRevisionDate)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate > today && dueDate <= nextWeek
  })
}

// Get problems by difficulty
export function getProblemsByDifficulty(
  problems: Problem[],
  difficulty: 'Easy' | 'Medium' | 'Hard'
): number {
  return problems.filter((p) => p.difficulty === difficulty).length
}

// Get difficulty distribution
export function getDifficultyDistribution(problems: Problem[]) {
  return {
    easy: getProblemsByDifficulty(problems, 'Easy'),
    medium: getProblemsByDifficulty(problems, 'Medium'),
    hard: getProblemsByDifficulty(problems, 'Hard'),
  }
}

// Get all unique topics
export function getAllTopics(problems: Problem[]): string[] {
  const topics = new Set(problems.map((p) => p.topic))
  return Array.from(topics).sort()
}

// Get status distribution
export function getStatusDistribution(problems: Problem[]) {
  const statuses = {
    'Solved Alone': 0,
    'With Hint': 0,
    'Saw Solution': 0,
  }

  problems.forEach((p) => {
    statuses[p.status]++
  })

  return statuses
}

// Format percentage with % sign
export function formatPercentage(value: number): string {
  return `${value}%`
}

// Format time for display
export function formatTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

// Get revision badge text for a problem
export function getRevisionBadgeText(problem: Problem): string | null {
  if (problem.revisionCount >= 3) {
    return 'Mastered'
  }

  if (!problem.needsRevision || !problem.nextRevisionDate) {
    return null
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const dueDate = new Date(problem.nextRevisionDate)
  dueDate.setHours(0, 0, 0, 0)

  if (dueDate.getTime() === today.getTime()) {
    return 'Due Today'
  }

  if (dueDate < today) {
    return 'Overdue'
  }

  // Format upcoming date
  const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return `In ${daysUntilDue}d`
}
