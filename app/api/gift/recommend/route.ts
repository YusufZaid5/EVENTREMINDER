import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { sendGiftReadyEmail } from '@/lib/notifications/email'
import { sendGiftReadyPush } from '@/lib/notifications/push'
import { createInAppReminder } from '@/lib/notifications/inApp'
import type { PushSubscription as WebPushSubscription } from 'web-push'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

interface GiftSuggestion {
  emoji: string
  title: string
  description: string
  priceRange: string
  reason: string
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { recipientInterests, occasion, budgetMin, budgetMax } = body

    if (!recipientInterests || !occasion || budgetMin === undefined || budgetMax === undefined) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    // Build Gemini prompt
    const prompt = `You are a thoughtful gift recommendation expert. Generate exactly 5 personalized gift suggestions.

Recipient interests: ${recipientInterests}
Occasion: ${occasion}
Budget range: $${budgetMin} - $${budgetMax}

Respond ONLY with a valid JSON array (no markdown, no explanation) in this exact format:
[
  {
    "emoji": "🎁",
    "title": "Gift Name",
    "description": "2-3 sentence description of why this is a great gift",
    "priceRange": "$XX - $XX",
    "reason": "One sentence on why this fits the interests and occasion"
  }
]

Make the suggestions creative, specific, and well-priced within the budget. Use varied emojis.`

    let suggestions: GiftSuggestion[] = []

    try {
      if (!process.env.GEMINI_API_KEY) {
        // Fallback mock suggestions when API key not configured
        suggestions = [
          { emoji: '📚', title: 'Personalized Book Subscription', description: 'A curated monthly book subscription tailored to their reading preferences. Perfect for avid readers.', priceRange: `$${budgetMin} - $${Math.floor(budgetMax * 0.4)}`, reason: 'Great for someone who loves learning and reading' },
          { emoji: '🎨', title: 'Art Supply Kit', description: 'A premium collection of art supplies for creative expression. Includes paints, brushes, and a sketchpad.', priceRange: `$${Math.floor(budgetMax * 0.3)} - $${Math.floor(budgetMax * 0.6)}`, reason: 'Perfect for creative individuals' },
          { emoji: '🌱', title: 'Succulent Garden Set', description: 'A beautiful collection of low-maintenance succulents with decorative pots and care guide.', priceRange: `$${Math.floor(budgetMax * 0.2)} - $${Math.floor(budgetMax * 0.4)}`, reason: 'Ideal for plant lovers or anyone wanting to add greenery to their space' },
          { emoji: '🎮', title: 'Gaming Experience', description: 'A gift card for their favorite gaming platform or a new board game for group fun.', priceRange: `$${Math.floor(budgetMax * 0.3)} - $${budgetMax}`, reason: 'Great for entertainment and fun' },
          { emoji: '🍫', title: 'Gourmet Food Basket', description: 'A curated selection of premium chocolates, snacks, and specialty foods from around the world.', priceRange: `$${Math.floor(budgetMax * 0.3)} - $${Math.floor(budgetMax * 0.7)}`, reason: 'Universally appreciated and delightfully indulgent' },
        ]
      } else {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
        const result = await model.generateContent(prompt)
        const text = result.response.text().trim()

        // Extract JSON from response
        const jsonMatch = text.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          suggestions = JSON.parse(jsonMatch[0])
        }
      }
    } catch (aiErr) {
      console.error('[Gift AI] Generation error:', aiErr)
      return NextResponse.json({ error: 'AI generation failed. Please try again.' }, { status: 500 })
    }

    // Save to DB
    const giftRequest = await prisma.giftRequest.create({
      data: {
        userId: user.id,
        recipientInterests,
        occasion,
        budgetMin: parseInt(budgetMin),
        budgetMax: parseInt(budgetMax),
        suggestions: suggestions as unknown as Prisma.InputJsonValue,
      },
    })

    // Trigger "Gift ideas ready" notifications
    try {
      const channelsFired = ['in_app']
      if (user.email) channelsFired.push('email')
      const pushSub = await prisma.pushSubscription.findUnique({ where: { userId: user.id } })
      if (pushSub?.subscription) channelsFired.push('push')

      await createInAppReminder(
        user.id,
        '🎁 Gift ideas are ready!',
        channelsFired
      )
    } catch (notifErr) {
      console.error('[Gift Notify] Error:', notifErr)
    }

    return NextResponse.json({ suggestions, giftRequestId: giftRequest.id })
  } catch (err) {
    console.error('[Gift Recommend]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
