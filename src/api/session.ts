import { apiBaseUrl, ApiError } from './client'
import {
  appsAccountsApiCsrfToken,
  appsAccountsApiCurrentUser,
  appsAccountsApiLogin,
  appsAccountsApiLogout,
} from './generated/auth/auth'
import type { LoginIn, MessageOut, UserOut } from './generated/models'

export const sessionOptions = { credentials: 'include', cache: 'no-store' } as const

// Django rotates the CSRF token at login. Read a fresh token before each protected write.
export async function csrfOptions(): Promise<RequestInit> {
  const { csrf_token } = await appsAccountsApiCsrfToken(sessionOptions)
  return { ...sessionOptions, headers: { 'X-CSRFToken': csrf_token } }
}

export async function getSession(signal: AbortSignal): Promise<UserOut | null> {
  try {
    return await appsAccountsApiCurrentUser({ ...sessionOptions, signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export async function login(credentials: LoginIn): Promise<UserOut> {
  return appsAccountsApiLogin(credentials, await csrfOptions())
}

export async function logout(): Promise<MessageOut> {
  return appsAccountsApiLogout(await csrfOptions())
}

export const googleEnabled = import.meta.env?.VITE_GOOGLE_LOGIN_ENABLED === 'true'

export function googleStartUrl(role?: 'professional' | 'practice'): string {
  const query = new URLSearchParams(role ? { intent: 'signup', role } : { intent: 'login' })
  return `${apiBaseUrl}/api/auth/google/start?${query}`
}
