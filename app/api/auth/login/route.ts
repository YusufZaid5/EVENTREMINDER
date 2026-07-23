import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken, getSessionCookieName } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const cleanEmail = String(email).trim().toLowerCase()
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } })

    if (!user || user.password !== hashPassword(password)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const token = signToken(user.id, user.email)
    const response = NextResponse.json({ success: true, user: { id: user.id, email: user.email } })

    response.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 3600,
    })

    return response
  } catch (err) {
    console.error('[API Login Error]', err)
    return NextResponse.json({ error: 'Failed to sign in. Please try again.' }, { status: 500 })
  }
}
