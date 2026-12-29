import { apiFetch, apiFetchWithCsrf } from '../api/client'
import type { UserOut } from '../api/generated/models'

type LoginCredentials = {
  email: string
  password: string
}

export async function login(credentials: LoginCredentials): Promise<UserOut> {
  return apiFetchWithCsrf<UserOut>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}

export async function verifyEmail(token: string): Promise<UserOut> {
  return apiFetch<UserOut>('/api/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ token }),
  })
}

export async function resendVerification(email: string): Promise<void> {
  await apiFetch('/api/auth/resend-verification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ email }),
  })
}
