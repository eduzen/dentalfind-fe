import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '../src/components/home/HomePage'
import { HomePageStateProvider } from '../src/components/home/HomePageStateProvider'
import OpportunityCard from '../src/components/opportunities/OpportunityCard'
import { homeCopy } from '../src/components/home/homeCopy'
import type { Language, Opportunity } from '../src/components/opportunities/opportunities'

const navigate = () => {}
const listing: Opportunity = {
  id: 'live-vacancy-42',
  role: 'dentalHygienist',
  clinic: 'North Dental',
  area: 'Amsterdam',
  coordinates: { latitude: 52.37, longitude: 4.9 },
  type: 'temporary',
  time: '2 days per week',
  rate: '€50 per hour',
  color: 'mint',
  initials: 'ND',
}

function renderHome(language: Language, listings: Opportunity[] = [listing]): string {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  client.setQueryData(['opportunities'], listings)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <HomePageStateProvider>
        <HomePage language={language} navigate={navigate} />
      </HomePageStateProvider>
    </QueryClientProvider>,
  )
}

describe('homepage composition', () => {
  for (const language of ['en', 'nl', 'es'] satisfies Language[]) {
    test(`renders localized homepage and API vacancy preview in ${language}`, () => {
      const html = renderHome(language)

      expect(html).toContain(homeCopy[language].headline1)
      expect(html).toContain(homeCopy[language].trustQuickTitle)
      expect(html.match(/class="opportunity-card"/g)).toHaveLength(1)
      expect(html.match(/<h4>/g)).toHaveLength(1)
      expect(html).toContain('aria-pressed="false"')
      expect(html).toContain('href="/opportunities"')
      expect(html).not.toContain('href="/sign-up/work"')
    })
  }

  test('shows the live empty state without inventing fixture vacancies', () => {
    const html = renderHome('en', [])

    expect(html).not.toContain('class="opportunity-card"')
    expect(html).toContain(homeCopy.en.emptyState)
  })

  test('shared cards expose the real apply action', () => {
    const html = renderToStaticMarkup(
      <OpportunityCard
        opportunity={listing}
        language="en"
        saved
        applicationState="idle"
        onToggleSave={() => {}}
        onApply={() => {}}
        navigate={navigate}
      />,
    )

    expect(html).toContain('<h3>Dental hygienist</h3>')
    expect(html).toContain('class="card-apply"')
    expect(html).toContain('>Apply<')
    expect(html).toContain('aria-pressed="true"')
    expect(html).not.toContain('href="/sign-up/work"')
  })
})
