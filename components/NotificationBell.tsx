'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { formatDistanceToNow } from '@/lib/utils'
import { Bell, BellOff, CheckCheck, Loader2 } from 'lucide-react'

interface Reminder {
  id: string
  isRead: boolean
  sentAt: string
  title: string
  channels: string[]
  event: {
    title: string
    eventDate: string
  } | null
}

interface NotificationBellProps {
  userId: string
}

export default function NotificationBell({ userId }: NotificationBellProps) {
  const [open, setOpen] = useState(false)
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const fetchReminders = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications')
      if (!res.ok) return
      const data = await res.json()
      setReminders(data.reminders || [])
      setUnreadCount(data.unreadCount || 0)
    } catch {}
  }, [])

  useEffect(() => {
    fetchReminders()
    const interval = setInterval(fetchReminders, 30_000)
    return () => clearInterval(interval)
  }, [fetchReminders])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  async function markAllRead() {
    setLoading(true)
    try {
      await fetch('/api/notifications/mark-read', { method: 'POST' })
      setReminders((prev) => prev.map((r) => ({ ...r, isRead: true })))
      setUnreadCount(0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        className="bell-btn"
        id="notification-bell"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell size={18} className={unreadCount > 0 ? 'text-primary' : 'text-secondary'} />
        {unreadCount > 0 && (
          <span className="bell-badge"></span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown animate-fade-in" role="dialog" aria-label="Notifications panel">
          <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h4 className="text-sm font-semibold">Notifications</h4>
            {unreadCount > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={markAllRead}
                disabled={loading}
                id="mark-all-read-btn"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <><CheckCheck size={14} /> Mark all read</>}
              </button>
            )}
          </div>

          <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
            {reminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-muted">
                <BellOff size={32} className="mb-3 opacity-20" />
                <span className="text-sm">No notifications yet</span>
              </div>
            ) : (
              reminders.map((r) => (
                <div
                  key={r.id}
                  className="flex items-start gap-3 p-4 border-b transition-colors hover:bg-card-hover"
                  style={{ borderColor: 'var(--border-light)', background: !r.isRead ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: !r.isRead ? 'var(--accent)' : 'transparent', marginTop: 6, flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-primary mb-1 truncate">
                      {r.event
                        ? `Reminder: ${r.event.title}`
                        : r.title || 'Notification'}
                    </div>
                    <div className="flex items-center justify-between text-xs text-secondary">
                      <span>{formatDistanceToNow(new Date(r.sentAt))} ago</span>
                      {r.channels && (
                        <span className="text-accent-light px-1.5 py-0.5 rounded-full" style={{ background: 'var(--accent-dim)', fontSize: 10 }}>
                          {Array.isArray(r.channels) ? r.channels.join(', ') : r.channels}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
