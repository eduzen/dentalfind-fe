import { ApiError } from '../api/client'
import {
  appsAccountsApiFinishGoogleSignup,
  appsAccountsApiGetGoogleSignup,
  appsAccountsApiRegister,
} from '../api/generated/auth/auth'
import type {
  GoogleSignupIn,
  GoogleSignupStatusOut,
  LoginIn,
  Profession,
  UserOut,
} from '../api/generated/models'
import { csrfOptions, sessionOptions } from '../api/session'

export type SignupRole = 'professional' | 'practice'
export type SignupCredentials = LoginIn

type SignupName = { firstName: string; lastName: string }

export type ProfessionalSignupProfile = SignupName & {
  profession: Profession
  city: string
}

export type PracticeSignupProfile = SignupName & {
  practiceName: string
  city: string
  phone: string
}

export type SignupProfile =
  | ({ role: 'professional' } & ProfessionalSignupProfile)
  | ({ role: 'practice' } & PracticeSignupProfile)

function signupDetails(profile: SignupProfile): Omit<GoogleSignupIn, 'role'> {
  const name = { first_name: profile.firstName.trim(), last_name: profile.lastName.trim() }
  const city = profile.city.trim()

  if (profile.role === 'professional') {
    return { ...name, professional_profile: { profession: profile.profession, city } }
  }

  return {
    ...name,
    practice: { name: profile.practiceName.trim(), city, phone: profile.phone.trim() },
  }
}

export function register(credentials: SignupCredentials, profile: SignupProfile): Promise<UserOut> {
  return appsAccountsApiRegister({ ...credentials, ...signupDetails(profile) })
}

export async function getGoogleSignup(signal: AbortSignal): Promise<GoogleSignupStatusOut | null> {
  try {
    return await appsAccountsApiGetGoogleSignup({ ...sessionOptions, signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export async function finishGoogleSignup(profile: SignupProfile): Promise<UserOut> {
  return appsAccountsApiFinishGoogleSignup(
    { role: profile.role, ...signupDetails(profile) },
    await csrfOptions(),
  )
}
