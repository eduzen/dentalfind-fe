export const signupProfessions = [
  'dentist',
  'hygienist',
  'dental_assistant',
  'prevention_assistant',
  'receptionist',
  'other',
] as const

export type SignupProfession = (typeof signupProfessions)[number]

export function isSignupProfession(value: unknown): value is SignupProfession {
  return signupProfessions.some((profession) => profession === value)
}
