import { useState } from 'react'
import { ApiError } from '../api/client'
import { applyToOpportunity } from '../services/opportunitiesApi'
import type { ApplicationState } from '../components/opportunities/opportunities'

export function useOpportunityApplications(): {
  states: Record<string, ApplicationState>
  apply: (id: string) => Promise<void>
} {
  const [states, setStates] = useState<Record<string, ApplicationState>>({})

  async function apply(id: string): Promise<void> {
    setStates((current) => ({ ...current, [id]: 'submitting' }))
    try {
      await applyToOpportunity(id)
      setStates((current) => ({ ...current, [id]: 'applied' }))
    } catch (error) {
      const status: ApplicationState =
        error instanceof ApiError && error.status === 401 ? 'login-required' : 'error'
      setStates((current) => ({ ...current, [id]: status }))
    }
  }

  return { states, apply }
}
