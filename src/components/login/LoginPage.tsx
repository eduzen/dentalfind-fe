import { useEffect, useState, type MouseEvent, type ReactElement } from 'react'
import { ShieldCheck } from 'lucide-react'
import { apiBaseUrl, apiFetch } from '../../api/client'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import type { SignupLanguage } from '../signup/signupCopy'
import { loginCopy } from './loginCopy'
import { login as loginWithApi } from '../../services/authApi'
import LoginForm from './LoginForm'
import ThemeSelect, { type ThemeControlProps } from '../layout/ThemeSelect'
import '../signup/signup.css'
import './login.css'

type LoginPageProps = {
  language: SignupLanguage
  onLanguageChange: (language: SignupLanguage) => void
  themeControl: ThemeControlProps
  navigate: BrowserNavigate
}

type LoginCredentials = { email: string; password: string }
type GoogleLoginStatus = 'idle' | 'checking' | 'signed-in' | 'signup-required' | 'error'

function LoginPage({
  language,
  onLanguageChange,
  themeControl,
  navigate,
}: LoginPageProps): ReactElement {
  const copy = loginCopy[language]
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loginError, setLoginError] = useState('')
  const googleEnabled = import.meta.env.VITE_GOOGLE_LOGIN_ENABLED === 'true'
  const [googleStatus, setGoogleStatus] = useState<GoogleLoginStatus>(() => {
    if (!googleEnabled) return 'idle'
    const result = new URLSearchParams(window.location.search).get('google')
    if (result === 'success') return 'checking'
    if (result === 'signup-required') return 'signup-required'
    return result === 'error' || result === 'unavailable' ? 'error' : 'idle'
  })

  useEffect(() => {
    if (!googleEnabled || googleStatus === 'idle') return
    if (googleStatus !== 'checking') {
      const url = new URL(window.location.href)
      if (url.searchParams.has('google')) {
        url.searchParams.delete('google')
        window.history.replaceState(window.history.state, '', url)
      }
      return
    }

    const controller = new AbortController()
    void apiFetch<unknown>('/api/auth/me', { signal: controller.signal }).then(
      (user) => {
        if (controller.signal.aborted) return
        const hasSession =
          user !== null &&
          typeof user === 'object' &&
          'email' in user &&
          typeof user.email === 'string'
        setGoogleStatus(hasSession ? 'signed-in' : 'error')
      },
      () => {
        if (!controller.signal.aborted) setGoogleStatus('error')
      },
    )
    return () => controller.abort()
  }, [googleEnabled, googleStatus])

  async function handleSubmit(credentials: LoginCredentials): Promise<void> {
    setIsSubmitting(true)
    setLoginError('')
    try {
      await loginWithApi(credentials)
      setSubmitted(true)
    } catch {
      setLoginError(copy.loginFailed)
    } finally {
      setIsSubmitting(false)
    }
  }

  function navigateHome(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    navigate('/')
  }

  function navigateSignup(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    navigate('/sign-up')
  }

  function submitLogin(credentials: LoginCredentials): void {
    void handleSubmit(credentials)
  }

  return (
    <main className="signup-page">
      <header className="signup-nav">
        <div className="container signup-nav-inner">
          <a className="brand" href="/" onClick={navigateHome} aria-label={copy.homeLabel}>
            <span className="brand-mark">
              <span />
            </span>
            dentalfind<span className="brand-dot">.</span>
          </a>
          <div className="signup-nav-actions">
            <a className="signup-page-home" href="/" onClick={navigateHome}>
              {copy.back}
            </a>
            <select
              className="language-select"
              aria-label={copy.languageLabel}
              value={language}
              onChange={(event) => onLanguageChange(event.target.value as SignupLanguage)}
            >
              <option value="nl">NL</option>
              <option value="en">EN</option>
              <option value="es">ES</option>
            </select>
            <ThemeSelect language={language} {...themeControl} />
          </div>
        </div>
      </header>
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
            {googleStatus === 'checking' && <p role="status">{copy.googleChecking}</p>}
            {googleStatus === 'signed-in' && (
              <div className="signup-success" role="status">
                <h3>{copy.googleSuccess}</h3>
                <a href="/" onClick={navigateHome}>
                  {copy.homeLabel}
                </a>
              </div>
            )}
            {googleStatus === 'error' && <p role="alert">{copy.googleError}</p>}
            {googleStatus === 'signup-required' && <p role="status">{copy.googleSignupRequired}</p>}
            {googleEnabled && googleStatus !== 'signed-in' && googleStatus !== 'checking' && (
              <a
                className="google-login-link"
                href={`${apiBaseUrl}/api/auth/google/start?intent=login`}
              >
                {copy.googleButton}
              </a>
            )}
            {googleStatus === 'signed-in' || googleStatus === 'checking' ? null : submitted ? (
              <div className="signup-success" role="status">
                <h3>{copy.successTitle}</h3>
                <p>{copy.successMessage}</p>
                <button
                  className="button button-dark"
                  type="button"
                  onClick={() => navigate('/opportunities')}
                >
                  {copy.successAction}
                </button>
              </div>
            ) : (
              <>
                {loginError && (
                  <p className="login-error" role="alert">
                    {loginError}
                  </p>
                )}
                <LoginForm language={language} isSubmitting={isSubmitting} onSubmit={submitLogin} />
                <div className="login-form-links">
                  <a
                    href="/verify-email"
                    onClick={(event) => {
                      event.preventDefault()
                      navigate('/verify-email')
                    }}
                  >
                    {copy.resendVerification}
                  </a>
                </div>
              </>
            )}
            <p className="login-signup-prompt">
              {copy.noAccount}{' '}
              <a href="/sign-up" onClick={navigateSignup}>
                {copy.signUp}
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
