import assert from 'node:assert/strict'
import { afterEach, test } from 'bun:test'

import type { ApplicationOut, OpportunityOut } from '../src/api/generated/models'
import { applyToOpportunity, listOpportunities } from '../src/services/opportunitiesApi'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('maps generated backend vacancy data into card data', async () => {
  const listing: OpportunityOut = {
    id: 42,
    role: 'dental_assistant',
    clinic: 'North Dental',
    area: 'Amsterdam',
    coordinates: { latitude: 52.37, longitude: 4.9 },
    type: 'permanent',
    time: '4 days per week',
    rate: '€3,200 per month',
  }

  globalThis.fetch = async (url, init) => {
    assert.equal(String(url), 'http://localhost:8000/api/opportunities')
    assert.equal(init?.credentials, 'include')
    return Response.json([listing])
  }

  assert.deepEqual(await listOpportunities(), [
    {
      id: '42',
      role: 'dentalAssistant',
      clinic: 'North Dental',
      area: 'Amsterdam',
      coordinates: { latitude: 52.37, longitude: 4.9 },
      type: 'permanent',
      time: '4 days per week',
      rate: '€3,200 per month',
      color: 'peach',
      initials: 'ND',
    },
  ])
})

test('loads all pages from the paginated Django contract', async () => {
  const listing: OpportunityOut = {
    id: 1,
    role: 'dentist',
    clinic: 'North Dental',
    area: 'Amsterdam',
    coordinates: null,
    type: 'permanent',
    time: 'Full time',
    rate: 'On request',
  }
  const paths: string[] = []
  globalThis.fetch = async (input) => {
    const url = new URL(String(input))
    paths.push(url.pathname + url.search)
    const laterPage = url.searchParams.has('offset')
    return Response.json({ count: 2, items: [{ ...listing, id: laterPage ? 2 : 1 }] })
  }

  assert.deepEqual(
    (await listOpportunities()).map(({ id }) => id),
    ['1', '2'],
  )
  assert.deepEqual(paths, ['/api/opportunities', '/api/opportunities?offset=1'])
})

test('submits an application to the matching vacancy endpoint', async () => {
  const requests: { url: string; init: RequestInit | undefined }[] = []
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    requests.push({ url, init })
    if (url.endsWith('/api/auth/csrf')) {
      return Response.json({ csrf_token: 'csrf-token' })
    }

    const application: ApplicationOut = {
      id: 5,
      vacancy_id: 42,
      status: 'pending',
      created_at: '2025-01-01T10:00:00Z',
    }
    return Response.json(application, { status: 201 })
  }

  const application = await applyToOpportunity('42')

  assert.equal(application.vacancy_id, 42)
  assert.equal(requests[1]?.url, 'http://localhost:8000/api/opportunities/42/applications')
  assert.equal(requests[1]?.init?.method, 'POST')
  assert.equal(new Headers(requests[1]?.init?.headers).get('X-CSRFToken'), 'csrf-token')
})
