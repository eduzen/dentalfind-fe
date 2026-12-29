import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactElement } from 'react'
import { ApiError } from '../../api/client'
import { googleEnabled, googleStartUrl } from '../../api/session'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import {
  finishGoogleSignup,
  getGoogleSignup,
  register,
  type SignupCredentials,
  type SignupProfile,
  type SignupRole,
} from '../../services/signup'
import AppLink from '../layout/AppLink'
import AccountCredentialsForm from './AccountCredentialsForm'
import AuthHeader from './AuthHeader'
import PracticeSignupForm from './PracticeSignupForm'
import ProfessionalSignupForm from './ProfessionalSignupForm'
import SignupChoice from './SignupChoice'
import { signupCopy, type SignupLanguage } from './signupCopy'
import './signup.css'

type SignupPageProps = {
  language: SignupLanguage
  onLanguageChange: (language: SignupLanguage) => void
  pathname: string
  navigate: BrowserNavigate
}

type RoleStep = 'credentials' | 'profile'
type SignupRoute = { step: 'choice'; role: null } | { step: RoleStep; role: SignupRole }
type SignupSubmission = { pathname: string } & (
  | { status: 'submitting' }
  | { status: 'success'; email: string }
  | { status: 'error'; detail?: string }
)

function getSignupRoute(pathname: string): SignupRoute | null {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  if (normalizedPath === '/sign-up') {
    return { role: null, step: 'choice' }
  }

  const match = normalizedPath.match(/^\/sign-up\/(work|practice)(?:\/(profile))?$/)
  if (!match) return null

  return {
    role: match[1] === 'work' ? 'professional' : 'practice',
    step: match[2] ? 'profile' : 'credentials',
  }
}

function rolePath(role: SignupRole, step: RoleStep): string {
  const roleSlug = role === 'professional' ? 'work' : 'practice'
  return `/sign-up/${roleSlug}${step === 'profile' ? '/profile' : ''}`
}

