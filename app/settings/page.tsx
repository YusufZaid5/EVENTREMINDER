import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import AppShell from '@/components/AppShell'
import SettingsNotifications from './SettingsNotifications'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  return (
    <AppShell userEmail={user.email} userId={user.id}>
      <div className="animate-slide-up">
        <div className="page-header">
          <div>
            <h1 style={{ fontSize: 28, marginBottom: 4 }}>Settings</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your account and preferences.</p>
          </div>
        </div>

        <div className="card" style={{ maxWidth: 600 }}>
          <h2 style={{ fontSize: 18, marginBottom: 'var(--space-6)' }}>Profile Information</h2>
          
          <div className="form-group">
            <label>Email Address</label>
            <input type="text" className="input" value={user.email} disabled readOnly />
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              Your email is used for login and receiving reminders.
            </p>
          </div>

          <hr style={{ margin: 'var(--space-6) 0', borderTop: '1px solid var(--border)', border: 'none', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: 'var(--border)' }} />

          <h2 style={{ fontSize: 18, marginBottom: 'var(--space-6)' }}>Notifications</h2>
          
          <SettingsNotifications />
        </div>
      </div>
    </AppShell>
  )
}
