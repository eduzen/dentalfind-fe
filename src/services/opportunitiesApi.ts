import { apiFetch, apiFetchWithCsrf } from '../api/client'
import type { ApplicationOut, OpportunityOut, PagedOpportunityOut } from '../api/generated/models'
import type { Opportunity, OpportunityRole } from '../components/opportunities/opportunities'

export const opportunityRoles: Record<OpportunityOut['role'], OpportunityRole> = {
  dentist: 'dentist',
  hygienist: 'dentalHygienist',
  dental_assistant: 'dentalAssistant',
}

const roleColor: Record<OpportunityRole, string> = {
  dentist: 'lavender',
  dentalHygienist: 'mint',
  dentalAssistant: 'peach',
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function toOpportunity(item: OpportunityOut): Opportunity {
  const role = opportunityRoles[item.role]
  return {
    id: String(item.id),
    role,
    clinic: item.clinic,
    area: item.area,
    coordinates: item.coordinates,
    type: item.type,
    time: item.time,
    rate: item.rate,
    color: roleColor[role],
    initials: initials(item.clinic),
  }
}

export async function listOpportunities(signal?: AbortSignal): Promise<Opportunity[]> {
  const path = '/api/opportunities'
  const firstPage = await apiFetch<PagedOpportunityOut | OpportunityOut[]>(path, { signal })
  if (Array.isArray(firstPage)) return firstPage.map(toOpportunity)

  const items = [...firstPage.items]
  while (items.length < firstPage.count) {
    const page = await apiFetch<PagedOpportunityOut>(`${path}?offset=${items.length}`, { signal })
    if (!page.items.length) break
    items.push(...page.items)
  }
  return items.map(toOpportunity)
}

export async function applyToOpportunity(id: string): Promise<ApplicationOut> {
  return apiFetchWithCsrf<ApplicationOut>(
    `/api/opportunities/${encodeURIComponent(id)}/applications`,
    { method: 'POST' },
  )
}
