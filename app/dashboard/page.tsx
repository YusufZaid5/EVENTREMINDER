import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import EventCard from '@/components/EventCard'
import TestReminderButton from './TestReminderButton'
import PushPermissionRequest from './PushPermissionRequest'
import { Plus, Calendar as CalendarIcon } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) redirect('/auth/login')

  const now = new Date()

  // Fetch and auto-update past events
  await prisma.event.updateMany({
    where: {
      userId: user.id,
      eventDate: { lt: now },
      status: 'UPCOMING',
    },
    data: { status: 'PAST' },
  })

  const events = await prisma.event.findMany({
    where: { userId: user.id },
    orderBy: { eventDate: 'asc' },
  })

  const upcoming = events.filter((e) => e.status === 'UPCOMING')
  const past = events.filter((e) => e.status !== 'UPCOMING')

  const stats = {
    total: events.length,
    upcoming: upcoming.length,
    reminded: events.filter((e) => e.status === 'REMINDED').length,
    today: upcoming.filter((e) => {
      const d = new Date(e.eventDate)
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      )
    }).length,
  }

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <div className="page-container animate-slide-up">
        <PushPermissionRequest />

        <div className="page-header">
          <div>
            <h1>Dashboard</h1>
            <p>Your events and reminders, all in one place.</p>
          </div>
          <div className="flex items-center gap-3">
            <TestReminderButton userEmail={user.email!} />
            <Link href="/events/new" className="btn btn-primary" id="create-event-btn">
              <Plus />
              New Event
            </Link>
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Events</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Upcoming</div>
            <div className="stat-value" style={{ color: 'var(--accent-light)' }}>{stats.upcoming}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Today</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.today}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Reminded</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.reminded}</div>
          </div>
        </div>

        <section style={{ marginBottom: 'var(--space-10)' }}>
          <div className="page-header" style={{ marginBottom: 'var(--space-6)' }}>
            <div>
              <h2 style={{ fontSize: 18 }}>Upcoming Events</h2>
              <p style={{ fontSize: 13 }}>Sorted soonest first</p>
            </div>
            <Link href="/events/new" className="btn btn-secondary btn-sm">
              <Plus /> Add event
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <CalendarIcon />
              </div>
              <h3>No upcoming events</h3>
              <p>Create your first event to get smart reminders before it starts.</p>
              <Link href="/events/new" className="btn btn-primary" id="empty-create-btn">
                <Plus /> Create your first event
              </Link>
            </div>
          ) : (
            <div className="event-grid">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section>
            <div className="page-header" style={{ marginBottom: 'var(--space-6)' }}>
              <div>
                <h2 style={{ fontSize: 18 }}>Past &amp; Reminded</h2>
                <p style={{ fontSize: 13 }}>Completed events</p>
              </div>
            </div>
            <div className="event-grid" style={{ opacity: 0.6 }}>
              {past.slice(0, 6).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  )
}
