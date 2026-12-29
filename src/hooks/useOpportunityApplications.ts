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
      let status: ApplicationState = 'error'
      if (error instanceof ApiError) {
        if (error.status === 401) status = 'login-required'
        if (error.status === 400) status = 'profile-required'
        if (error.status === 404) status = 'closed'
      }
      setStates((current) => ({ ...current, [id]: status }))
    }
  }

  return { states, apply }
}
