'use client'

import { useProblems } from '@/hooks/useProblems'
import { formatProblemDate, formatTimeTaken } from '@/lib/date-utils'
import { getAllTopics } from '@/lib/stats-utils'
import { Trash2, Edit2, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useState, useMemo } from 'react'

interface FiltersState {
  topic?: string
  difficulty?: string
  status?: string
  searchTerm?: string
}

function getRevisionBadgeText(problem: any): string | null {
  if (problem.revisionCount >= 3) {
    return 'Mastered'
  }
  if (problem.needsRevision) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (problem.nextRevisionDate) {
      const dueDate = new Date(problem.nextRevisionDate)
      dueDate.setHours(0, 0, 0, 0)
      if (dueDate.getTime() === today.getTime()) {
        return 'Due Today'
      }
      if (dueDate < today) {
        return 'Overdue'
      }
    }
    return `Rev ${problem.revisionCount}`
  }
  return null
}

export function ProblemsTable() {
  const { problems, isLoaded, deleteProblem, getFilteredProblems, markAsRevised } =
    useProblems()
  const [filters, setFilters] = useState<FiltersState>({})

  const topics = useMemo(() => getAllTopics(problems), [problems])

  const filteredProblems = useMemo(
    () =>
      getFilteredProblems({
        topic: filters.topic,
        difficulty: filters.difficulty as 'Easy' | 'Medium' | 'Hard' | undefined,
        status: filters.status as
          | 'Solved Alone'
          | 'With Hint'
          | 'Saw Solution'
          | undefined,
        searchTerm: filters.searchTerm,
      }),
    [filters, getFilteredProblems]
  )

  if (!isLoaded) {
    return (
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="h-96 flex items-center justify-center text-muted-foreground">
          Loading...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="font-semibold text-foreground mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Problem name or pattern..."
              value={filters.searchTerm || ''}
              onChange={(e) =>
                setFilters({ ...filters, searchTerm: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Topic */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Topic
            </label>
            <select
              value={filters.topic || ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  topic: e.target.value || undefined,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Topics</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Difficulty
            </label>
            <select
              value={filters.difficulty || ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  difficulty: e.target.value || undefined,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Status
            </label>
            <select
              value={filters.status || ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value || undefined,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All</option>
              <option value="Solved Alone">Solved Alone</option>
              <option value="With Hint">With Hint</option>
              <option value="Saw Solution">Saw Solution</option>
            </select>
          </div>
        </div>

        {/* Clear Filters */}
        {Object.values(filters).some((v) => v) && (
          <button
            onClick={() => setFilters({})}
            className="mt-4 px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-accent/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Problem
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Topic
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Difficulty
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Time
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Revision
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                    No problems found. Create one to get started!
                  </td>
                </tr>
              ) : (
                filteredProblems.map((problem) => {
                  const revisionBadge = getRevisionBadgeText(problem)
                  return (
                    <tr
                      key={problem.id}
                      className="border-b border-border hover:bg-accent/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-foreground">
                        {formatProblemDate(problem.date)}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {problem.problemName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {problem.platform}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {problem.topic}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            problem.difficulty === 'Easy'
                              ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                              : problem.difficulty === 'Medium'
                                ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
                                : 'bg-red-500/20 text-red-700 dark:text-red-400'
                          }`}
                        >
                          {problem.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {problem.status === 'Solved Alone' ? (
                          <span className="text-green-600 dark:text-green-400">
                            ✓ Alone
                          </span>
                        ) : problem.status === 'With Hint' ? (
                          <span className="text-blue-600 dark:text-blue-400">
                            💡 Hint
                          </span>
                        ) : (
                          <span className="text-orange-600 dark:text-orange-400">
                            👁 Saw
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {formatTimeTaken(problem.timeTaken)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {revisionBadge && (
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                              revisionBadge === 'Mastered'
                                ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                                : revisionBadge === 'Due Today'
                                  ? 'bg-red-500/20 text-red-700 dark:text-red-400'
                                  : 'bg-blue-500/20 text-blue-700 dark:text-blue-400'
                            }`}
                          >
                            {revisionBadge === 'Due Today' && (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {revisionBadge === 'Mastered' && (
                              <CheckCircle2 className="w-3 h-3" />
                            )}
                            {revisionBadge}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {problem.needsRevision && (
                            <button
                              onClick={() => markAsRevised(problem.id)}
                              className="p-2 hover:bg-accent rounded-lg transition-colors text-green-600 dark:text-green-400"
                              title="Mark as revised"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <Link
                            href={`/add-problem?id=${problem.id}`}
                            className="p-2 hover:bg-accent rounded-lg transition-colors text-primary"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => deleteProblem(problem.id)}
                            className="p-2 hover:bg-accent rounded-lg transition-colors text-destructive"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      {filteredProblems.length > 0 && (
        <div className="text-sm text-muted-foreground text-center">
          Showing {filteredProblems.length} of {problems.length} problems
        </div>
      )}
    </div>
  )
}
