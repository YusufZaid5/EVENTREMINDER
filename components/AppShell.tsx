'use client'

import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

interface AppShellProps {
  children: React.ReactNode
  userEmail?: string
  userId?: string
}

export default function AppShell({ children, userEmail, userId }: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-wrapper">
        <Topbar userEmail={userEmail} userId={userId} />
        <main className="content-area">
          {children}
        </main>
      </div>
    </div>
  )
}
