import { redirect, notFound } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import EventDetailClient from './EventDetailClient'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const event = await prisma.event.findFirst({
    where: { id, userId: user.id },
  })

  if (!event) notFound()

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <div className="page-container" style={{ maxWidth: 680 }}>
        <EventDetailClient event={event} />
      </div>
    </AppShell>
  )
}
