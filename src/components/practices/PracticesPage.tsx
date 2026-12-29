import { MapPin } from 'lucide-react'
import { useMemo, useState, type ReactElement } from 'react'
import type { NearbyPracticeSearchRadiusKm } from '../../api/generated/models'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import { useUserLocation } from '../../hooks/useUserLocation'
import AppLink from '../layout/AppLink'
import MapView from '../maps/MapView'
import type { Language } from '../opportunities/opportunities'
import {
  approximateOrigin,
  isManualArea,
  manualOrigins,
  searchRadii,
  useNearbyPractices,
  type ManualArea,
} from './nearbyPractices'
import { practicesCopy } from './practicesCopy'
import '../maps/maps.css'
import '../public-pages.css'
import './practices.css'

type PracticesPageProps = { language: Language; navigate: BrowserNavigate }
type OriginSource = 'device' | ManualArea | null

export default function PracticesPage({ language, navigate }: PracticesPageProps): ReactElement {
  const t = practicesCopy[language]
  const location = useUserLocation()
  const [source, setSource] = useState<OriginSource>(null)
  const [radius, setRadius] = useState<NearbyPracticeSearchRadiusKm>(10)
  const [showMap, setShowMap] = useState(false)
  const origin = useMemo(() => {
    if (!source) return null
    if (source !== 'device') return manualOrigins[source]
    return location.coordinates ? approximateOrigin(location.coordinates) : null
  }, [source, location.coordinates])
  const nearby = useNearbyPractices(origin, radius)
  const { items } = nearby
  const markers = useMemo(
    () =>
      items.map((item) => ({
        id: String(item.id),
        position: { latitude: item.latitude, longitude: item.longitude },
        label: `${item.name} — ${item.is_verified ? t.verified : t.unverified}`,
      })),
    [items, t],
  )
  const numberFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const locationPending = location.status === 'loading'
  const locationFailed = ['denied', 'unavailable', 'timeout'].includes(location.status)

  function chooseOrigin(next: OriginSource): void {
    location.clear()
    setSource(next)
    setShowMap(false)
    if (next === 'device') location.request()
  }

  return (
    <section className="public-page container" aria-labelledby="nearby-practices-title">
      <header className="public-page-heading">
        <h1 id="nearby-practices-title">{t.title}</h1>
        <p>{t.intro}</p>
      </header>
      <div className="opportunity-filters practices-filters">
        <div>
          <button
            type="button"
            className="button button-dark"
            disabled={locationPending}
            onClick={() => chooseOrigin('device')}
          >
            <MapPin size={16} aria-hidden="true" />{' '}
            {locationPending ? t.locationPending : t.useLocation}
          </button>
          <p>{t.privacy}</p>
        </div>
        <label>
          <span>{t.chooseArea}</span>
          <select
            value={source !== 'device' ? (source ?? '') : ''}
            onChange={(event) => {
              const area = event.target.value
              chooseOrigin(isManualArea(area) ? area : null)
            }}
          >
            <option value="">—</option>
            {Object.keys(manualOrigins).map((area) => (
              <option key={area}>{area}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.within}</span>
          <select
            value={radius}
            onChange={(event) => {
              const next = searchRadii.find((km) => String(km) === event.target.value)
              if (next !== undefined) setRadius(next)
            }}
          >
            {searchRadii.map((km) => (
              <option key={km} value={km}>
                {km} km
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="practices-results">
        {source && (
          <button type="button" className="text-link" onClick={() => chooseOrigin(null)}>
            {t.clear}
          </button>
        )}
        {source === 'device' && locationFailed && <p role="status">{t.locationFailed}</p>}
        {nearby.loading && !nearby.failed && <p role="status">{t.loading}</p>}
        {nearby.failed && (
          <p role="alert">
            {t.error}{' '}
            <button type="button" className="text-link" onClick={nearby.retry}>
              {t.retry}
            </button>
          </p>
        )}
        {nearby.empty && <p role="status">{t.empty}</p>}
        {items.length > 0 && (
          <>
            <p role="status">
              {numberFormat.format(items.length)} {t.results}
            </p>
            {nearby.previewLimited && (
              <div className="practices-preview">
                <p>{t.preview}</p>
                <AppLink navigate={navigate} href="/login" className="text-link">
                  {t.signIn}
                </AppLink>
              </div>
            )}
            <div className="map-controls">
              <button
                type="button"
                className="button button-dark"
                aria-expanded={showMap}
                onClick={() => setShowMap((visible) => !visible)}
              >
                {showMap ? t.hideMap : t.showMap}
              </button>
              <p>{t.mapPrivacy}</p>
            </div>
            {showMap && (
              <MapView markers={markers} label={t.mapLabel} loadingLabel={t.mapLoading} />
            )}
            <ul className="practices-list">
              {items.map((item) => (
                <li key={item.id}>
                  <h2>{item.name}</h2>
                  {item.city && <p>{item.city}</p>}
                  <p>
                    {numberFormat.format(item.distance_km)} {t.approximate}
                  </p>
                  <span className="practice-status" data-verified={item.is_verified}>
                    {item.is_verified ? t.verified : t.unverified}
                  </span>
                </li>
              ))}
            </ul>
            {nearby.canLoadMore && (
              <button
                type="button"
                className="button button-dark"
                disabled={nearby.fetching}
                onClick={nearby.loadMore}
              >
                {nearby.loadingMore ? t.loading : t.more}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
