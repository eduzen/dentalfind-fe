import { useMutation } from '@tanstack/react-query'
import type { ReactElement } from 'react'
import { ApiError } from '../../api/client'
import { appsOpportunitiesApiApplyToOpportunity } from '../../api/generated/opportunities/opportunities'
import { csrfOptions } from '../../api/session'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import AppLink from '../layout/AppLink'
import { opportunityCopy, type Language } from './opportunities'

type ApplyButtonProps = { vacancyId: number; language: Language; navigate: BrowserNavigate }

export default function ApplyButton({
  vacancyId,
  language,
  navigate,
}: ApplyButtonProps): ReactElement {
  const t = opportunityCopy[language]
  const application = useMutation({
    mutationFn: async () => appsOpportunitiesApiApplyToOpportunity(vacancyId, await csrfOptions()),
  })
  if (application.isSuccess) return <p role="status">{t.applied}</p>
  const status = application.error instanceof ApiError ? application.error.status : null

  function renderAction(): ReactElement {
    if (status === 400 || status === 401) {
      return (
        <AppLink navigate={navigate} href="/login" className="text-link">
          {status === 401 ? t.signInToApply : t.profileRequired}
        </AppLink>
      )
    }
    if (status === 404) return <p role="alert">{t.vacancyClosed}</p>

    return (
      <>
        <button
          type="button"
          className="text-link"
          onClick={() => application.mutate()}
          disabled={application.isPending}
        >
          {application.isPending ? t.applying : t.apply}
        </button>
        {application.isError && <p role="alert">{t.applyError}</p>}
      </>
    )
  }

  return <div className="application-action">{renderAction()}</div>
}
