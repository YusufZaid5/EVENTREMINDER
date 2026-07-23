import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import GiftAIClient from './GiftAIClient'
import { Sparkles } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Gift AI — EventReminder' }

export default async function GiftAIPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const history = await prisma.giftRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  const formattedHistory = history.map((item) => ({
    ...item,
    suggestions: (item.suggestions as any) || [],
  }))

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="flex items-center gap-2">
              <Sparkles className="text-accent" />
              Gift AI
            </h1>
            <p>Let AI find the perfect gift — tailored to interests, occasion, and budget.</p>
          </div>
        </div>

        <GiftAIClient initialHistory={formattedHistory} />
      </div>
    </AppShell>
  )
}
