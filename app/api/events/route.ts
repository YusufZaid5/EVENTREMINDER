import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { title, eventDate, notes, reminderOffsetMinutes } = body

    if (!title || !eventDate) {
      return NextResponse.json({ error: 'Title and event date are required' }, { status: 400 })
    }

    const dt = new Date(eventDate)
    if (dt <= new Date()) {
      return NextResponse.json({ error: 'Event date must be in the future' }, { status: 400 })
    }

    const event = await prisma.event.create({
      data: {
        userId: user.id,
        title: title.trim(),
        eventDate: dt,
        notes: notes?.trim() || null,
        reminderOffsetMinutes: Math.max(1, parseInt(reminderOffsetMinutes) || 10),
        status: 'UPCOMING',
        channels: Array.isArray(body.channels) && body.channels.length > 0
          ? body.channels.join(',')
          : 'email,push,in_app',
      },
    })

    return NextResponse.json({ event }, { status: 201 })
  } catch (err) {
    console.error('[Events POST]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const events = await prisma.event.findMany({
      where: { userId: user.id },
      orderBy: { eventDate: 'asc' },
    })

    return NextResponse.json({ events })
  } catch (err) {
    console.error('[Events GET]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
