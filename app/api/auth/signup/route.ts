import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken, getSessionCookieName } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const cleanEmail = String(email).trim().toLowerCase()

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } })
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 400 })
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        password: hashPassword(password),
      },
    })

    // Generate session token
    const token = signToken(user.id, user.email)

    const response = NextResponse.json({ success: true, user: { id: user.id, email: user.email } })

    // Set HTTP-only cookie
    response.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 3600,
    })

    return response
  } catch (err) {
    console.error('[API Signup Error]', err)
    return NextResponse.json({ error: 'Failed to create account. Please try again.' }, { status: 500 })
  }
}
