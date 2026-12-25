import { apiBaseUrl, apiFetch, apiFetchWithCsrf } from '../api/client'
import type { GoogleSignupIn, GoogleSignupStatusOut, UserOut } from '../api/generated/models'
import type { SignupProfession } from '../components/signup/signupProfessions'

export type SignupRole = 'professional' | 'practice'

export type SignupCredentials = {
  email: string
  password: string
}

type SignupName = {
  firstName: string
  lastName: string
}

export type ProfessionalSignupProfile = SignupName & {
  profession: SignupProfession
  city: string
}

export type PracticeSignupProfile = SignupName & {
  practiceName: string
  city: string
  phone: string
}

export type SignupProfile =
  | (ProfessionalSignupProfile & { role: 'professional' })
  | (PracticeSignupProfile & { role: 'practice' })

const googleSignupPath = '/api/auth/google/signup'

export function googleSignupStartUrl(role: SignupRole): string {
  return `${apiBaseUrl}/api/auth/google/start?intent=signup&role=${role}`
}

export function getGoogleSignupStatus(signal: AbortSignal): Promise<GoogleSignupStatusOut> {
  return apiFetch<GoogleSignupStatusOut>(googleSignupPath, { signal, cache: 'no-store' })
}

function profilePayload(profile: SignupProfile): Omit<GoogleSignupIn, 'role'> {
  const name = { first_name: profile.firstName.trim(), last_name: profile.lastName.trim() }
  const city = profile.city.trim()

  return profile.role === 'professional'
    ? { ...name, professional_profile: { profession: profile.profession, city } }
    : {
        ...name,
        practice: { name: profile.practiceName.trim(), city, phone: profile.phone.trim() },
      }
}

export function registerSignup(
  credentials: SignupCredentials,
  profile: SignupProfile,
): Promise<UserOut> {
  return apiFetchWithCsrf<UserOut>('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: credentials.email.trim(),
      password: credentials.password,
      ...profilePayload(profile),
    }),
  })
}

export function completeGoogleSignup(profile: SignupProfile): Promise<UserOut> {
  return apiFetchWithCsrf<UserOut>(googleSignupPath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: profile.role, ...profilePayload(profile) }),
  })
}
