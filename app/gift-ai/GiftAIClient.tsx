'use client'

import { useState } from 'react'
import { useToast } from '@/components/ToastProvider'
import { formatDistanceToNow } from '@/lib/utils'
import { Sparkles, Gift, ChevronDown, ChevronUp, History, Loader2, DollarSign } from 'lucide-react'

const OCCASIONS = [
  'Birthday', 'Anniversary', 'Wedding', 'Graduation', 'Christmas',
  'Valentine\'s Day', 'Mother\'s Day', 'Father\'s Day', 'Baby Shower',
  'Housewarming', 'Retirement', 'Just Because',
]

interface GiftSuggestion {
  emoji: string
  title: string
  description: string
  priceRange: string
  reason: string
}

interface GiftRequest {
  id: string
  recipientInterests: string
  occasion: string
  budgetMin: number
  budgetMax: number
  suggestions: GiftSuggestion[]
  createdAt: string | Date
}

interface Props {
  initialHistory: GiftRequest[]
}

export default function GiftAIClient({ initialHistory }: Props) {
  const { success, error } = useToast()

  const [interests, setInterests] = useState('')
  const [occasion, setOccasion] = useState('')
  const [budgetMin, setBudgetMin] = useState(25)
  const [budgetMax, setBudgetMax] = useState(100)
  const [loading, setLoading] = useState(false)

  const [suggestions, setSuggestions] = useState<GiftSuggestion[] | null>(null)
  const [history, setHistory] = useState<GiftRequest[]>(initialHistory)
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!interests.trim() || !occasion) {
      error('Please fill in recipient interests and occasion')
      return
    }
    if (budgetMin >= budgetMax) {
      error('Max budget must be greater than min budget')
      return
    }

    setLoading(true)
    setSuggestions(null)

    try {
      const res = await fetch('/api/gift/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientInterests: interests, occasion, budgetMin, budgetMax }),
      })

      const data = await res.json()
      if (!res.ok) {
        error(data.error || 'Failed to generate gift ideas')
        return
      }

      setSuggestions(data.suggestions)
      success('Gift ideas generated! Notifications sent.')

      // Add to history
      setHistory((prev) => [{
        id: data.giftRequestId,
        recipientInterests: interests,
        occasion,
        budgetMin,
        budgetMax,
        suggestions: data.suggestions,
        createdAt: new Date().toISOString(),
      }, ...prev.slice(0, 9)])
    } catch {
      error('Failed to generate gift ideas. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-8)' }}>
      {/* Form */}
      <div className="card animate-slide-up">
        <h2 style={{ marginBottom: 'var(--space-6)', fontSize: 20 }}>Find the Perfect Gift</h2>

        <form onSubmit={handleSubmit} id="gift-ai-form">
          <div className="form-group">
            <label htmlFor="recipient-interests">Recipient&apos;s Interests</label>
            <textarea
              id="recipient-interests"
              className="input"
              placeholder="e.g. loves hiking, reading sci-fi novels, cooking Italian food, photography…"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label htmlFor="occasion-select">Occasion</label>
              <select
                id="occasion-select"
                className="input"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                required
              >
                <option value="">Select occasion…</option>
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>
                Budget Range:{' '}
                <span className="text-primary font-semibold ml-1">
                  ${budgetMin} – ${budgetMax}
                </span>
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 24 }}>Min</span>
                  <input
                    id="budget-min"
                    type="range"
                    min={0}
                    max={500}
                    step={5}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 24 }}>Max</span>
                  <input
                    id="budget-max"
                    type="range"
                    min={0}
                    max={1000}
                    step={10}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="generate-gifts-btn"
            >
              {loading ? (
                <><Loader2 className="animate-spin" size={16} /> Generating ideas…</>
              ) : (
                <><Sparkles size={16} /> Generate Gift Ideas</>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="animate-fade-in">
          <div style={{ marginBottom: 16, color: 'var(--text-muted)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Loader2 className="animate-spin" size={16} />
            AI is thinking of perfect gift ideas…
          </div>
          <div className="event-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card">
                <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 8, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 20, width: '70%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 60, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 16, width: '40%' }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions && !loading && (
        <div className="animate-slide-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'var(--space-5)' }}>
            <h2 style={{ fontSize: 18 }}>Gift Ideas for {occasion}</h2>
            <span className="badge badge-success">{suggestions.length} ideas</span>
          </div>
          <div className="event-grid">
            {suggestions.map((gift, i) => (
              <div key={i} className="card" style={{ padding: 'var(--space-5)' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{gift.emoji}</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>{gift.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{gift.description}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.4, padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', marginBottom: 12 }}>
                  <Sparkles size={12} className="inline mr-1 text-accent" /> {gift.reason}
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold text-accent-light">
                  <DollarSign size={14} /> {gift.priceRange}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="animate-slide-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-5)' }}>
            <History size={18} className="text-muted" />
            <h2 style={{ fontSize: 18 }}>Past Recommendations</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {history.map((req) => (
              <div
                key={req.id}
                className="card"
                style={{ cursor: 'pointer', padding: 'var(--space-4)' }}
                onClick={() => setExpandedHistoryId(expandedHistoryId === req.id ? null : req.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                      {req.occasion} <span className="text-muted font-normal mx-1">•</span> <span className="text-accent-light">${req.budgetMin}–${req.budgetMax}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {req.recipientInterests.slice(0, 80)}{req.recipientInterests.length > 80 ? '…' : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <span className="badge badge-muted">{(req.suggestions as GiftSuggestion[]).length} ideas</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {formatDistanceToNow(new Date(req.createdAt))} ago
                    </span>
                    {expandedHistoryId === req.id ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
                  </div>
                </div>

                {expandedHistoryId === req.id && (
                  <div className="event-grid" style={{ marginTop: 'var(--space-5)' }} onClick={(e) => e.stopPropagation()}>
                    {(req.suggestions as GiftSuggestion[]).map((gift, i) => (
                      <div key={i} className="card" style={{ background: 'var(--bg-input)' }}>
                        <div style={{ fontSize: 24, marginBottom: 8 }}>{gift.emoji}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{gift.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{gift.description}</div>
                        <div className="text-accent-light" style={{ fontSize: 12, fontWeight: 600 }}>{gift.priceRange}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length === 0 && !suggestions && (
        <div className="empty-state">
          <div className="empty-icon">
            <Gift />
          </div>
          <h3>No recommendations yet</h3>
          <p>Fill in the form above to generate your first AI-powered gift ideas.</p>
        </div>
      )}
    </div>
  )
}
