import { ArrowUpRight, CalendarDays, Heart, MapPin } from 'lucide-react'
import type { ReactElement } from 'react'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import AppLink from '../layout/AppLink'
import { locationCopy } from './locationCopy'
import {
  opportunityCopy,
  type ApplicationState,
  type Language,
  type Opportunity,
} from './opportunities'

type OpportunityCardProps = {
  opportunity: Opportunity
  language: Language
  saved: boolean
  distanceKm?: number
  applicationState: ApplicationState
  onToggleSave: () => void
  onApply: (id: string) => void
  navigate: BrowserNavigate
  headingLevel?: 'h3' | 'h4'
}

export default function OpportunityCard({
  opportunity,
  language,
  saved,
  distanceKm,
  applicationState,
  onToggleSave,
  onApply,
  navigate,
  headingLevel: Heading = 'h3',
}: OpportunityCardProps): ReactElement {
  const t = opportunityCopy[language]
  const roleLabel = t.roles[opportunity.role]
  const applyLabel =
    applicationState === 'submitting'
      ? t.applying
      : applicationState === 'applied'
        ? t.applied
        : t.apply

  return (
    <article className="opportunity-card">
      <div className="card-top">
        <span className={`clinic-logo ${opportunity.color}`}>{opportunity.initials}</span>
        <button
          type="button"
          className={`save ${saved ? 'saved' : ''}`}
          aria-label={`${saved ? t.unsave : t.save}: ${roleLabel}, ${opportunity.clinic}`}
          aria-pressed={saved}
          onClick={onToggleSave}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <span className={`job-type ${opportunity.type === 'temporary' ? 'temp' : ''}`}>
        {t[opportunity.type]}
      </span>
      <Heading>{roleLabel}</Heading>
      <p className="clinic-name">{opportunity.clinic}</p>
      <div className="job-meta">
        <span>
          <MapPin size={14} />
          {opportunity.area}
        </span>
        <span>
          <CalendarDays size={14} />
          {opportunity.time}
        </span>
      </div>
      {distanceKm !== undefined && (
        <p className="distance-note">
          {new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(distanceKm)}{' '}
          {locationCopy[language].distance}
        </p>
      )}
      <div className="card-bottom">
        <b>{opportunity.rate}</b>
        {(applicationState === 'login-required' || applicationState === 'profile-required') && (
          <AppLink className="card-apply" href="/login" navigate={navigate}>
            {applicationState === 'login-required' ? t.loginToApply : t.profileRequired}
            <ArrowUpRight size={15} />
          </AppLink>
        )}
        {applicationState !== 'login-required' &&
          applicationState !== 'profile-required' &&
          applicationState !== 'closed' && (
            <button
              type="button"
              className="card-apply"
              aria-label={`${applyLabel}: ${roleLabel}, ${opportunity.clinic}`}
              onClick={() => onApply(opportunity.id)}
              disabled={applicationState === 'submitting' || applicationState === 'applied'}
            >
              {applyLabel}
              <ArrowUpRight size={15} />
            </button>
          )}
      </div>
      {applicationState === 'closed' && (
        <p className="application-error" role="alert">
          {t.vacancyClosed}
        </p>
      )}
      {applicationState === 'error' && (
        <p className="application-error" role="alert">
          {t.applyError}
        </p>
      )}
    </article>
  )
}
