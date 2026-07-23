'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useToast } from '@/components/ToastProvider'
import NotificationBell from '@/components/NotificationBell'
import { useState } from 'react'

interface NavbarProps {
  userEmail?: string
  userId?: string
}

export default function Navbar({ userEmail, userId }: NavbarProps) {
  const pathname = usePathname()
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

  const initials = userEmail
    ? userEmail.slice(0, 2).toUpperCase()
    : 'U'

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
    { href: '/gift-ai', label: 'Gift AI', icon: '🎁' },
  ]

  return (
    <nav className="navbar">
      <Link href="/dashboard" className="navbar-brand">
        <div className="navbar-logo">E</div>
        <span className="navbar-name">EventReminder</span>
      </Link>

      <div className="navbar-nav">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link${pathname.startsWith(link.href) ? ' active' : ''}`}
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </div>

      <div className="navbar-actions">
        {userId && <NotificationBell userId={userId} />}

        <div className="user-badge">
          <div className="user-avatar">{initials}</div>
          <span className="user-email">{userEmail}</span>
        </div>

        <button
          className="btn btn-ghost btn-sm"
          onClick={handleSignOut}
          disabled={signingOut}
          id="signout-btn"
        >
          {signingOut ? <span className="loading-spinner" /> : 'Sign out'}
        </button>
      </div>
    </nav>
  )
}
