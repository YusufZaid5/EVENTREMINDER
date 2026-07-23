import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getRecentReminders, getUnreadCount } from '@/lib/notifications/inApp'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [reminders, unreadCount] = await Promise.all([
      getRecentReminders(user.id, 20),
      getUnreadCount(user.id),
    ])

    return NextResponse.json({ reminders, unreadCount })
  } catch (err) {
    console.error('[Notifications GET]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
