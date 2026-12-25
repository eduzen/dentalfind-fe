import { describe, expect, test } from 'bun:test'
import {
  filterOpportunities,
  type Opportunity,
} from '../src/components/opportunities/opportunities'
import { toggleSavedOpportunity } from '../src/hooks/useSavedOpportunities'

const opportunities: Opportunity[] = [
  {
    id: 'listing-one',
    role: 'dentalHygienist',
    clinic: 'Riverbank Dental',
    area: 'Amsterdam',
    coordinates: null,
    type: 'temporary',
    time: '2 days per week',
    rate: '€50 per hour',
    color: 'mint',
    initials: 'RD',
  },
  {
    id: 'listing-two',
    role: 'dentist',
    clinic: 'Studio Dental North',
    area: 'Rotterdam',
    coordinates: null,
    type: 'permanent',
    time: '4 days per week',
    rate: '€4,000 per month',
    color: 'lavender',
    initials: 'SD',
  },
]

describe('saved opportunity identity', () => {
  test('saving and removing an opportunity does not mutate previous state', () => {
    const previous = [opportunities[0]!.id]
    const next = toggleSavedOpportunity(previous, opportunities[1]!.id)

    expect(previous).toEqual(['listing-one'])
    expect(next).toEqual(['listing-one', 'listing-two'])
    expect(toggleSavedOpportunity(next, opportunities[0]!.id)).toEqual(['listing-two'])
  })

  test('filtering does not transfer a saved state to another card at the same index', () => {
    const saved = toggleSavedOpportunity([], opportunities[0]!.id)
    const filtered = filterOpportunities(opportunities, 'Studio Dental', '', 'all', 'en')

    expect(filtered).toHaveLength(1)
    expect(saved.includes(filtered[0]!.id)).toBe(false)

    const restored = filterOpportunities(opportunities, '', '', 'all', 'en')
    expect(restored.filter((item) => saved.includes(item.id)).map((item) => item.id)).toEqual([
      'listing-one',
    ])
  })

  test('reordering results does not change which opportunity is saved', () => {
    const id = opportunities[1]!.id
    const saved = toggleSavedOpportunity([], id)
    const reordered = [...opportunities].reverse()

    expect(reordered.filter((item) => saved.includes(item.id)).map((item) => item.id)).toEqual([id])
  })
})
