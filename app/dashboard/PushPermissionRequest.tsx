'use client'

import { useEffect, useState } from 'react'
import { useToast } from '@/components/ToastProvider'

export default function PushPermissionRequest() {
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { success, error, info } = useToast()

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      setShow(true)
    }
  }, [])

  async function requestPermission() {
    setLoading(true)
    try {
      const permission = await Notification.requestPermission()

      if (permission !== 'granted') {
        info('Push notifications blocked — you can still get email reminders.')
        setShow(false)
        return
      }

      // Register service worker and subscribe
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.register('/sw.js')
        await navigator.serviceWorker.ready

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
          ) as unknown as BufferSource,
        })

        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subscription),
        })

        success('🔔 Push notifications enabled!')
      }

      setShow(false)
    } catch (err) {
      console.error('Push setup error:', err)
      error('Could not enable push notifications.')
    } finally {
      setLoading(false)
    }
  }

  if (!show) return null

  return (
    <div
      style={{
        background: 'var(--accent-dim)',
        border: '1px solid var(--border-accent)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 20px',
        marginBottom: 'var(--space-6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      <div>
        <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)', fontSize: 14 }}>
          🔔 Enable push notifications
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Get instant alerts even when the tab is closed
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setShow(false)}
          id="push-dismiss-btn"
        >
          Later
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={requestPermission}
          disabled={loading}
          id="push-enable-btn"
        >
          {loading ? <span className="loading-spinner" /> : 'Enable notifications'}
        </button>
      </div>
    </div>
  )
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)))
}
