'use client'

import { StatsCards } from '@/components/StatsCards'
import { RevisionDashboard } from '@/components/RevisionDashboard'
import { WeeklyProgressChart } from '@/components/WeeklyProgressChart'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">Dashboard</h1>
          <p className="text-lg text-muted-foreground mt-3">
            Track your progress and manage your revisions
          </p>
        </div>

        {/* Stats Cards */}
        <section>
          <StatsCards />
        </section>

        {/* Revision Dashboard */}
        <section>
          <RevisionDashboard />
        </section>

        {/* Weekly Progress */}
        <section>
          <WeeklyProgressChart />
        </section>
      </div>
    </div>
  )
}
