import Link from 'next/link'
import Countdown from './Countdown'
import { Calendar, Clock, Bell, Mail, Smartphone, BellDot, CheckCircle2 } from 'lucide-react'

interface Event {
  id: string
  title: string
  eventDate: string | Date
  notes?: string | null
  status: 'UPCOMING' | 'REMINDED' | 'PAST'
  reminderOffsetMinutes: number
}

interface EventCardProps {
  event: Event
}

export default function EventCard({ event }: EventCardProps) {
  const eventDate = new Date(event.eventDate)
  const now = new Date()
  const diffMs = eventDate.getTime() - now.getTime()
  const diffMin = diffMs / 60000

  const isPast = event.status === 'PAST' || event.status === 'REMINDED' || diffMs <= 0
  const isSoon = !isPast && diffMin <= 30

  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  const formattedTime = eventDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Link href={`/events/${event.id}`}>
      <div className="event-card" id={`event-card-${event.id}`}>
        <div className="event-card-header">
          <h3 className="event-title">{event.title}</h3>
          {isPast ? (
            <span className="badge badge-past"><CheckCircle2 size={12} /> Done</span>
          ) : isSoon ? (
            <span className="badge badge-soon">⚡ Soon</span>
          ) : (
            <span className="badge badge-upcoming">Upcoming</span>
          )}
        </div>

        <div className="event-meta">
          <div className="event-date">
            <Calendar />
            <span>{formattedDate}</span>
            <span style={{ margin: '0 4px', color: 'var(--border)' }}>|</span>
            <Clock />
            <span>{formattedTime}</span>
          </div>

          {!isPast ? (
            <div style={{ marginTop: '8px' }}>
              <Countdown targetDate={eventDate} />
            </div>
          ) : (
            <span className="event-countdown past" style={{ marginTop: '8px' }}>✓ Complete</span>
          )}
        </div>

        {event.notes && (
          <p className="text-muted" style={{ fontSize: 13, marginTop: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {event.notes}
          </p>
        )}

        <div className="event-footer">
          <div className="flex items-center gap-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            <Bell size={12} />
            {event.reminderOffsetMinutes}m before
          </div>
          <div className="event-channels">
            <div className="channel-icon" title="Email">
              <Mail />
            </div>
            <div className="channel-icon" title="Browser Push">
              <Smartphone />
            </div>
            <div className="channel-icon" title="In-App">
              <BellDot />
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
