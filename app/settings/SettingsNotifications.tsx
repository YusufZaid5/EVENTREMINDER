'use client'

import { useEffect, useState } from 'react'
import { useToast } from '@/components/ToastProvider'
import { Bell, BellOff, Loader2 } from 'lucide-react'

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)))
}

export default function SettingsNotifications() {
  const { success, error, info } = useToast()

  // null = unknown (checking), 'granted' | 'denied' | 'default'
  const [pushState, setPushState] = useState<NotificationPermission | null>(null)
  const [loading, setLoading] = useState(false)
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setSupported(false)
      return
    }
    setPushState(Notification.permission)
  }, [])

  const pushEnabled = pushState === 'granted'

  async function enablePush() {
    setLoading(true)
    try {
      const permission = await Notification.requestPermission()
      setPushState(permission)

      if (permission !== 'granted') {
        info('Push notifications blocked. You can change this in your browser site settings.')
        return
      }

      const registration = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
        ) as unknown as BufferSource,
      })

      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription),
      })

      if (!res.ok) throw new Error('Failed to save subscription')

      success('Push notifications enabled! You\'ll get browser alerts for upcoming events.')
    } catch (err) {
      console.error('Push setup error:', err)
      error('Could not enable push notifications. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function disablePush() {
    setLoading(true)
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        const sub = await registration.pushManager.getSubscription()
        if (sub) await sub.unsubscribe()
      }
      info('Push notifications disabled for this device.')
      // Permission stays granted but we've unsubscribed
      setPushState('default')
    } catch {
      error('Failed to disable push notifications.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Email Notifications — always on */}
      <div style={rowStyle}>
        <div>
          <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 2 }}>Email Notifications</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Receive reminders straight to your inbox</div>
        </div>
        {/* Always-on toggle */}
        <div style={toggleContainerStyle(true)} title="Email notifications are always enabled">
          <div style={toggleThumbStyle(true)} />
        </div>
      </div>

      {/* Push Notifications — functional */}
      <div style={rowStyle}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
          <div>
            <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 2 }}>
              Push Notifications
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {!supported
                ? 'Not supported in this browser'
                : pushState === 'denied'
                ? 'Blocked in browser settings — click the 🔒 lock icon in the address bar to allow'
                : pushState === 'granted'
                ? 'Enabled — you\'ll get alerts on this device'
                : 'Get instant browser alerts even when the tab is closed'}
            </div>
          </div>
        </div>

        {supported && pushState !== 'denied' ? (
          <button
            onClick={pushEnabled ? disablePush : enablePush}
            disabled={loading || pushState === null}
            style={{ background: 'none', border: 'none', cursor: loading ? 'wait' : 'pointer', padding: 0 }}
            title={pushEnabled ? 'Disable push notifications' : 'Enable push notifications'}
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin text-muted" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <div style={toggleContainerStyle(pushEnabled)}>
                <div style={toggleThumbStyle(pushEnabled)} />
              </div>
            )}
          </button>
        ) : (
          /* Denied or unsupported — show a static off toggle */
          <div
            style={{ ...toggleContainerStyle(false), cursor: 'not-allowed', opacity: 0.5 }}
            title={!supported ? 'Not supported' : 'Blocked — change in browser settings'}
          >
            <div style={toggleThumbStyle(false)} />
          </div>
        )}
      </div>

      {pushState === 'denied' && (
        <div style={{
          background: 'var(--warning-dim)',
          border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          fontSize: 13,
          color: 'var(--warning)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
        }}>
          <BellOff size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            Push notifications are blocked by your browser. Click the <strong>🔒 lock icon</strong> in the address bar, set Notifications to <strong>Allow</strong>, then reload the page.
          </span>
        </div>
      )}
    </div>
  )
}

// Style helpers
function toggleContainerStyle(on: boolean): React.CSSProperties {
  return {
    width: 40,
    height: 24,
    background: on ? 'var(--accent)' : 'var(--bg-card-hover)',
    border: `1px solid ${on ? 'var(--accent)' : 'var(--border-light)'}`,
    borderRadius: 12,
    position: 'relative',
    transition: 'background 0.2s, border-color 0.2s',
    flexShrink: 0,
  }
}

function toggleThumbStyle(on: boolean): React.CSSProperties {
  return {
    width: 20,
    height: 20,
    background: '#fff',
    borderRadius: '50%',
    position: 'absolute',
    top: 1,
    left: on ? 17 : 1,
    transition: 'left 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
  }
}

const rowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 16,
}
