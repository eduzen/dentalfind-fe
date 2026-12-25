import { apiFetchWithCsrf } from '../api/client'

type LoginCredentials = {
  email: string
  password: string
}

type ProfessionalProfile = {
  profession: 'dentist' | 'hygienist' | 'receptionist'
  city: string
}

type AuthUser = {
  id: number
  email: string
  is_active: boolean
  first_name: string
  last_name: string
  professional_profile: ProfessionalProfile | null
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  return apiFetchWithCsrf<AuthUser>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}
