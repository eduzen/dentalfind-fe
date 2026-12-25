import assert from 'node:assert/strict'
import { afterEach, test } from 'bun:test'
import { resendVerification, verifyEmail } from '../src/services/authApi'
import {
  completeGoogleSignup,
  getGoogleSignupStatus,
  googleSignupStartUrl,
  registerSignup,
} from '../src/services/signupApi'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

function recordAuthRequests() {
  const requests: { path: string; init?: RequestInit }[] = []
  globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname
    requests.push({ path, init })
    if (path === '/api/auth/csrf') return Response.json({ csrf_token: 'csrf-fixture' })
    if (path === '/api/auth/google/signup' && !init?.method) {
      return Response.json({ role: 'practice', email: 'google@example.test', completed: false })
    }
    return Response.json({ email: 'person@example.test' })
  }
  return requests
}

test('email signup sends credentials and only the selected profile with a stable profession', async () => {
  const requests = recordAuthRequests()
  await registerSignup(
    { email: ' person@example.test ', password: 'fixture-password' },
    {
      role: 'professional',
      firstName: ' Jamie ',
      lastName: 'Dent',
      profession: 'prevention_assistant',
      city: 'Amsterdam',
    },
  )

  assert.deepEqual(
    requests.map(({ path }) => path),
    ['/api/auth/csrf', '/api/auth/register'],
  )
  assert.deepEqual(JSON.parse(String(requests[1]?.init?.body)), {
    email: 'person@example.test',
    password: 'fixture-password',
    first_name: 'Jamie',
    last_name: 'Dent',
    professional_profile: { profession: 'prevention_assistant', city: 'Amsterdam' },
  })
})

test('Google signup preserves role and session, sends CSRF, and never submits identity claims', async () => {
  const requests = recordAuthRequests()
  const start = new URL(googleSignupStartUrl('practice'))
  assert.equal(start.pathname, '/api/auth/google/start')
  assert.deepEqual(Object.fromEntries(start.searchParams), { intent: 'signup', role: 'practice' })

  const { signal } = new AbortController()
  const session = await getGoogleSignupStatus(signal)
  assert.equal(session.role, 'practice')
  assert.equal(requests[0]?.init?.signal, signal)
  assert.equal(requests[0]?.init?.credentials, 'include')

  await completeGoogleSignup({
    role: 'practice',
    firstName: 'Jamie',
    lastName: 'Dent',
    practiceName: ' North Dental ',
    city: 'Amsterdam',
    phone: '',
  })
  assert.deepEqual(
    requests.map(({ path }) => path),
    ['/api/auth/google/signup', '/api/auth/csrf', '/api/auth/google/signup'],
  )
  assert.equal(new Headers(requests[2]?.init?.headers).get('X-CSRFToken'), 'csrf-fixture')
  assert.deepEqual(JSON.parse(String(requests[2]?.init?.body)), {
    role: 'practice',
    first_name: 'Jamie',
    last_name: 'Dent',
    practice: { name: 'North Dental', city: 'Amsterdam', phone: '' },
  })
})

test('verification and resend use POST request bodies, never query parameters', async () => {
  const requests = recordAuthRequests()
  await verifyEmail('fixture-token')
  await resendVerification('person@example.test')
  assert.deepEqual(
    requests.map(({ path }) => path),
    ['/api/auth/verify-email', '/api/auth/resend-verification'],
  )
  assert.deepEqual(
    requests.map(({ init }) => init?.method),
    ['POST', 'POST'],
  )
  assert.equal(requests[0]?.init?.referrerPolicy, 'no-referrer')
  assert.deepEqual(JSON.parse(String(requests[0]?.init?.body)), { token: 'fixture-token' })
  assert.deepEqual(JSON.parse(String(requests[1]?.init?.body)), { email: 'person@example.test' })
})
