import webpush from 'web-push'

if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(
      process.env.VAPID_EMAIL || 'mailto:admin@eventreminder.app',
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    )
  } catch (e) {
    console.warn('Failed to set VAPID details for web-push:', e)
  }
} else {
  console.warn('VAPID keys not configured, push notifications will not work.')
}

interface SendPushOptions {
  subscription: webpush.PushSubscription
  title: string
  body: string
  icon?: string
  badge?: string
  tag?: string
  data?: Record<string, unknown>
}

export async function sendPushNotification({
  subscription,
  title,
  body,
  icon = '/icon-192.png',
  badge = '/icon-72.png',
  tag,
  data,
}: SendPushOptions) {
  const payload = JSON.stringify({
    title,
    body,
    icon,
    badge,
    tag: tag || 'event-reminder',
    data: data || {},
  })

  try {
    await webpush.sendNotification(subscription, payload)
    return { success: true }
  } catch (error) {
    console.error('[Push] Failed to send push notification:', error)
    return { success: false, error }
  }
}

export async function sendEventReminderPush(
  subscription: webpush.PushSubscription,
  eventTitle: string,
  minutesBefore: number
) {
  return sendPushNotification({
    subscription,
    title: `⏰ Reminder: ${eventTitle}`,
    body: `Starting in ${minutesBefore} minute${minutesBefore !== 1 ? 's' : ''}`,
    tag: `event-${eventTitle}`,
  })
}

export async function sendGiftReadyPush(subscription: webpush.PushSubscription) {
  return sendPushNotification({
    subscription,
    title: '🎁 Gift ideas are ready!',
    body: 'Your personalized gift recommendations are waiting for you.',
    tag: 'gift-ready',
  })
}
