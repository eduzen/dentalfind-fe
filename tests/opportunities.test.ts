import { describe, expect, test } from 'bun:test'
import {
  filterOpportunities,
  type Opportunity,
} from '../src/components/opportunities/opportunities'

const liveOpportunities: Opportunity[] = [
  {
    id: 'vacancy-hygienist',
    role: 'dentalHygienist',
    clinic: 'De Jordaan Dental',
    area: 'Amsterdam',
    coordinates: { latitude: 52.37, longitude: 4.9 },
    type: 'temporary',
    time: '2 days per week',
    rate: '€50 per hour',
    color: 'mint',
    initials: 'DJ',
  },
  {
    id: 'vacancy-dentist',
    role: 'dentist',
    clinic: 'Kleine Wetering Dental',
    area: 'Utrecht',
    coordinates: { latitude: 52.09, longitude: 5.12 },
    type: 'temporary',
    time: '3 days per week',
    rate: '€70 per hour',
    color: 'lavender',
    initials: 'KW',
  },
]

describe('localized opportunity search', () => {
  test('matches role names in the active language', () => {
    expect(
      filterOpportunities(liveOpportunities, 'Mondhygiënist', '', 'all', 'nl').map(
        (item) => item.id,
      ),
    ).toEqual(['vacancy-hygienist'])
    expect(
      filterOpportunities(liveOpportunities, 'Dental hygienist', '', 'all', 'en').map(
        (item) => item.id,
      ),
    ).toEqual(['vacancy-hygienist'])
    expect(
      filterOpportunities(liveOpportunities, 'Higienista dental', '', 'all', 'es').map(
        (item) => item.id,
      ),
    ).toEqual(['vacancy-hygienist'])
  })

  test('matches temporary employment labels in the active language', () => {
    expect(
      filterOpportunities(liveOpportunities, 'Waarneming', '', 'all', 'nl').map((item) => item.id),
    ).toEqual(['vacancy-hygienist', 'vacancy-dentist'])
    expect(
      filterOpportunities(liveOpportunities, 'Temporary', '', 'all', 'en').map((item) => item.id),
    ).toEqual(['vacancy-hygienist', 'vacancy-dentist'])
    expect(
      filterOpportunities(liveOpportunities, 'Temporal', '', 'all', 'es').map((item) => item.id),
    ).toEqual(['vacancy-hygienist', 'vacancy-dentist'])
  })
})
