'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useToast } from '@/components/ToastProvider'

export default function ForgotPasswordPage() {
  const { success, error: showError } = useToast()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (!res.ok) {
        showError(data.error || 'Failed to send reset email')
        setLoading(false)
        return
      }

      setSubmitted(true)
      success('Reset email sent!')
    } catch {
      showError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card animate-fadeIn">
        <div className="auth-logo-area">
          <div className="auth-logo">E</div>
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 4 }}>Reset Password</h1>
            <p className="auth-subtitle">
              {submitted ? "Check your email" : "Enter your email to receive a reset link"}
            </p>
          </div>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
            <p style={{ color: '#a0a0c0', marginBottom: 24, lineHeight: 1.5 }}>
              If an account exists for <strong>{email}</strong>, we have sent a password reset link to it. 
              Please check your inbox (and spam folder).
            </p>
            <button 
              className="btn btn-secondary w-full"
              onClick={() => setSubmitted(false)}
            >
              Try another email
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reset-email">Email address</label>
              <input
                id="reset-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? (
                <><span className="loading-spinner" /> Sending…</>
              ) : (
                'Send reset link'
              )}
            </button>
          </form>
        )}

        <div className="auth-footer">
          Remembered your password?{' '}
          <Link href="/auth/login">Back to login</Link>
        </div>
      </div>
    </div>
  )
}
