'use client'

import { ProblemsTable } from '@/components/ProblemsTable'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default function ProblemsPage() {
  return (
    <div className="min-h-screen bg-background p-8 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">All Problems</h1>
            <p className="text-lg text-muted-foreground mt-3">
              Manage and track all your DSA problems
            </p>
          </div>
          <Link
            href="/add-problem"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 hover:shadow-lg transition-all duration-200 font-medium whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Add Problem
          </Link>
        </div>

        {/* Problems Table */}
        <ProblemsTable />
      </div>
    </div>
  )
}
