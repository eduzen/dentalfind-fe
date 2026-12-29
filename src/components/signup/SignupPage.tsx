import { useEffect, useState, type MouseEvent, type ReactElement } from 'react'
import { ShieldCheck } from 'lucide-react'
import type { SignupCredentials, SignupRole } from '../../services/signupApi'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import ThemeSelect, { type ThemeControlProps } from '../layout/ThemeSelect'
import SignupChoice from './SignupChoice'
import SignupMethodStep from './SignupMethodStep'
import SignupProfileStep, { type SignupProfileMethod } from './SignupProfileStep'
import { signupCopy, type SignupLanguage } from './signupCopy'
import './signup.css'

type SignupPageProps = {
  language: SignupLanguage
  onLanguageChange: (language: SignupLanguage) => void
  themeControl: ThemeControlProps
  pathname: string
  navigate: BrowserNavigate
}

type RoleStep = 'method' | 'profile'
type SignupRoute = { step: 'choice' } | { role: SignupRole; step: RoleStep } | null

function getSignupRoute(pathname: string): SignupRoute {
  const normalizedPath = pathname.replace(/\/+$/, '')
  if (normalizedPath === '/sign-up') return { step: 'choice' }

  const match = normalizedPath.match(/^\/sign-up\/(work|practice)(?:\/(profile))?$/)
  if (!match) return null

  return {
    role: match[1] === 'work' ? 'professional' : 'practice',
    step: match[2] ? 'profile' : 'method',
  }
}

function rolePath(role: SignupRole, step: RoleStep): string {
  const roleSlug = role === 'professional' ? 'work' : 'practice'
  return `/sign-up/${roleSlug}${step === 'profile' ? '/profile' : ''}`
}

function SignupPage({
  language,
  onLanguageChange,
  themeControl,
  pathname,
  navigate,
}: SignupPageProps): ReactElement {
  const copy = signupCopy[language]
  const route = getSignupRoute(pathname)
  const [signupAccount, setSignupAccount] = useState<{
    role: SignupRole
    credentials: SignupCredentials
  } | null>(null)
  const googleEnabled = import.meta.env.VITE_GOOGLE_LOGIN_ENABLED === 'true'
  const search = window.location.search
  const googleResult = googleEnabled ? new URLSearchParams(search).get('google') : null
  const role = route && route.step !== 'choice' ? route.role : null
  const credentials = signupAccount?.role === role ? signupAccount.credentials : undefined
  let profileMethod: SignupProfileMethod | null = null
  if (googleResult === 'pending') {
    profileMethod = { kind: 'google' }
  } else if (credentials) {
    profileMethod = { kind: 'email', credentials }
  }

  let redirect: string | null = null
  if (!route) {
    redirect = '/sign-up'
  } else if (route.step === 'profile' && !profileMethod) {
    redirect = rolePath(route.role, 'method')
  } else {
    const canonicalPath = route.step === 'choice' ? '/sign-up' : rolePath(route.role, route.step)
    if (canonicalPath !== pathname) redirect = canonicalPath + search
  }

  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true })
  }, [navigate, redirect])

  function chooseRole(nextRole: SignupRole) {
    setSignupAccount(null)
    navigate(rolePath(nextRole, 'method'))
  }

  function startOver() {
    setSignupAccount(null)
    navigate('/sign-up')
  }

  function navigateLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    navigate(event.currentTarget.pathname)
  }

  function renderSignupStep() {
    if (!route) return null
    if (route.step === 'choice') return <SignupChoice copy={copy} onChoose={chooseRole} />

    const { role, step } = route
    if (step === 'method') {
      return (
        <SignupMethodStep
          key={role}
          copy={copy}
          role={role}
          googleEnabled={googleEnabled}
          googleResult={googleResult}
          credentials={credentials}
          onBack={startOver}
          onContinue={(credentials) => {
            setSignupAccount({ role, credentials })
            navigate(rolePath(role, 'profile'))
          }}
        />
      )
    }

    if (!profileMethod) return null
    return (
      <SignupProfileStep
        key={`${role}:${profileMethod.kind}`}
        copy={copy}
        role={role}
        method={profileMethod}
        onBack={() => navigate(rolePath(role, 'method'))}
        onNavigate={navigateLink}
      />
    )
  }

  return (
    <main className="signup-page">
      <header className="signup-nav">
        <div className="container signup-nav-inner">
          <a className="brand" href="/" onClick={navigateLink} aria-label={copy.homeLabel}>
            <span className="brand-mark">
              <span />
            </span>
            dentalfind<span className="brand-dot">.</span>
          </a>
          <div className="signup-nav-actions">
            <a className="signup-page-home" href="/" onClick={navigateLink}>
              {copy.pageBack}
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
            {renderSignupStep()}
            {route && route.step !== 'profile' && (
              <p className="signup-login-prompt">
                {copy.hasAccount}{' '}
                <a href="/login" onClick={navigateLink}>
                  {copy.logIn}
                </a>
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default SignupPage
