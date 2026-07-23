import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import CalendarClient from './CalendarClient'

export const dynamic = 'force-dynamic'

export default async function CalendarPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Fetch all events for the user
  const events = await prisma.event.findMany({
    where: { userId: user.id },
    orderBy: { eventDate: 'asc' },
  })

  // Serialize dates for client component
  const serializedEvents = events.map(e => ({
    id: e.id,
    title: e.title,
    eventDate: e.eventDate.toISOString(),
    status: e.status,
  }))

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <CalendarClient initialEvents={serializedEvents} />
    </AppShell>
  )
}
