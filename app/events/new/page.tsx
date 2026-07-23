import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import AppShell from '@/components/AppShell'
import NewEventForm from './NewEventForm'

export const metadata = { title: 'New Event — EventReminder' }

export default async function NewEventPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <div className="page-container" style={{ maxWidth: 640 }}>
        <div className="page-header">
          <div>
            <h1>Create Event</h1>
            <p>Set a date, time, and reminder offset — we&apos;ll handle the rest.</p>
          </div>
        </div>

        <div className="card animate-slide-up">
          <NewEventForm />
        </div>
      </div>
    </AppShell>
  )
}
