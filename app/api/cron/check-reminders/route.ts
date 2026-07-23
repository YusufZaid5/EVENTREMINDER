import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendReminderEmail } from '@/lib/notifications/email'
import { sendEventReminderPush } from '@/lib/notifications/push'
import { createInAppReminder } from '@/lib/notifications/inApp'
import type { PushSubscription as WebPushSubscription } from 'web-push'

// This endpoint is called every minute by cron-job.org
// Protected by CRON_SECRET header or query param
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  const { searchParams } = new URL(request.url)
  const querySecret = searchParams.get('secret')

  const secret = process.env.CRON_SECRET
  if (
    secret &&
    authHeader !== `Bearer ${secret}` &&
    querySecret !== secret
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const results: { eventId: string; status: string }[] = []

  try {
    // Find all UPCOMING events where the reminder should fire now
    // i.e., eventDate - reminderOffsetMinutes <= now < eventDate
    const events = await prisma.event.findMany({
      where: {
        status: 'UPCOMING',
        eventDate: { gte: now }, // event hasn't started yet
      },
    })

    // Filter: reminder time has passed (eventDate - offset <= now)
    const dueEvents = events.filter((event) => {
      const reminderTime = new Date(
        event.eventDate.getTime() - event.reminderOffsetMinutes * 60 * 1000
      )
      return reminderTime <= now
    })

    if (dueEvents.length === 0) {
      return NextResponse.json({ checked: events.length, fired: 0, results: [] })
    }

    for (const event of dueEvents) {
      const channelsFired: string[] = []
      const eventChannels = event.channels ? event.channels.split(',') : ['email', 'push', 'in_app']

      try {
        // Get user email from Prisma (local DB)
        const user = await prisma.user.findUnique({ where: { id: event.userId } })
        const userEmail = user?.email

        // 1. Email notification
        if (eventChannels.includes('email') && userEmail) {
          const emailResult = await sendReminderEmail({
            to: userEmail,
            eventTitle: event.title,
            eventDate: event.eventDate,
            minutesBefore: event.reminderOffsetMinutes,
          })
          if (emailResult.success) {
            channelsFired.push('email')
          } else {
            console.error(`[Cron] Failed to send email to ${userEmail} for event ${event.id}:`, emailResult.error)
          }
        }

        // 2. Push notification
        if (eventChannels.includes('push')) {
          const pushSub = await prisma.pushSubscription.findUnique({
            where: { userId: event.userId },
          })
          if (pushSub?.subscription) {
            const pushResult = await sendEventReminderPush(
              pushSub.subscription as unknown as WebPushSubscription,
              event.title,
              event.reminderOffsetMinutes
            )
            if (pushResult.success) channelsFired.push('push')
          }
        }

        // 3. In-app notification
        if (eventChannels.includes('in_app')) {
          channelsFired.push('in_app')
          await createInAppReminder(
            event.userId,
            `⏰ Reminder: ${event.title}`,
            channelsFired,
            event.id
          )
        }

        // Mark event as REMINDED
        await prisma.event.update({
          where: { id: event.id },
          data: { status: 'REMINDED' },
        })

        results.push({ eventId: event.id, status: 'reminded' })
      } catch (eventErr) {
        console.error(`[Cron] Error processing event ${event.id}:`, eventErr)
        results.push({ eventId: event.id, status: 'error' })
      }
    }

    // Also mark fully past UPCOMING events as PAST
    await prisma.event.updateMany({
      where: {
        status: 'UPCOMING',
        eventDate: { lt: now },
      },
      data: { status: 'PAST' },
    })

    return NextResponse.json({
      checked: events.length,
      fired: results.filter((r) => r.status === 'reminded').length,
      results,
    })
  } catch (err) {
    console.error('[Cron] Fatal error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
