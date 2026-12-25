import { useQuery } from '@tanstack/react-query'
import { listOpportunities } from '../services/opportunitiesApi'

export function useOpportunities() {
  return useQuery({
    queryKey: ['opportunities'],
    queryFn: ({ signal }) => listOpportunities(signal),
  })
}
