'use client'

import { useState } from 'react'
import { useProblems } from '@/hooks/useProblems'
import { getWeekData, getWeekLabel } from '@/lib/date-utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function WeeklyProgressChart() {
  const { problems, isLoaded } = useProblems()
  const [weeksBack, setWeeksBack] = useState(0)

  if (!isLoaded) {
    return (
      <div className="bg-card rounded-lg border border-border p-6 h-96 animate-pulse" />
    )
  }

  const weekData = getWeekData(problems, weeksBack)
  const weekLabel = getWeekLabel(weeksBack)

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Weekly Progress</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeeksBack((w) => w + 1)}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
            title="Previous week"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-muted-foreground min-w-28 text-center">
            {weekLabel}
          </span>
          <button
            onClick={() => setWeeksBack((w) => Math.max(0, w - 1))}
            disabled={weeksBack === 0}
            className="p-2 hover:bg-accent rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Next week"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weekData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis
            dataKey="day"
            stroke="var(--color-muted-foreground)"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="var(--color-muted-foreground)"
            style={{ fontSize: '12px' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
            }}
            cursor={{ fill: 'var(--color-primary)', opacity: 0.1 }}
            formatter={(value) => [value, 'Problems']}
            labelFormatter={(label) => `${label}`}
          />
          <Bar
            dataKey="count"
            fill="var(--color-primary)"
            radius={[8, 8, 0, 0]}
            isAnimationActive={true}
          />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-muted-foreground text-center">
        Total this week: {weekData.reduce((sum, day) => sum + day.count, 0)} problems
      </div>
    </div>
  )
}
