'use client'

import { useProblems } from '@/hooks/useProblems'
import {
  getRevisionDueToday,
  getUpcomingRevisions,
  getTotalPendingRevisions,
  getTotalMastered,
} from '@/lib/stats-utils'
import { formatProblemDate, getDaysUntilRevision } from '@/lib/date-utils'
import { CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react'

export function RevisionDashboard() {
  const { problems, isLoaded, markAsRevised } = useProblems()

  if (!isLoaded) {
    return (
      <div className="space-y-6">
        <div className="bg-card rounded-lg p-6 border border-border animate-pulse h-40" />
        <div className="bg-card rounded-lg p-6 border border-border animate-pulse h-40" />
      </div>
    )
  }

  const dueToday = getRevisionDueToday(problems)
  const upcoming = getUpcomingRevisions(problems)
  const totalPending = getTotalPendingRevisions(problems)
  const totalMastered = getTotalMastered(problems)

  return (
    <div className="space-y-6">
      {/* Due Today */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <h3 className="text-lg font-semibold text-foreground">Revision Due Today</h3>
          </div>
          <span className="text-2xl font-bold text-orange-500">{dueToday.length}</span>
        </div>
        {dueToday.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No revisions due today. Great job!
          </div>
        ) : (
          <div className="divide-y divide-border">
            {dueToday.map((problem) => (
              <div key={problem.id} className="p-4 flex items-center justify-between hover:bg-accent/50 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-foreground">{problem.problemName}</p>
                  <p className="text-sm text-muted-foreground">{problem.topic}</p>
                </div>
                <button
                  onClick={() => markAsRevised(problem.id)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  Mark Done
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming and Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Upcoming Revisions */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h4 className="font-semibold text-foreground mb-4">Upcoming (7 days)</h4>
          {upcoming.length === 0 ? (
            <p className="text-muted-foreground text-sm">No upcoming revisions</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 3).map((problem) => (
                <div key={problem.id} className="text-sm">
                  <p className="font-medium text-foreground">{problem.problemName}</p>
                  <p className="text-xs text-muted-foreground">
                    Due in {getDaysUntilRevision(problem.nextRevisionDate)} days
                  </p>
                </div>
              ))}
              {upcoming.length > 3 && (
                <p className="text-xs text-muted-foreground pt-2">
                  +{upcoming.length - 3} more
                </p>
              )}
            </div>
          )}
        </div>

        {/* Pending Revisions */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-blue-500">{totalPending}</span>
            <p className="text-muted-foreground">Pending</p>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Problems waiting for revision
          </p>
        </div>

        {/* Mastered */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-baseline gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <span className="text-3xl font-bold text-green-500">{totalMastered}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Problems mastered
          </p>
        </div>
      </div>
    </div>
  )
}
