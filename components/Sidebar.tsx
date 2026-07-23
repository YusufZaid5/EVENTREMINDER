'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Calendar, LayoutDashboard, Gift, Settings, Activity } from 'lucide-react'

export default function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Events', href: '/events/new', icon: Activity },
    { name: 'Gift Ideas', href: '/gift-ai', icon: Gift },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link href="/dashboard" className="brand">
          <Calendar className="brand-icon" size={20} />
          EventReminder
        </Link>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
