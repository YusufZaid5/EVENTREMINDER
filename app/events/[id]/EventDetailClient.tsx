'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/components/ToastProvider'
import Countdown from '@/components/Countdown'
import { formatDateTime, toLocalDatetimeString } from '@/lib/utils'

const REMINDER_OFFSETS = [1, 5, 10, 15, 30, 60]

interface Event {
  id: string
  title: string
  eventDate: Date | string
  notes: string | null
  status: string
  reminderOffsetMinutes: number
  createdAt: Date | string
}

export default function EventDetailClient({ event }: { event: Event }) {
  const router = useRouter()
  const { success, error } = useToast()

  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState(event.title)
  const [eventDate, setEventDate] = useState(
    toLocalDatetimeString(new Date(event.eventDate))
  )
  const [notes, setNotes] = useState(event.notes || '')
  const [offset, setOffset] = useState(event.reminderOffsetMinutes)
  const [useCustom, setUseCustom] = useState(!REMINDER_OFFSETS.includes(event.reminderOffsetMinutes))
  const [customOffset, setCustomOffset] = useState(
    !REMINDER_OFFSETS.includes(event.reminderOffsetMinutes)
      ? String(event.reminderOffsetMinutes)
      : ''
  )

  const effectiveOffset = useCustom ? parseInt(customOffset) || offset : offset

  const eventDateObj = new Date(event.eventDate)
  const isPast = event.status !== 'UPCOMING' || eventDateObj <= new Date()

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const dt = new Date(eventDate)
    if (dt <= new Date() && !isPast) {
      error('Please choose a future date and time')
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          eventDate: dt.toISOString(),
          notes: notes || null,
          reminderOffsetMinutes: effectiveOffset,
        }),
      })
      if (!res.ok) {
        const d = await res.json()
        error(d.error || 'Failed to update event')
        return
      }
      success('Event updated!')
      setEditing(false)
      router.refresh()
    } catch {
      error('Failed to update event')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this event? This cannot be undone.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/events/${event.id}`, { method: 'DELETE' })
      if (!res.ok) {
        error('Failed to delete event')
        return
      }
      success('Event deleted')
      router.push('/dashboard')
      router.refresh()
    } catch {
      error('Failed to delete event')
    } finally {
      setDeleting(false)
    }
  }

  if (!editing) {
    return (
      <div className="animate-slideup">
        <div style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link href="/dashboard" style={{ color: 'var(--text-muted)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
            ← Dashboard
          </Link>
        </div>

        <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: 28, marginBottom: 8 }}>{event.title}</h1>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {isPast ? (
                  <span className="badge badge-success">✓ Complete</span>
                ) : (
                  <span className="badge badge-accent">Upcoming</span>
                )}
                <span className="badge badge-muted">🔔 {event.reminderOffsetMinutes}m reminder</span>
              </div>
            </div>
            {!isPast && (
              <div style={{ textAlign: 'right' }}>
                <Countdown targetDate={eventDateObj} />
              </div>
            )}
          </div>

          <hr className="form-divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Date & Time
              </div>
              <div style={{ fontSize: 16, color: 'var(--text-primary)', fontWeight: 500 }}>
                📅 {formatDateTime(eventDateObj)}
              </div>
            </div>

            {event.notes && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                  Notes
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{event.notes}</p>
              </div>
            )}

            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Created
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                {formatDateTime(new Date(event.createdAt))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleDelete}
            disabled={deleting}
            id="delete-event-btn"
          >
            {deleting ? <span className="loading-spinner" /> : '🗑 Delete'}
          </button>
          {!isPast && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setEditing(true)}
              id="edit-event-btn"
            >
              ✏️ Edit Event
            </button>
          )}
        </div>
      </div>
    )
  }

  // Edit view
  return (
    <div className="animate-slideup">
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 26, marginBottom: 4 }}>Edit Event</h1>
        <p>Update your event details below.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSave} id="edit-event-form" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div className="form-group">
            <label htmlFor="edit-title">Event Title</label>
            <input id="edit-title" className="input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="form-group">
            <label htmlFor="edit-datetime">Date & Time</label>
            <input id="edit-datetime" className="input" type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Remind me before</label>
            <div className="offset-chips">
              {REMINDER_OFFSETS.map((o) => (
                <button key={o} type="button" className={`offset-chip${!useCustom && offset === o ? ' selected' : ''}`} onClick={() => { setOffset(o); setUseCustom(false) }}>
                  {o}m
                </button>
              ))}
              <button type="button" className={`offset-chip${useCustom ? ' selected' : ''}`} onClick={() => setUseCustom(true)}>Custom</button>
            </div>
            {useCustom && (
              <input className="input" type="number" min={1} max={10080} placeholder="Minutes" value={customOffset} onChange={(e) => setCustomOffset(e.target.value)} style={{ width: 140, marginTop: 8 }} />
            )}
          </div>

          <div className="form-group">
            <label htmlFor="edit-notes">Notes (optional)</label>
            <textarea id="edit-notes" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving} id="save-edit-btn">
              {saving ? <><span className="loading-spinner" /> Saving…</> : '✓ Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
