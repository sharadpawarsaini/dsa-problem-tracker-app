import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { Problem } from '@/lib/revision-utils'
import {
  shouldNeedRevision,
  getInitialRevisionDate,
  getNextRevisionDate,
  isMastered,
  shouldResetRevision,
} from '@/lib/revision-utils'

// Generate a simple UUID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function useProblems() {
  const [problems, setProblems, isLoaded] = useLocalStorage<Problem[]>('dsa-problems', [])

  // Add a new problem
  const addProblem = useCallback(
    (problemData: Omit<Problem, 'id' | 'nextRevisionDate' | 'revisionCount' | 'needsRevision'>) => {
      const needsRevision = shouldNeedRevision(problemData.timeTaken, problemData.status)
      const nextRevisionDate = getInitialRevisionDate(needsRevision)

      const newProblem: Problem = {
        ...problemData,
        id: generateId(),
        needsRevision,
        revisionCount: 0,
        nextRevisionDate,
      }

      setProblems((prev) => [newProblem, ...prev])
      return newProblem
    },
    [setProblems]
  )

  // Update an existing problem
  const updateProblem = useCallback(
    (id: string, updates: Partial<Omit<Problem, 'id'>>) => {
      setProblems((prev) =>
        prev.map((problem) => {
          if (problem.id !== id) return problem

          // Check if we need to reset revision
          if (
            'timeTaken' in updates ||
            'status' in updates
          ) {
            const timeTaken = updates.timeTaken ?? problem.timeTaken
            const status = updates.status ?? problem.status
            if (shouldResetRevision(timeTaken, status, problem.timeTaken)) {
              return {
                ...problem,
                ...updates,
                needsRevision: false,
                revisionCount: 0,
                nextRevisionDate: null,
              }
            }
          }

          // Check if problem now needs revision (if it didn't before)
          if ('timeTaken' in updates || 'status' in updates) {
            const timeTaken = updates.timeTaken ?? problem.timeTaken
            const status = updates.status ?? problem.status
            const needsRevision = shouldNeedRevision(timeTaken, status)
            if (needsRevision && !problem.needsRevision) {
              const nextRevisionDate = getInitialRevisionDate(true)
              return {
                ...problem,
                ...updates,
                needsRevision: true,
                revisionCount: 0,
                nextRevisionDate,
              }
            }
          }

          return { ...problem, ...updates }
        })
      )
    },
    [setProblems]
  )

  // Mark a problem as revised
  const markAsRevised = useCallback(
    (id: string) => {
      setProblems((prev) =>
        prev.map((problem) => {
          if (problem.id !== id || !problem.needsRevision) return problem

          const newRevisionCount = problem.revisionCount + 1
          const nextRevisionDate = getNextRevisionDate(newRevisionCount)
          const isMasteredNow = isMastered(newRevisionCount)

          return {
            ...problem,
            revisionCount: newRevisionCount,
            nextRevisionDate,
            needsRevision: !isMasteredNow, // Remove from revision queue if mastered
            lastReviewedDate: new Date().toISOString(),
          }
        })
      )
    },
    [setProblems]
  )

  // Delete a problem
  const deleteProblem = useCallback(
    (id: string) => {
      setProblems((prev) => prev.filter((p) => p.id !== id))
    },
    [setProblems]
  )

  // Get problems with various filters
  const getFilteredProblems = useCallback(
    (filters?: {
      topic?: string
      difficulty?: 'Easy' | 'Medium' | 'Hard'
      status?: 'Solved Alone' | 'With Hint' | 'Saw Solution'
      searchTerm?: string
    }) => {
      let filtered = [...problems]

      if (filters?.topic) {
        filtered = filtered.filter((p) => p.topic === filters.topic)
      }
      if (filters?.difficulty) {
        filtered = filtered.filter((p) => p.difficulty === filters.difficulty)
      }
      if (filters?.status) {
        filtered = filtered.filter((p) => p.status === filters.status)
      }
      if (filters?.searchTerm) {
        const term = filters.searchTerm.toLowerCase()
        filtered = filtered.filter((p) =>
          p.problemName.toLowerCase().includes(term) ||
          p.pattern.toLowerCase().includes(term)
        )
      }

      return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    },
    [problems]
  )

  // Get a single problem by ID
  const getProblem = useCallback(
    (id: string) => {
      return problems.find((p) => p.id === id)
    },
    [problems]
  )

  return {
    problems,
    isLoaded,
    addProblem,
    updateProblem,
    markAsRevised,
    deleteProblem,
    getFilteredProblems,
    getProblem,
  }
}
