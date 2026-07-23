'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ToastProvider'

import { Calendar } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFieldError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setFieldError(data.error || 'Invalid credentials')
        showError(data.error || 'Invalid credentials')
        return
      }

      success('Welcome back!')
      router.push('/dashboard')
      router.refresh()
    } catch {
      setFieldError('Network error. Please try again.')
      showError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card animate-slide-up">
        <div className="auth-logo">
          <Calendar size={40} className="text-accent" />
        </div>
        <div className="text-center mb-8">
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Welcome back</h1>
          <p className="text-secondary">Sign in to your EventReminder account</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} id="login-form">
          <div className="form-group">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="login-password" style={{ margin: 0 }}>Password</label>
              <Link href="/auth/forgot-password" style={{ fontSize: '13px', color: '#8b5cf6', textDecoration: 'none' }}>Forgot password?</Link>
            </div>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              minLength={6}
            />
          </div>

          {fieldError && (
            <p className="form-error">⚠ {fieldError}</p>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full"
            disabled={loading}
            id="login-submit-btn"
          >
            {loading ? (
              <><span className="loading-spinner" /> Signing in…</>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <div className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup">Create one free</Link>
        </div>
      </div>
    </div>
  )
}
