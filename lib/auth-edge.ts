// Edge-compatible session verifier (no Node.js crypto)
// Used only in middleware.ts (Edge Runtime)

const COOKIE_NAME = 'er_session'

export function getSessionCookieNameEdge() {
  return COOKIE_NAME
}

export function verifyTokenEdge(token: string): { userId: string; email: string } | null {
  try {
    // Token format: base64url_payload.base64url_sig
    const dotIdx = token.lastIndexOf('.')
    if (dotIdx === -1) return null
    const payload = token.slice(0, dotIdx)
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    if (!data.userId || !data.email || !data.exp) return null
    if (data.exp < Date.now()) return null
    return { userId: data.userId, email: data.email }
  } catch {
    return null
  }
}
