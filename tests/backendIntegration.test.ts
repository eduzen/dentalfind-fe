import { afterEach, expect, test } from 'bun:test'
import { login } from '../src/api/session'
import { finishGoogleSignup, register } from '../src/services/signup'
import { toOpportunity, vacancySearch } from '../src/components/opportunities/liveOpportunities'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

const professional = {
  role: 'professional',
  firstName: ' Jamie ',
  lastName: 'Smith',
  profession: 'prevention_assistant',
  city: ' Amsterdam ',
} as const

const credentials = { email: 'jamie@example.com', password: 'a test-only password' }

const details = {
  first_name: 'Jamie',
  last_name: 'Smith',
  professional_profile: { profession: 'prevention_assistant', city: 'Amsterdam' },
}

test('email signup sends only the selected journey in Django field names', async () => {
  const requests: unknown[] = []
  globalThis.fetch = async (input, init) => {
    expect(new URL(String(input)).pathname).toBe('/api/auth/register')
    expect(init?.method).toBe('POST')
    requests.push(JSON.parse(String(init?.body)))
    return Response.json({ email: credentials.email }, { status: 201 })
  }
  await register(credentials, professional)
  await register(credentials, {
    role: 'practice',
    firstName: 'Jamie',
    lastName: 'Smith',
    practiceName: 'Clinic ',
    city: 'Amsterdam',
    phone: '',
  })
  expect(requests).toEqual([
    { ...credentials, ...details },
    {
      ...credentials,
      first_name: 'Jamie',
      last_name: 'Smith',
      practice: { name: 'Clinic', city: 'Amsterdam', phone: '' },
    },
  ])
})

test('login and Google completion each fetch fresh CSRF and include session credentials', async () => {
  const calls: string[] = []
  let csrf = 0
  globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname
    calls.push(path)
    expect(init?.credentials).toBe('include')
    if (path === '/api/auth/csrf') {
      expect(init?.cache).toBe('no-store')
      return Response.json({ csrf_token: `token-${++csrf}` })
    }
    expect(new Headers(init?.headers).get('X-CSRFToken')).toBe(`token-${csrf}`)
    expect(JSON.parse(String(init?.body))).toEqual(
      path === '/api/auth/login' ? credentials : { role: 'professional', ...details },
    )
    return Response.json({ email: credentials.email })
  }
  await login(credentials)
  await finishGoogleSignup(professional)
  expect(calls).toEqual([
    '/api/auth/csrf',
    '/api/auth/login',
    '/api/auth/csrf',
    '/api/auth/google/signup',
  ])
})

test('maps a live vacancy without inventing a location or translating backend free text', () => {
  const item = toOpportunity({
    id: 42,
    role: 'hygienist',
    type: 'temporary',
    clinic: 'Test Dental',
    area: '',
    coordinates: null,
    time: 'Dinsdag',
    rate: '',
  })
  expect(item).toMatchObject({
    id: 'vacancy:42',
    vacancyId: 42,
    role: 'dentalHygienist',
    coordinates: null,
    initials: 'TD',
    time: { en: 'Dinsdag', nl: 'Dinsdag', es: 'Dinsdag' },
  })
  expect(vacancySearch(' Mondhygienist ', 'nl')).toBe('hygienist')
  expect(vacancySearch('auxiliar dental', 'es')).toBe('dental_assistant')
  expect(vacancySearch(' Test Dental ', 'en')).toBe('Test Dental')
})
