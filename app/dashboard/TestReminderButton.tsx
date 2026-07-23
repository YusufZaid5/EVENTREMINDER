'use client'

import { useState } from 'react'
import { useToast } from '@/components/ToastProvider'
import { Beaker, Loader2 } from 'lucide-react'

export default function TestReminderButton({ userEmail }: { userEmail: string }) {
  const [loading, setLoading] = useState(false)
  const { success, error } = useToast()

  async function handleTest() {
    setLoading(true)
    try {
      const res = await fetch('/api/test-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      })

      if (!res.ok) throw new Error('Failed to send test')
      success('Test email sent! Check your inbox (and spam).')
    } catch {
      error('Failed to send test email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleTest}
      disabled={loading}
      className="btn btn-secondary btn-sm"
      title="Send test email to check SMTP"
    >
      {loading ? (
        <><Loader2 size={14} className="animate-spin" /> Sending...</>
      ) : (
        <><Beaker size={14} /> Test Reminder</>
      )}
    </button>
  )
}
