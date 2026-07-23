import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendPasswordResetEmail } from '@/lib/notifications/email'
import crypto from 'crypto'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      // Don't reveal if the user exists or not for security reasons
      return NextResponse.json({ success: true })
    }

    // Generate secure token
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60) // 1 hour from now

    // Save token to database
    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt,
      },
    })

    // Construct reset link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const resetLink = `${baseUrl}/auth/reset-password?token=${token}`

    // Send email
    const emailResult = await sendPasswordResetEmail(user.email, resetLink)
    
    if (!emailResult.success) {
      console.error('[ForgotPassword] Failed to send email:', emailResult.error)
      return NextResponse.json({ error: 'Failed to send reset email. Please try again later.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[ForgotPassword] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
