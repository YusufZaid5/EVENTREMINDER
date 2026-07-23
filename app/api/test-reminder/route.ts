import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendTestEmail } from '@/lib/notifications/email'
import { sendPushNotification } from '@/lib/notifications/push'
import { createInAppReminder } from '@/lib/notifications/inApp'
import type { PushSubscription as WebPushSubscription } from 'web-push'

export async function POST() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const results: Record<string, unknown> = {}
    const channelsFired: string[] = []

    // 1. Email
    if (user.email) {
      const emailResult = await sendTestEmail(user.email)
      results.email = emailResult
      if (emailResult.success) {
        channelsFired.push('email')
      } else {
        return NextResponse.json({ error: emailResult.error }, { status: 400 })
      }
    }

    // 2. Push notification
    const pushSub = await prisma.pushSubscription.findUnique({
      where: { userId: user.id },
    })
    if (pushSub?.subscription) {
      const pushResult = await sendPushNotification({
        subscription: pushSub.subscription as unknown as WebPushSubscription,
        title: '🧪 Test Reminder',
        body: 'Your EventReminder notifications are working!',
        tag: 'test-reminder',
      })
      results.push = pushResult
      if (pushResult.success) channelsFired.push('push')
    } else {
      results.push = { skipped: true, reason: 'No push subscription found' }
    }

    channelsFired.push('in_app')
    const inAppResult = await createInAppReminder(
      user.id,
      '🧪 Test Reminder: Your notifications are working!',
      channelsFired
    )
    results.inApp = inAppResult

    return NextResponse.json({ success: true, channelsFired, results })
  } catch (err) {
    console.error('[Test Reminder]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
