import { MapPin, Search } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactElement } from 'react'
import { AppsOpportunitiesApiListOpportunitiesType as EmploymentFilter } from '../../api/generated/models'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import { useOpportunityApplications } from '../../hooks/useOpportunityApplications'
import { useUserLocation } from '../../hooks/useUserLocation'
import { useSavedOpportunities } from '../../hooks/useSavedOpportunities'
import { distanceKm } from '../../services/location'
import MapView from '../maps/MapView'
import OpportunityCard from './OpportunityCard'
import { locationCopy } from './locationCopy'
import { opportunityCopy, type Language } from './opportunities'
import { useLiveOpportunities, vacancySearch } from './liveOpportunities'
import '../public-pages.css'
import '../maps/maps.css'

type OpportunitiesPageProps = {
  language: Language
  navigate: BrowserNavigate
}

export default function OpportunitiesPage({
  language,
  navigate,
}: OpportunitiesPageProps): ReactElement {
  const t = opportunityCopy[language]
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [type, setType] = useState<EmploymentFilter>('all')
  const [keywords, setKeywords] = useState({ query: '', location: '' })
  useEffect(() => {
    const timer = window.setTimeout(() => setKeywords({ query, location }), 300)
    return () => window.clearTimeout(timer)
  }, [query, location])
  const listings = useLiveOpportunities({
    search: vacancySearch(keywords.query, language),
    location: keywords.location.trim(),
    type,
  })
  const { saved, toggleSaved } = useSavedOpportunities()
  const { states: applicationStates, apply } = useOpportunityApplications()
  const [savedOnly, setSavedOnly] = useState(false)
  const nearby = locationCopy[language]
  const userLocation = useUserLocation()
  const [radius, setRadius] = useState('all')
  const [showMap, setShowMap] = useState(false)
  const visible = useMemo(
    () =>
      (listings.data?.items ?? [])
        .filter((item) => !savedOnly || saved.includes(item.id))
        .map((item) => ({
          ...item,
          distance:
            userLocation.coordinates && item.coordinates
              ? distanceKm(userLocation.coordinates, item.coordinates)
              : undefined,
        }))
        .filter(
          (item) =>
            radius === 'all' || (item.distance !== undefined && item.distance <= Number(radius)),
        )
        .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)),
    [listings.data, savedOnly, saved, userLocation.coordinates, radius],
  )
  const markers = useMemo(
    () =>
      visible.flatMap(({ id, coordinates, clinic, area }) => {
        if (!coordinates) return []
        return [{ id, position: coordinates, label: `${clinic} — ${area}` }]
      }),
    [visible],
  )

  function clearLocation(): void {
    userLocation.clear()
    setRadius('all')
  }

  function resetFilters(): void {
    setQuery('')
    setLocation('')
    setKeywords({ query: '', location: '' })
    setType('all')
    setSavedOnly(false)
    clearLocation()
  }

  return (
    <section className="container public-page" aria-labelledby="opportunities-title">
      <div className="public-page-heading">
        <span className="eyebrow">{t.eyebrow}</span>
        <h1 id="opportunities-title">{t.title}</h1>
        <p>{t.intro}</p>
      </div>
      <div className="opportunity-filters">
        <label>
          <span>{t.search}</span>
          <div className="public-input">
            <Search size={18} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </label>
        <label>
          <span>{t.location}</span>
          <div className="public-input">
            <MapPin size={18} aria-hidden="true" />
            <input value={location} onChange={(event) => setLocation(event.target.value)} />
          </div>
        </label>
        <label>
          <span>{t.type}</span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value as EmploymentFilter)}
          >
            <option value="all">{t.all}</option>
            <option value="temporary">{t.temporary}</option>
            <option value="permanent">{t.permanent}</option>
          </select>
        </label>
      </div>
      <div className="nearby-controls">
        <p>{nearby.privacy}</p>
        <div className="nearby-actions">
          <button
            type="button"
            className="button button-dark"
            onClick={userLocation.request}
            disabled={userLocation.status === 'loading'}
          >
            {userLocation.status === 'loading' ? nearby.loading : nearby.use}
          </button>
          {userLocation.coordinates && (
            <>
              <label>
                {nearby.radius}{' '}
                <select value={radius} onChange={(event) => setRadius(event.target.value)}>
                  <option value="all">{nearby.any}</option>
                  {[5, 10, 25, 50].map((km) => (
                    <option key={km} value={km}>
                      {km} km
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="text-link" onClick={clearLocation}>
                {nearby.clear}
              </button>
            </>
          )}
        </div>
        <p role="status">{nearby[userLocation.status]}</p>
      </div>
      <div className="opportunity-results-bar">
        <p role="status">
          {listings.data && `${visible.length} / ${listings.data.count} ${t.results}`}
        </p>
        <label className="saved-filter">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(event) => setSavedOnly(event.target.checked)}
          />
          {t.saved}
        </label>
        <button type="button" className="text-link" onClick={resetFilters}>
          {t.reset}
        </button>
      </div>
      {listings.hasNextPage && (savedOnly || userLocation.coordinates || showMap) && (
        <p>{t.loadedOnly}</p>
      )}
      {listings.isPending && <p role="status">{t.loading}</p>}
      {listings.isError && (
        <p role="alert">
          {t.loadError}{' '}
          <button
            type="button"
            className="text-link"
            onClick={() =>
              void (listings.isFetchNextPageError ? listings.fetchNextPage() : listings.refetch())
            }
          >
            {t.retry}
          </button>
        </p>
      )}
      <div className="map-controls">
        <button
          type="button"
          className="button button-dark"
          aria-expanded={showMap}
          aria-controls="opportunity-map"
          onClick={() => setShowMap((current) => !current)}
        >
          {showMap ? nearby.hideMap : nearby.showMap}
        </button>
        <p className="demo-note">{nearby.mapPrivacy}</p>
      </div>
      {showMap && (
        <div id="opportunity-map">
          {markers.length ? (
            <MapView markers={markers} label={nearby.mapLabel} loadingLabel={nearby.mapLoading} />
          ) : (
            <p>{nearby.noPins}</p>
          )}
        </div>
      )}
      <div className="opportunity-grid">
        {visible.map((item) => (
          <OpportunityCard
            key={item.id}
            opportunity={item}
            language={language}
            saved={saved.includes(item.id)}
            distanceKm={item.distance}
            applicationState={applicationStates[item.id] ?? 'idle'}
            onApply={apply}
            navigate={navigate}
            onToggleSave={() => toggleSaved(item.id)}
          />
        ))}
        {!listings.isPending && !listings.isError && visible.length === 0 && (
          <div className="empty-state">
            <h2>{t.empty}</h2>
            <p>{t.hint}</p>
            <button type="button" className="button button-dark" onClick={resetFilters}>
              {t.reset}
            </button>
          </div>
        )}
      </div>
      {listings.hasNextPage && !listings.isFetchNextPageError && (
        <button
          type="button"
          className="button button-dark"
          disabled={listings.isFetching}
          onClick={() => void listings.fetchNextPage()}
        >
          {listings.isFetchingNextPage ? t.loading : t.more}
        </button>
      )}
    </section>
  )
}
