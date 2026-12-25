import { apiFetch, apiFetchWithCsrf } from '../api/client'
import type { ApplicationOut, OpportunityOut } from '../api/generated/models'
import type { Opportunity, OpportunityRole } from '../components/opportunities/opportunities'

const frontendRole: Record<OpportunityOut['role'], OpportunityRole> = {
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

function toOpportunity(item: OpportunityOut): Opportunity {
  const role = frontendRole[item.role]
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
  const items = await apiFetch<OpportunityOut[]>('/api/opportunities', { signal })
  return items.map(toOpportunity)
}

export async function applyToOpportunity(id: string): Promise<ApplicationOut> {
  return apiFetchWithCsrf<ApplicationOut>(
    `/api/opportunities/${encodeURIComponent(id)}/applications`,
    { method: 'POST' },
  )
}
