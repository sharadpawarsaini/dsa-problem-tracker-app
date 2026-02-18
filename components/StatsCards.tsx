'use client'

import { useProblems } from '@/hooks/useProblems'
import {
  getTotalProblems,
  getPercentageSolvedAlone,
  getWeakestTopic,
  getAverageSolveTime,
  getTotalMastered,
  getTotalPendingRevisions,
  formatTime,
} from '@/lib/stats-utils'
import { getCurrentStreak } from '@/lib/date-utils'

export function StatsCards() {
  const { problems, isLoaded } = useProblems()

  if (!isLoaded) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-card rounded-lg p-6 border border-border animate-pulse h-32" />
        ))}
      </div>
    )
  }

  const stats = [
    {
      label: 'Total Problems',
      value: getTotalProblems(problems),
      format: (v: number) => v.toString(),
    },
    {
      label: 'Solved Alone',
      value: getPercentageSolvedAlone(problems),
      format: (v: number) => `${v}%`,
    },
    {
      label: 'Weakest Topic',
      value: getWeakestTopic(problems),
      format: (v: string) => v,
    },
    {
      label: 'Avg Solve Time',
      value: getAverageSolveTime(problems),
      format: formatTime,
    },
    {
      label: 'Current Streak',
      value: getCurrentStreak(problems),
      format: (v: number) => `${v} ${v === 1 ? 'day' : 'days'}`,
    },
    {
      label: 'Mastered',
      value: getTotalMastered(problems),
      format: (v: number) => v.toString(),
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-card rounded-lg p-8 border border-border hover:border-primary/70 hover:shadow-md transition-all duration-200 cursor-default"
        >
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {stat.label}
          </p>
          <p className="text-4xl font-bold text-foreground text-pretty">
            {stat.format(stat.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
