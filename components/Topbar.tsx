'use client'

import { useRouter } from 'next/navigation'
import { LogOut, User } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/components/ToastProvider'
import NotificationBell from '@/components/NotificationBell'

interface TopbarProps {
  userEmail?: string
  userId?: string
}

export default function Topbar({ userEmail, userId }: TopbarProps) {
  const router = useRouter()
  const { success, error } = useToast()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      success('Signed out successfully')
      router.push('/auth/login')
      router.refresh()
    } catch {
      error('Failed to sign out')
      setSigningOut(false)
    }
  }

  return (
    <header className="topbar">
      {userId && <NotificationBell userId={userId} />}

      <div className="flex items-center gap-3 ml-2 pl-4 border-l" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 text-sm text-secondary">
          <User size={16} />
          <span className="hidden sm:inline-block">{userEmail}</span>
        </div>
        
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="btn btn-ghost btn-icon"
          title="Sign out"
        >
          {signingOut ? <div className="skeleton" style={{width: 18, height: 18, borderRadius: '50%'}} /> : <LogOut size={18} />}
        </button>
      </div>
    </header>
  )
}
