'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useProblems } from '@/hooks/useProblems'
import { formatProblemDate } from '@/lib/date-utils'
import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { Problem } from '@/lib/revision-utils'

const TOPICS = [
  'Array',
  'String',
  'Stack',
  'Queue',
  'LinkedList',
  'Tree',
  'Graph',
  'Heap',
  'Hash Map',
  'Dynamic Programming',
  'Greedy',
  'Sorting',
  'Binary Search',
  'Bit Manipulation',
  'Math',
]

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const
const STATUSES = ['Solved Alone', 'With Hint', 'Saw Solution'] as const
const PLATFORMS = ['LeetCode', 'HackerRank', 'CodeForces', 'InterviewBit', 'Other']

export function AddProblemForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { addProblem, updateProblem, getProblem } = useProblems()

  const problemId = searchParams.get('id')
  const [problem, setProblem] = useState<Partial<Problem> | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (problemId) {
      const existingProblem = getProblem(problemId)
      if (existingProblem) {
        setProblem(existingProblem)
        setIsEditing(true)
      }
    } else {
      const today = new Date().toISOString().split('T')[0]
      setProblem({
        date: today,
        topic: 'Array',
        problemName: '',
        platform: 'LeetCode',
        difficulty: 'Medium',
        pattern: '',
        timeTaken: 30,
        status: 'Solved Alone',
        notes: '',
        solvedDate: new Date().toISOString(),
      })
    }
  }, [problemId, getProblem])

  const validateForm = (formData: Partial<Problem>) => {
    const newErrors: Record<string, string> = {}

    if (!formData.problemName || formData.problemName.trim() === '') {
      newErrors.problemName = 'Problem name is required'
    }
    if (!formData.topic) {
      newErrors.topic = 'Topic is required'
    }
    if (!formData.difficulty) {
      newErrors.difficulty = 'Difficulty is required'
    }
    if (!formData.status) {
      newErrors.status = 'Status is required'
    }
    if (!formData.timeTaken || formData.timeTaken < 0) {
      newErrors.timeTaken = 'Time taken must be a positive number'
    }
    if (!formData.pattern || formData.pattern.trim() === '') {
      newErrors.pattern = 'Pattern is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!problem || !validateForm(problem)) {
      return
    }

    const formData: Omit<Problem, 'id' | 'nextRevisionDate' | 'revisionCount' | 'needsRevision'> = {
      date: problem.date || new Date().toISOString().split('T')[0],
      topic: problem.topic || '',
      problemName: problem.problemName || '',
      platform: problem.platform || 'LeetCode',
      difficulty: (problem.difficulty as 'Easy' | 'Medium' | 'Hard') || 'Medium',
      pattern: problem.pattern || '',
      timeTaken: problem.timeTaken || 30,
      status: (problem.status as 'Solved Alone' | 'With Hint' | 'Saw Solution') || 'Solved Alone',
      notes: problem.notes || '',
      solvedDate: problem.solvedDate || new Date().toISOString(),
    }

    if (isEditing && problem.id) {
      updateProblem(problem.id, formData)
    } else {
      addProblem(formData)
    }

    router.push('/problems')
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-background p-6 md:p-8 flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-10 flex items-start gap-4">
          <Link
            href="/problems"
            className="p-2 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground flex-shrink-0 mt-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
              {isEditing ? 'Edit Problem' : 'Add New Problem'}
            </h1>
            <p className="text-lg text-muted-foreground mt-3">
              {isEditing
                ? 'Update the problem details'
                : 'Add a new DSA problem to your tracker'}
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border p-8 md:p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Date Solved
              </label>
              <input
                type="date"
                value={problem.date || ''}
                onChange={(e) => setProblem({ ...problem, date: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Platform */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Platform
              </label>
              <select
                value={problem.platform || 'LeetCode'}
                onChange={(e) => setProblem({ ...problem, platform: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Problem Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Problem Name *
            </label>
            <input
              type="text"
              placeholder="e.g., Two Sum, Merge Sorted Array"
              value={problem.problemName || ''}
              onChange={(e) => setProblem({ ...problem, problemName: e.target.value })}
              className={`w-full px-4 py-2 rounded-lg border ${
                errors.problemName ? 'border-destructive' : 'border-border'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
            />
            {errors.problemName && (
              <p className="text-sm text-destructive mt-1">{errors.problemName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Topic */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Topic *
              </label>
              <select
                value={problem.topic || 'Array'}
                onChange={(e) => setProblem({ ...problem, topic: e.target.value })}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.topic ? 'border-destructive' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.topic && (
                <p className="text-sm text-destructive mt-1">{errors.topic}</p>
              )}
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Difficulty *
              </label>
              <select
                value={problem.difficulty || 'Medium'}
                onChange={(e) =>
                  setProblem({
                    ...problem,
                    difficulty: e.target.value as 'Easy' | 'Medium' | 'Hard',
                  })
                }
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.difficulty ? 'border-destructive' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {errors.difficulty && (
                <p className="text-sm text-destructive mt-1">{errors.difficulty}</p>
              )}
            </div>

            {/* Time Taken */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Time Taken (minutes) *
              </label>
              <input
                type="number"
                min="0"
                placeholder="30"
                value={problem.timeTaken || 0}
                onChange={(e) =>
                  setProblem({ ...problem, timeTaken: parseInt(e.target.value) || 0 })
                }
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.timeTaken ? 'border-destructive' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              />
              {errors.timeTaken && (
                <p className="text-sm text-destructive mt-1">{errors.timeTaken}</p>
              )}
            </div>
          </div>

          {/* Pattern */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Pattern *
            </label>
            <input
              type="text"
              placeholder="e.g., Hash Map, Two Pointers, BFS"
              value={problem.pattern || ''}
              onChange={(e) => setProblem({ ...problem, pattern: e.target.value })}
              className={`w-full px-4 py-2 rounded-lg border ${
                errors.pattern ? 'border-destructive' : 'border-border'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
            />
            {errors.pattern && (
              <p className="text-sm text-destructive mt-1">{errors.pattern}</p>
            )}
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Status *
            </label>
            <div className="space-y-3">
              {STATUSES.map((s) => (
                <label key={s} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-accent transition-colors">
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    checked={problem.status === s}
                    onChange={(e) =>
                      setProblem({
                        ...problem,
                        status: e.target.value as 'Solved Alone' | 'With Hint' | 'Saw Solution',
                      })
                    }
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span className="text-foreground">{s}</span>
                </label>
              ))}
            </div>
            {errors.status && (
              <p className="text-sm text-destructive mt-2">{errors.status}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Notes (Optional)
            </label>
            <textarea
              placeholder="Any notes about the problem, approach, or things to remember..."
              value={problem.notes || ''}
              onChange={(e) => setProblem({ ...problem, notes: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              {isEditing ? 'Update Problem' : 'Add Problem'}
            </button>
            <Link
              href="/problems"
              className="flex-1 px-6 py-3 bg-accent text-foreground rounded-lg hover:bg-accent/80 transition-colors font-medium text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
