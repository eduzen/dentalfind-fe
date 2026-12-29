import { useInfiniteQuery } from '@tanstack/react-query'
import { appsOpportunitiesApiListOpportunities as listOpportunities } from '../../api/generated/opportunities/opportunities'
import type {
  AppsOpportunitiesApiListOpportunitiesParams,
  OpportunityOut,
} from '../../api/generated/models'
import { opportunityCopy, type Language, type Opportunity } from './opportunities'

const roles = {
  dentist: 'dentist',
  hygienist: 'dentalHygienist',
  dental_assistant: 'dentalAssistant',
} as const

export function toOpportunity(item: OpportunityOut): Opportunity {
  const localized = (value: string) => ({ en: value, nl: value, es: value })
  return {
    id: `vacancy:${item.id}`,
    vacancyId: item.id,
    role: roles[item.role],
    clinic: item.clinic,
    area: item.area,
    coordinates: item.coordinates,
    type: item.type,
    time: localized(item.time),
    rate: localized(item.rate),
    color: 'mint',
    initials: item.clinic
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase(),
  }
}

export function vacancySearch(search: string, language: Language) {
  const text = search.trim()
  const labels = opportunityCopy[language].roles
  // Django searches role codes. Translate exact localized role names without changing other keywords.
  const role = Object.entries(roles).find(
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
