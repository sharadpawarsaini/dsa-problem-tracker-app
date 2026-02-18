'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { Footer } from './Footer'

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  const navItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'Problems', href: '/problems' },
    { label: 'Add Problem', href: '/add-problem' },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile menu backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="border-b border-sidebar-border p-6">
            <h1 className="text-2xl font-bold text-sidebar-foreground">DSA Tracker</h1>
            <p className="text-sm text-sidebar-accent-foreground/70 mt-1">Master Your Problems</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`block px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                  isActive(item.href)
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md'
                    : 'text-sidebar-accent-foreground hover:bg-sidebar-accent'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Theme toggle and footer */}
          <div className="border-t border-sidebar-border p-4 space-y-4">
            <ThemeToggle />
            <p className="text-xs text-sidebar-accent-foreground/60 text-center">
              Build your problem-solving skills
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="border-b border-border bg-card">
          <div className="flex items-center justify-between h-16 px-6">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-accent rounded-lg transition-colors"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <h2 className="text-lg font-semibold text-foreground hidden md:block">
              {navItems.find((item) => isActive(item.href))?.label || 'DSA Tracker'}
            </h2>
            <div className="w-10 h-10" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 flex flex-col overflow-auto">
          <div className="flex-1">
            {children}
          </div>
          <Footer />
        </div>
      </main>
    </div>
  )
}
