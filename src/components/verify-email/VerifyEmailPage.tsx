import { useState, type FormEvent, type ReactElement } from 'react'
import { ApiError } from '../../api/client'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import { resendVerification, verifyEmail } from '../../services/authApi'
import AppLink from '../layout/AppLink'
import type { SignupLanguage } from '../signup/signupCopy'
import { verifyEmailCopy } from './verifyEmailCopy'
import '../public-pages.css'
import '../signup/signup.css'

type VerifyEmailPageProps = {
  language: SignupLanguage
  navigate: BrowserNavigate
}

type VerifyStatus = 'idle' | 'submitting' | 'verified' | 'invalid' | 'error'
type ResendStatus = 'idle' | 'submitting' | 'sent' | 'error'

export default function VerifyEmailPage({
  language,
  navigate,
}: VerifyEmailPageProps): ReactElement {
  const copy = verifyEmailCopy[language]
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token'))
  const [verifyStatus, setVerifyStatus] = useState<VerifyStatus>('idle')
  const [resendStatus, setResendStatus] = useState<ResendStatus>('idle')

  async function confirmEmail(): Promise<void> {
    if (!token || verifyStatus === 'submitting') return
    setVerifyStatus('submitting')
    try {
      await verifyEmail(token)
      const url = new URL(window.location.href)
      url.searchParams.delete('token')
      window.history.replaceState(window.history.state, '', url)
      setVerifyStatus('verified')
    } catch (error) {
      setVerifyStatus(error instanceof ApiError && error.status === 400 ? 'invalid' : 'error')
    }
  }

  async function sendLink(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (resendStatus === 'submitting') return
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    setResendStatus('submitting')
    try {
      await resendVerification(email)
      setResendStatus('sent')
    } catch {
      setResendStatus('error')
    }
  }

  return (
    <section className="public-page container">
      <header className="public-page-heading">
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      {verifyStatus === 'verified' ? (
        <p role="status">{copy.verified}</p>
      ) : (
        <>
          {token && verifyStatus !== 'invalid' && (
            <button
              type="button"
              className="button button-dark"
              onClick={() => void confirmEmail()}
              disabled={verifyStatus === 'submitting'}
            >
              {verifyStatus === 'submitting' ? copy.verifying : copy.confirm}
            </button>
          )}
          {verifyStatus === 'invalid' && <p role="alert">{copy.invalid}</p>}
          {verifyStatus === 'error' && <p role="alert">{copy.error}</p>}
          <form
            className="signup-form public-page-heading"
            onSubmit={(event) => void sendLink(event)}
          >
            <h2>{copy.resendTitle}</h2>
            <label className="signup-field" htmlFor="verification-email">
              <span>{copy.email}</span>
              <input
                id="verification-email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <div>
              <button
                className="button button-light"
                type="submit"
                disabled={resendStatus === 'submitting'}
              >
                {resendStatus === 'submitting' ? copy.sending : copy.resend}
              </button>
            </div>
            {resendStatus === 'sent' && <p role="status">{copy.sent}</p>}
            {resendStatus === 'error' && <p role="alert">{copy.error}</p>}
          </form>
        </>
      )}
      <AppLink href="/login" navigate={navigate} className="text-link">
        {copy.login}
      </AppLink>
    </section>
  )
}