function SignupPage({
  language,
  onLanguageChange,
  pathname,
  navigate,
}: SignupPageProps): ReactElement {
  const copy = signupCopy[language]
  const route = useMemo(() => getSignupRoute(pathname), [pathname])
  const [draft, setDraft] = useState<{ role: SignupRole; credentials: SignupCredentials } | null>(
    null,
  )
  const credentials = draft && draft.role === route?.role ? draft.credentials : null
  const [submission, setSubmission] = useState<SignupSubmission | null>(null)
  const current = submission?.pathname === pathname ? submission : null
  if (submission && !current) setSubmission(null)
  const status = current?.status
  const needsGoogleSession = route?.step === 'profile' && !credentials && status !== 'success'
  const googleSignup = useQuery({
    queryKey: ['google-signup', route?.role],
    enabled: googleEnabled && needsGoogleSession,
    gcTime: 0,
    queryFn: ({ signal }) => getGoogleSignup(signal),
  })
  const pendingGoogle =
    needsGoogleSession && googleSignup.data?.role === route?.role ? googleSignup.data : null
  const googleReturn = new URLSearchParams(window.location.search).get('google')
  const googleFailed = googleEnabled && ['error', 'unavailable'].includes(googleReturn ?? '')

  useEffect(() => {
    if (!route) {
      navigate('/sign-up', { replace: true })
      return
    }

    if (needsGoogleSession && route.role) {
      if (googleEnabled && (googleSignup.isPending || googleSignup.isError)) return
      if (!pendingGoogle) {
        const suffix = googleEnabled && googleReturn === 'pending' ? '?google=error' : ''
        navigate(rolePath(route.role, 'credentials') + suffix, { replace: true })
        return
      }
      if (pendingGoogle.completed) {
        navigate('/login', { replace: true })
        return
      }
    }

    const canonicalPath = route.step === 'choice' ? '/sign-up' : rolePath(route.role, route.step)

    if (pathname !== canonicalPath) navigate(canonicalPath, { replace: true })
  }, [
    googleReturn,
    googleSignup.isError,
    googleSignup.isPending,
    navigate,
    needsGoogleSession,
    pathname,
    pendingGoogle,
    route,
  ])

  function chooseRole(role: SignupRole): void {
    setDraft(null)
    navigate(rolePath(role, 'credentials'))
  }

  function continueToProfile(nextCredentials: SignupCredentials): void {
    if (!route?.role) return
    setDraft({ role: route.role, credentials: nextCredentials })
    navigate(rolePath(route.role, 'profile'))
  }

  async function handleSignup(profile: SignupProfile): Promise<void> {
    if (status === 'submitting' || (!credentials && !pendingGoogle)) return
    const request = { pathname, status: 'submitting' } as const
    setSubmission(request)
    try {
      if (credentials) {
        const result = await register(credentials, profile)
        setSubmission((active) =>
          active === request ? { pathname, status: 'success', email: result.email } : active,
        )
        setDraft((active) => (active === draft ? null : active))
      } else {
        await finishGoogleSignup(profile)
        if (window.location.pathname === pathname) navigate('/login', { replace: true })
      }
    } catch (error) {
      let detail: string | undefined
      if (
        error instanceof ApiError &&
        error.status === 400 &&
        typeof error.data === 'object' &&
        error.data &&
        'detail' in error.data &&
        typeof error.data.detail === 'string'
      ) {
        detail = error.data.detail
      }
      setSubmission((active) =>
        active === request ? { pathname, status: 'error', detail } : active,
      )
    }
  }

  function startOver(): void {
    setDraft(null)
    navigate('/sign-up')
  }

  function backToCredentials(): void {
    if (route?.role) navigate(rolePath(route.role, 'credentials'))
  }

  function renderSignupStep(): ReactElement | null {
    if (!route) return null
    if (route.step === 'choice') {
      return <SignupChoice copy={copy} onChoose={chooseRole} />
    }

    if (route.step === 'credentials') {
      return (
        <>
          <AccountCredentialsForm
            key={route.role}
            copy={copy}
            initialValues={credentials ?? { email: '', password: '' }}
            onBack={startOver}
            onContinue={continueToProfile}
          />
          {googleEnabled && (
            <a className="google-login-link" href={googleStartUrl(route.role)}>
              {copy.googleButton}
            </a>
          )}
        </>
      )
    }

    const email = credentials?.email ?? pendingGoogle?.email
    if (!email || pendingGoogle?.completed) {
      if (!googleEnabled || !googleSignup.isError) return <p role="status">{copy.submitting}</p>
      return (
        <div>
          <p role="alert">{copy.googleError}</p>
          <button type="button" className="signup-back" onClick={backToCredentials}>
            {copy.backToCredentials}
          </button>
        </div>
      )
    }

    if (route.role === 'professional') {
      return (
        <ProfessionalSignupForm
          copy={copy}
          email={email}
          isSubmitting={status === 'submitting'}
          onBack={backToCredentials}
          onSubmit={(profile) => void handleSignup({ ...profile, role: 'professional' })}
        />
      )
    }

    return (
      <PracticeSignupForm
        copy={copy}
        email={email}
        isSubmitting={status === 'submitting'}
        onBack={backToCredentials}
        onSubmit={(profile) => void handleSignup({ ...profile, role: 'practice' })}
      />
    )
  }

  return (
    <main className="signup-page">
      <AuthHeader
        language={language}
        onLanguageChange={onLanguageChange}
        navigate={navigate}
        homeLabel={copy.homeLabel}
        backLabel={copy.pageBack}
        languageLabel={copy.languageLabel}
      />
      <section className="signup-section">
        <div className="container signup-layout">
          <div className="signup-intro">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1>{copy.heading}</h1>
            <p>{copy.intro}</p>
            <div className="signup-reassurance">
              <ShieldCheck size={18} />
              <span>{copy.reassurance}</span>
            </div>
          </div>
          <div className="signup-panel">
            {current?.status === 'success' ? (
              <div className="signup-success" role="status">
                <span className="signup-success-icon">
                  <CheckCircle2 size={28} />
                </span>
                <h3>{copy.successTitle}</h3>
                <p>
                  {copy.successIntro} <strong>{current.email}</strong>.
                </p>
                <p>{copy.successNote}</p>
                <AppLink navigate={navigate} href="/verify-email" className="text-link">
                  {copy.resendLink}
                </AppLink>
              </div>
            ) : (
              <>
                {(status === 'error' || googleFailed) && (
                  <p className="signup-error" role="alert">
                    {current?.status === 'error' ? current.detail || copy.error : copy.googleError}
                  </p>
                )}
                {renderSignupStep()}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default SignupPage
