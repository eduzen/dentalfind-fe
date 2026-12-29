import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { ApiError } from '../../api/client'
import { getAppsAccountsApiCurrentUserQueryKey } from '../../api/generated/auth/auth'
import type {
  NearbyPracticeOut,
  NearbyPracticeSearchRadiusKm,
  NearbyPracticesOut,
} from '../../api/generated/models'
import { appsPracticesApiNearbyPractices } from '../../api/generated/practices/practices'
import { getSession, sessionOptions } from '../../api/session'
import type { Coordinates } from '../../services/location'

export const manualOrigins = {
  Amsterdam: { latitude: 52.3676, longitude: 4.9041 },
  Weesp: { latitude: 52.307, longitude: 5.041 },
} satisfies Record<string, Coordinates>

export type ManualArea = keyof typeof manualOrigins

export function isManualArea(value: string): value is ManualArea {
  return Object.hasOwn(manualOrigins, value)
}

export const searchRadii = [5, 10, 25] as const satisfies readonly NearbyPracticeSearchRadiusKm[]

export function approximateOrigin({ latitude, longitude }: Coordinates): Coordinates {
  return { latitude: Number(latitude.toFixed(2)), longitude: Number(longitude.toFixed(2)) }
}

export class SessionChanged extends Error {
  constructor() {
    super('Nearby practices access changed')
    this.name = 'SessionChanged'
  }
}

export async function fetchNearbyPage(
  origin: Coordinates,
  radius: NearbyPracticeSearchRadiusKm,
  offset: number,
  accountId: number | null,
  signal?: AbortSignal,
): Promise<NearbyPracticesOut> {
  const page = await appsPracticesApiNearbyPractices(
    { ...origin, radius_km: radius, offset },
    { ...sessionOptions, signal },
  ).catch((error: unknown) => {
    if (offset > 0 && error instanceof ApiError && error.status === 403) throw new SessionChanged()
    throw error
  })
  const expectedAccess = accountId === null ? 'preview' : 'full'
  if (page.access !== expectedAccess) throw new SessionChanged()
  return page
}

type NearbyPractices = {
  items: NearbyPracticeOut[]
  previewLimited: boolean
  loading: boolean
  failed: boolean
  empty: boolean
  canLoadMore: boolean
  fetching: boolean
  loadingMore: boolean
  retry: () => void
  loadMore: () => void
}

export function useNearbyPractices(
  origin: Coordinates | null,
  radius: NearbyPracticeSearchRadiusKm,
): NearbyPractices {
  const session = useQuery({
    queryKey: getAppsAccountsApiCurrentUserQueryKey(),
    queryFn: ({ signal }) => getSession(signal),
    enabled: origin !== null,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
  })
  const sessionReady = session.isSuccess && !session.isFetching
  const accountId = session.data?.id ?? null
  const results = useInfiniteQuery({
    queryKey: ['nearby-practices', accountId, origin, radius],
    enabled: origin !== null && sessionReady,
    gcTime: 0,
    refetchOnWindowFocus: false,
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => {
      if (!origin) throw new Error('A search origin is required')
      return fetchNearbyPage(origin, radius, pageParam, accountId, signal)
    },
    getNextPageParam: (lastPage) => lastPage.next_offset ?? undefined,
    retry: (count, error) =>
      !(error instanceof SessionChanged) &&
      !(error instanceof ApiError && error.status < 500) &&
      count < 2,
  })
  const { refetch: recheckSession } = session
  const sessionChange = results.error instanceof SessionChanged ? results.error : null

  useEffect(() => {
    if (sessionChange) void recheckSession()
  }, [sessionChange, recheckSession])

  // Never render cached signed-in pages while checking access or after an access mismatch.
  const pages = sessionReady && !sessionChange ? results.data?.pages : undefined
  const items = useMemo(() => {
    const entries = pages?.flatMap((page) => page.items.map((item) => [item.id, item] as const))
    return [...new Map(entries).values()]
  }, [pages])
  const firstPage = pages?.[0]

  function loadMore(): void {
    void results.fetchNextPage()
  }

  function retry(): void {
    if (session.isError) void session.refetch()
    else if (results.isFetchNextPageError) loadMore()
    else void results.refetch()
  }

  return {
    items,
    previewLimited: firstPage?.access === 'preview' && firstPage.has_more,
    loading: origin !== null && (session.isFetching || results.isPending),
    failed: origin !== null && (session.isError || (sessionReady && results.isError)),
    empty: origin !== null && sessionReady && results.isSuccess && items.length === 0,
    canLoadMore: results.hasNextPage && !results.isFetchNextPageError,
    fetching: results.isFetching,
    loadingMore: results.isFetchingNextPage,
    retry,
    loadMore,
  }
}
