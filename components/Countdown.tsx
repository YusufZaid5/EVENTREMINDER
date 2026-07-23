'use client'

import { useEffect, useState } from 'react'

interface CountdownProps {
  targetDate: Date
  className?: string
}

export default function Countdown({ targetDate, className }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState('')
  const [variant, setVariant] = useState<'normal' | 'soon' | 'past'>('normal')

  useEffect(() => {
    function update() {
      const now = Date.now()
      const diff = targetDate.getTime() - now

      if (diff <= 0) {
        setTimeLeft('Event started')
        setVariant('past')
        return
      }

      const totalMinutes = Math.floor(diff / 60000)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = totalMinutes % 60
      const seconds = Math.floor((diff % 60000) / 1000)

      if (diff <= 30 * 60 * 1000) {
        setVariant('soon')
      } else {
        setVariant('normal')
      }

      if (hours > 24) {
        const days = Math.floor(hours / 24)
        setTimeLeft(`in ${days}d ${hours % 24}h`)
      } else if (hours > 0) {
        setTimeLeft(`in ${hours}h ${minutes}m`)
      } else if (minutes > 0) {
        setTimeLeft(`in ${minutes}m ${seconds}s`)
      } else {
        setTimeLeft(`in ${seconds}s`)
      }
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [targetDate])

  return (
    <span className={`event-countdown ${variant} ${className || ''}`}>
      {variant === 'past' ? '✓ Complete' : timeLeft}
    </span>
  )
}
