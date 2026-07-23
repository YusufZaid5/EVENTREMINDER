import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface Props {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, { params }: Props) {
  try {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { title, eventDate, notes, reminderOffsetMinutes } = body

    const existing = await prisma.event.findFirst({ where: { id, userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

    const event = await prisma.event.update({
      where: { id },
      data: {
        title: title?.trim() ?? existing.title,
        eventDate: eventDate ? new Date(eventDate) : existing.eventDate,
        notes: notes?.trim() || null,
        reminderOffsetMinutes: reminderOffsetMinutes
          ? Math.max(1, parseInt(reminderOffsetMinutes))
          : existing.reminderOffsetMinutes,
        status: eventDate && new Date(eventDate) > new Date() ? 'UPCOMING' : existing.status,
      },
    })

    return NextResponse.json({ event })
  } catch (err) {
    console.error('[Event PATCH]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Props) {
  try {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const existing = await prisma.event.findFirst({ where: { id, userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

    await prisma.event.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[Event DELETE]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(_req: Request, { params }: Props) {
  try {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const event = await prisma.event.findFirst({ where: { id, userId: user.id } })
    if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

    return NextResponse.json({ event })
  } catch (err) {
    console.error('[Event GET]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
