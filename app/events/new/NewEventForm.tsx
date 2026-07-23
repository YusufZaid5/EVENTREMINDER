'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/components/ToastProvider'
import { toLocalDatetimeString } from '@/lib/utils'
import { Loader2, CalendarPlus, Bell, Info } from 'lucide-react'

const REMINDER_OFFSETS = [1, 5, 10, 15, 30, 60]

export default function NewEventForm() {
  const router = useRouter()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [notes, setNotes] = useState('')
  const [offset, setOffset] = useState(10)
  const [customOffset, setCustomOffset] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [channels, setChannels] = useState<string[]>(['email', 'push', 'in_app'])

  const effectiveOffset = useCustom ? parseInt(customOffset) || 10 : offset

  const minDateTime = toLocalDatetimeString(new Date(Date.now() + 60 * 1000)) // at least 1 min in future

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const dt = new Date(eventDate)
    if (dt <= new Date()) {
      error('Please choose a future date and time')
      return
    }
    if (effectiveOffset < 1) {
      error('Reminder offset must be at least 1 minute')
      return
    }
    if (channels.length === 0) {
      error('Please select at least one notification channel')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          eventDate: dt.toISOString(),
          notes: notes || null,
          reminderOffsetMinutes: effectiveOffset,
          channels,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        error(data.error || 'Failed to create event')
        return
      }

      success('Event created! You\'ll be reminded automatically.')
      router.push('/dashboard')
      router.refresh()
    } catch {
      error('Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} id="create-event-form" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Title */}
      <div className="form-group">
        <label htmlFor="event-title">Event Title *</label>
        <input
          id="event-title"
          className="input"
          type="text"
          placeholder="e.g. Team meeting, Doctor appointment…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={120}
        />
      </div>

      {/* Date & Time */}
      <div className="form-group">
        <label htmlFor="event-datetime">Date & Time *</label>
        <input
          id="event-datetime"
          className="input"
          type="datetime-local"
          value={eventDate}
          min={minDateTime}
          onChange={(e) => setEventDate(e.target.value)}
          required
        />
        <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <Info size={12} /> Must be a future date/time
        </span>
      </div>

      {/* Reminder offset */}
      <div className="form-group">
        <label>Remind me before</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {REMINDER_OFFSETS.map((o) => (
            <button
              key={o}
              type="button"
              className={`btn btn-sm ${!useCustom && offset === o ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => { setOffset(o); setUseCustom(false) }}
              id={`offset-${o}`}
            >
              {o}m
            </button>
          ))}
          <button
            type="button"
            className={`btn btn-sm ${useCustom ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setUseCustom(true)}
            id="offset-custom"
          >
            Custom
          </button>
        </div>

        {useCustom && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <input
              className="input"
              type="number"
              min={1}
              max={10080}
              placeholder="Minutes"
              value={customOffset}
              onChange={(e) => setCustomOffset(e.target.value)}
              style={{ width: 120 }}
              id="custom-offset-input"
            />
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>minutes before</span>
          </div>
        )}
      </div>

      {/* Channels */}
      <div className="form-group">
        <label>Notification Channels *</label>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 4 }}>
          {[
            { id: 'email', label: 'Email' },
            { id: 'push', label: 'Browser Push' },
            { id: 'in_app', label: 'In-App Bell' },
          ].map((c) => (
            <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={channels.includes(c.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setChannels((prev) => [...prev, c.id])
                  } else {
                    setChannels((prev) => prev.filter((ch) => ch !== c.id))
                  }
                }}
                style={{ width: 16, height: 16, accentColor: 'var(--accent)' }}
              />
              {c.label}
            </label>
          ))}
        </div>
        {channels.length === 0 && (
          <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4 }}>
            Please select at least one channel
          </span>
        )}
      </div>

      {/* Notes */}
      <div className="form-group">
        <label htmlFor="event-notes">Notes (optional)</label>
        <textarea
          id="event-notes"
          className="input"
          placeholder="Any additional details…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={1000}
          rows={3}
        />
      </div>

      {/* Preview card */}
      {title && eventDate && (
        <div style={{
          background: 'var(--accent-dim)',
          border: '1px solid var(--border-accent)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          fontSize: 13,
          color: 'var(--text-secondary)',
          display: 'flex',
          gap: 12,
          alignItems: 'center'
        }}>
          <Bell size={18} className="text-accent-light shrink-0" />
          <div>
            <strong style={{ color: 'var(--accent-light)' }}>Preview:</strong>{' '}
            You&apos;ll receive a reminder for &ldquo;<strong style={{ color: 'var(--text-primary)' }}>{title}</strong>&rdquo;{' '}
            <strong>{effectiveOffset} minutes</strong> before{' '}
            <strong>{eventDate ? new Date(eventDate).toLocaleString() : ''}</strong>
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border)' }}>
        <Link href="/dashboard" className="btn btn-secondary">
          Cancel
        </Link>
        <button
          type="submit"
          className="btn btn-accent"
          disabled={loading}
          id="save-event-btn"
        >
          {loading ? (
            <><Loader2 className="animate-spin" /> Creating…</>
          ) : (
            <><CalendarPlus /> Create Event</>
          )}
        </button>
      </div>
    </form>
  )
}
