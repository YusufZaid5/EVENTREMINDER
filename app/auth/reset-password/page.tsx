'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ToastProvider'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const { success, error: showError } = useToast()
  
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  if (!token) {
    return (
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <p style={{ color: '#ef4444', marginBottom: 24 }}>Missing reset token.</p>
        <Link href="/auth/forgot-password" className="btn btn-secondary w-full">
          Request a new link
        </Link>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      showError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      })

      const data = await res.json()

      if (!res.ok) {
        showError(data.error || 'Failed to reset password')
        setLoading(false)
        return
      }

      success('Password successfully reset!')
      router.push('/auth/login')
    } catch {
      showError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="new-password">New Password</label>
        <input
          id="new-password"
          type="password"
          className="input"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <div className="form-group">
        <label htmlFor="confirm-password">Confirm New Password</label>
        <input
          id="confirm-password"
          type="password"
          className="input"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-lg w-full"
        disabled={loading}
      >
        {loading ? (
          <><span className="loading-spinner" /> Updating…</>
        ) : (
          'Update Password'
        )}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card animate-fadeIn">
        <div className="auth-logo-area">
          <div className="auth-logo">E</div>
          <div>
            <h1 style={{ fontSize: 24, marginBottom: 4 }}>Set New Password</h1>
            <p className="auth-subtitle">Choose a new password for your account</p>
          </div>
        </div>

        <Suspense fallback={<div className="loading-spinner mx-auto block my-8" />}>
          <ResetPasswordForm />
        </Suspense>

      </div>
    </div>
  )
}
