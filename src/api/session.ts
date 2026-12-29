import { apiBaseUrl, ApiError, apiFetchWithCsrf } from './client'
import { appsAccountsApiCurrentUser } from './generated/auth/auth'
import type { MessageOut, UserOut } from './generated/models'

export const sessionOptions = { credentials: 'include', cache: 'no-store' } as const

export async function getSession(signal: AbortSignal): Promise<UserOut | null> {
  try {
    return await appsAccountsApiCurrentUser({ ...sessionOptions, signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export function logout(): Promise<MessageOut> {
  return apiFetchWithCsrf<MessageOut>('/api/auth/logout', { ...sessionOptions, method: 'POST' })
}

export const googleEnabled = import.meta.env?.VITE_GOOGLE_LOGIN_ENABLED === 'true'

export function googleStartUrl(role?: 'professional' | 'practice'): string {
  const query = new URLSearchParams(role ? { intent: 'signup', role } : { intent: 'login' })
  return `${apiBaseUrl}/api/auth/google/start?${query}`
}
