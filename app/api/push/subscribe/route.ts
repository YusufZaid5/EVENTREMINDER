import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const subscription = await request.json()

    if (!subscription?.endpoint) {
      return NextResponse.json({ error: 'Invalid subscription object' }, { status: 400 })
    }

    const subJson = subscription as unknown as Prisma.InputJsonValue

    await prisma.pushSubscription.upsert({
      where: { userId: user.id },
      update: { subscription: subJson },
      create: { userId: user.id, subscription: subJson },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[Push Subscribe]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
