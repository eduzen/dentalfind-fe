import { afterEach, expect, test } from 'bun:test'
import {
  approximateOrigin,
  fetchNearbyPage,
  manualOrigins,
  SessionChanged,
} from '../src/components/practices/nearbyPractices'

const originalFetch = globalThis.fetch
const preview = { access: 'preview', items: [], has_more: false, next_offset: null } as const

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('nearby discovery posts only the approximate origin and uses credentialed uncached requests', async () => {
  const origin = approximateOrigin({ latitude: 52.367614, longitude: 4.904127 })
  const controller = new AbortController()
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input))
    expect(url.pathname).toBe('/api/practices/nearby')
    expect(url.search).toBe('')
    expect(init?.method).toBe('POST')
    expect(init?.credentials).toBe('include')
    expect(init?.cache).toBe('no-store')
    expect(init?.signal).toBe(controller.signal)
    expect(JSON.parse(String(init?.body))).toEqual({
      latitude: 52.37,
      longitude: 4.9,
      radius_km: 10,
      offset: 0,
    })
    return Response.json(preview)
  }
  expect(await fetchNearbyPage(origin, 10, 0, null, controller.signal)).toEqual(preview)
})

test('a page returned for the wrong session tier is never accepted into the results', async () => {
  globalThis.fetch = async () => Response.json(preview)
  await expect(fetchNearbyPage(manualOrigins.Amsterdam, 10, 0, 7)).rejects.toBeInstanceOf(
    SessionChanged,
  )
  globalThis.fetch = async () => Response.json({ ...preview, access: 'full', next_offset: 25 })
  await expect(fetchNearbyPage(manualOrigins.Amsterdam, 10, 0, null)).rejects.toBeInstanceOf(
    SessionChanged,
  )
})

test('a revoked session while loading the next page triggers a session recheck', async () => {
  globalThis.fetch = async () =>
    Response.json({ detail: 'Sign in to browse more practices.' }, { status: 403 })
  await expect(fetchNearbyPage(manualOrigins.Amsterdam, 10, 25, 7)).rejects.toBeInstanceOf(
    SessionChanged,
  )
})
