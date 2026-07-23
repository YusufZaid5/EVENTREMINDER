import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { markAllRead } from '@/lib/notifications/inApp'

export async function POST() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await markAllRead(user.id)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[Mark Read]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
