'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock } from 'lucide-react'

interface EventData {
  id: string
  title: string
  eventDate: string
  status: string
}

interface Props {
  initialEvents: EventData[]
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarClient({ initialEvents }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date())
  
  // Set selected date to today, without time component for precise matching
  const now = new Date()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(now.getFullYear(), now.getMonth(), now.getDate()))

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfMonth = new Date(year, month, 1).getDay()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const goToToday = () => {
    const today = new Date()
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDate(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
  }

  // Generate calendar grid
  const grid = []
  // Empty slots for previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    grid.push(null)
  }
  // Days of current month
  for (let i = 1; i <= daysInMonth; i++) {
    grid.push(new Date(year, month, i))
  }

  const selectedEvents = initialEvents.filter(e => {
    const d = new Date(e.eventDate)
    return d.getFullYear() === selectedDate.getFullYear() &&
           d.getMonth() === selectedDate.getMonth() &&
           d.getDate() === selectedDate.getDate()
  })

  const hasEvents = (day: Date) => {
    return initialEvents.some(e => {
      const d = new Date(e.eventDate)
      return d.getFullYear() === day.getFullYear() &&
             d.getMonth() === day.getMonth() &&
             d.getDate() === day.getDate()
    })
  }

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate()
  }

  return (
    <div className="animate-slide-up flex flex-col h-full" style={{ minHeight: 'calc(100vh - var(--topbar-height) - var(--space-16))' }}>
      <div className="page-header mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Calendar</h1>
          <p className="text-secondary text-sm">Schedule and manage your upcoming events.</p>
        </div>
        <Link href="/events/new" className="btn btn-primary">
          <Plus size={16} /> New Event
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        
        {/* Main Calendar Grid */}
        <div className="card flex-1 flex flex-col p-6 min-h-0">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              {MONTHS[month]} {year}
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={goToToday} className="btn btn-secondary btn-sm mr-2">Today</button>
              <button onClick={prevMonth} className="btn btn-icon btn-secondary rounded-full p-2"><ChevronLeft size={16} /></button>
              <button onClick={nextMonth} className="btn btn-icon btn-secondary rounded-full p-2"><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-muted uppercase tracking-wider py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 flex-1">
            {grid.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="p-2 border border-transparent" />
              
              const isSelected = isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())
              const hasEvt = hasEvents(day)

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-200 aspect-square min-h-[60px]
                    ${isSelected ? 'border-accent bg-accent-dim' : 'border-border/50 hover:border-border hover:bg-card-hover'}
                    ${!isSelected && isToday ? 'bg-white/5' : ''}
                  `}
                  style={{
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-light)',
                    background: isSelected ? 'var(--accent-dim)' : 'transparent',
                  }}
                >
                  <span className={`text-sm font-medium ${isToday && !isSelected ? 'text-accent-light' : 'text-primary'}`}>
                    {day.getDate()}
                  </span>
                  
                  {/* Event Indicator Dot */}
                  {hasEvt && (
                    <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-accent" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Agenda Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          <div className="card p-5 flex-1 flex flex-col h-full">
            <h3 className="font-semibold text-lg mb-1">
              {MONTHS[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
            </h3>
            <p className="text-xs text-secondary mb-6 border-b pb-4" style={{ borderColor: 'var(--border)' }}>
              {selectedEvents.length === 0 ? 'No events scheduled' : `${selectedEvents.length} event${selectedEvents.length > 1 ? 's' : ''} scheduled`}
            </p>

            <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3">
              {selectedEvents.length === 0 ? (
                <div className="empty-state p-6" style={{ height: '100%', background: 'transparent', border: 'none' }}>
                  <CalendarIcon size={32} className="text-muted mb-3 opacity-20" />
                  <p className="text-sm text-muted">Enjoy your free time.</p>
                </div>
              ) : (
                selectedEvents.map(evt => {
                    const evtTime = new Intl.DateTimeFormat('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  }).format(new Date(evt.eventDate))
                  return (
                    <Link key={evt.id} href={`/events/${evt.id}`} className="group">
                      <div className="p-3 rounded-md bg-input border transition-colors hover:border-accent" style={{ borderColor: 'var(--border-light)' }}>
                        <div className="font-medium text-sm text-primary group-hover:text-accent-light transition-colors mb-1 truncate">{evt.title}</div>
                        <div className="flex items-center gap-1 text-xs text-secondary">
                          <Clock size={12} /> {evtTime}
                        </div>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
            
            <Link href={`/events/new?date=${selectedDate.toISOString()}`} className="btn btn-secondary w-full mt-4 flex justify-center">
              <Plus size={14} /> Add Event
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
