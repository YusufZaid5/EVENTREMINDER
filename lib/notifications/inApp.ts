import { prisma } from '@/lib/prisma'

export async function createInAppReminder(
  userId: string,
  title: string,
  channels: string[],
  eventId?: string | null
) {
  try {
    const reminder = await prisma.reminder.create({
      data: {
        userId,
        title,
        eventId: eventId || null,
        channels: Array.isArray(channels) ? channels.join(',') : channels,
        isRead: false,
      },
    })
    return { success: true, reminder }
  } catch (error) {
    console.error('[InApp] Failed to create in-app reminder:', error)
    return { success: false, error }
  }
}

export async function getUnreadCount(userId: string) {
  return prisma.reminder.count({
    where: { userId, isRead: false },
  })
}

export async function getRecentReminders(userId: string, limit = 20) {
  return prisma.reminder.findMany({
    where: { userId },
    include: { event: { select: { title: true, eventDate: true } } },
    orderBy: { sentAt: 'desc' },
    take: limit,
  })
}

export async function markAllRead(userId: string) {
  return prisma.reminder.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  })
}

export async function markReminderRead(reminderId: string, userId: string) {
  return prisma.reminder.updateMany({
    where: { id: reminderId, userId },
    data: { isRead: true },
  })
}
