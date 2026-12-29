import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ShieldCheck } from 'lucide-react'
import { useEffect, useState, type MouseEvent, type ReactElement } from 'react'
import { ApiError } from '../../api/client'
import { getAppsAccountsApiCurrentUserQueryKey } from '../../api/generated/auth/auth'
import type { LoginIn, ProfessionalProfileOut, UserOut } from '../../api/generated/models'
import { getSession, googleEnabled, googleStartUrl, logout } from '../../api/session'
import { login } from '../../services/authApi'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import AppLink from '../layout/AppLink'
import type { ThemeControlProps } from '../layout/ThemeSelect'
import { practicesCopy } from '../practices/practicesCopy'
import AuthHeader from '../signup/AuthHeader'
import type { SignupLanguage } from '../signup/signupCopy'
import LoginForm from './LoginForm'
import ProfessionalProfileForm from './ProfessionalProfileForm'
import { loginCopy } from './loginCopy'
import '../signup/signup.css'
import './login.css'

type LoginPageProps = {
  language: SignupLanguage
  onLanguageChange: (language: SignupLanguage) => void
  themeControl: ThemeControlProps
  navigate: BrowserNavigate
}

function LoginPage({
  language,
  onLanguageChange,
  themeControl,
  navigate,
}: LoginPageProps): ReactElement {
  const copy = loginCopy[language]
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<'loginFailed' | 'invalidCredentials' | 'logoutFailed' | null>(
    null,
  )
  const [googleResult, setGoogleResult] = useState(() =>
    googleEnabled ? new URLSearchParams(window.location.search).get('google') : null,
  )
  const queryClient = useQueryClient()
  const queryKey = getAppsAccountsApiCurrentUserQueryKey()
  const session = useQuery({ queryKey, queryFn: ({ signal }) => getSession(signal), staleTime: 0 })

  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('google')) return
    url.searchParams.delete('google')
    window.history.replaceState(window.history.state, '', url)
  }, [])

  async function handleSubmit(credentials: LoginIn): Promise<void> {
    setIsSubmitting(true)
    setError(null)
    setGoogleResult(null)
    try {
      const user = await login(credentials)
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, user)
    } catch (error) {
      setError(
        error instanceof ApiError && error.status === 401 ? 'invalidCredentials' : 'loginFailed',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout(): Promise<void> {
    setIsSubmitting(true)
    setError(null)
    setGoogleResult(null)
    try {
      await logout()
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, null)
    } catch {
      setError('logoutFailed')
    } finally {
      setIsSubmitting(false)
    }
  }

  function navigateSignup(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    navigate('/sign-up')
  }

  function saveProfessionalProfile(profile: ProfessionalProfileOut): void {
    queryClient.setQueryData<UserOut | null>(queryKey, (user) =>
      user ? { ...user, professional_profile: profile } : user,
    )
  }

  function renderSessionPanel(): ReactElement {
    if (session.isPending) return <p role="status">{copy.checking}</p>

    const user = session.data
    if (user) {
      return (
        <div className="signup-success">
          <h3 role="status">{copy.successTitle}</h3>
          <p>{user.email}</p>
          {!user.professional_profile && (
            <ProfessionalProfileForm
              language={language}
              disabled={isSubmitting}
              onSave={saveProfessionalProfile}
            />
          )}
          <AppLink navigate={navigate} href="/opportunities" className="text-link">
            {copy.browse}
          </AppLink>
          <AppLink navigate={navigate} href="/practices" className="text-link">
            {practicesCopy[language].title}
          </AppLink>
          <button
            className="signup-back"
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleLogout()}
          >
            {copy.logout}
          </button>
        </div>
      )
    }

    return (
      <>
        {googleResult && (
          <p role="alert">
            {googleResult === 'signup-required' ? copy.googleSignupRequired : copy.googleError}
          </p>
        )}
        {googleEnabled && (
          <a className="google-login-link" href={googleStartUrl()}>
            {copy.googleButton}
          </a>
        )}
        <LoginForm
          language={language}
          isSubmitting={isSubmitting}
          onSubmit={(credentials) => void handleSubmit(credentials)}
        />
        <p className="login-signup-prompt">
          {copy.noAccount}{' '}
          <a href="/sign-up" onClick={navigateSignup}>
            {copy.signUp}
          </a>
        </p>
        <AppLink navigate={navigate} href="/verify-email" className="text-link">
          {copy.resendLink}
        </AppLink>
      </>
    )
  }

  return (
    <main className="signup-page">
      <AuthHeader
        language={language}
        onLanguageChange={onLanguageChange}
        themeControl={themeControl}
        navigate={navigate}
        homeLabel={copy.homeLabel}
        backLabel={copy.back}
        languageLabel={copy.languageLabel}
      />
      <section className="signup-section">
        <div className="container signup-layout login-layout">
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
            {error && (
              <p className="signup-error" role="alert">
                {copy[error]}
              </p>
            )}
            {renderSessionPanel()}
          </div>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
