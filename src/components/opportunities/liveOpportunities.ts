import { useInfiniteQuery } from '@tanstack/react-query'
import { appsOpportunitiesApiListOpportunities as listOpportunities } from '../../api/generated/opportunities/opportunities'
import type { AppsOpportunitiesApiListOpportunitiesParams } from '../../api/generated/models'
import { opportunityRoles, toOpportunity } from '../../services/opportunitiesApi'
import { opportunityCopy, type Language } from './opportunities'

export function vacancySearch(search: string, language: Language) {
  const text = search.trim()
  const labels = opportunityCopy[language].roles
  // Django searches role codes. Translate exact localized role names without changing other keywords.
  const role = Object.entries(opportunityRoles).find(
    ([, label]) => labels[label].localeCompare(text, language, { sensitivity: 'base' }) === 0,
  )
  return role?.[0] ?? text
}

export function useLiveOpportunities(
  filters: Pick<AppsOpportunitiesApiListOpportunitiesParams, 'search' | 'location' | 'type'>,
) {
  return useInfiniteQuery({
    queryKey: ['live-opportunities', filters],
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      listOpportunities({ ...filters, limit: 25, offset: pageParam }, { signal }),
    getNextPageParam: (lastPage, _pages, lastOffset) => {
      const next = lastOffset + lastPage.items.length
      return lastPage.items.length > 0 && next < lastPage.count ? next : undefined
    },
    select: (data) => {
      const items = data.pages.flatMap((page) => page.items.map(toOpportunity))
      // Offset pages can overlap if a vacancy is published between requests.
      return {
        items: [...new Map(items.map((item) => [item.id, item])).values()],
        count: data.pages.at(-1)?.count ?? 0,
      }
    },
  })
}
