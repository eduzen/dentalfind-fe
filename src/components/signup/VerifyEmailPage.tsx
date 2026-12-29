import { useEffect, useState, type FormEvent, type ReactElement } from 'react'
import {
  appsAccountsApiResendVerificationEmail,
  appsAccountsApiVerifyEmail,
} from '../../api/generated/auth/auth'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import AppLink from '../layout/AppLink'
import { verificationCopy } from './verificationCopy'
import type { SignupLanguage } from './signupCopy'
import './signup.css'

type VerifyEmailPageProps = { language: SignupLanguage; navigate: BrowserNavigate }
type RequestStatus = 'idle' | 'pending' | 'success' | 'error'

export default function VerifyEmailPage({
  language,
  navigate,
}: VerifyEmailPageProps): ReactElement {
  const copy = verificationCopy[language]
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get('token'))
  const [verification, setVerification] = useState<RequestStatus>('idle')
  const [resend, setResend] = useState<RequestStatus>('idle')

  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('token')) return
    url.searchParams.delete('token')
    window.history.replaceState(window.history.state, '', url)
  }, [])

  async function verify(): Promise<void> {
    if (!token || verification === 'pending') return
    setVerification('pending')
    try {
      await appsAccountsApiVerifyEmail({ token })
      setToken(null)
      setVerification('success')
    } catch {
      setVerification('error')
    }
  }

  async function requestLink(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (resend === 'pending') return
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    setResend('pending')
    try {
      await appsAccountsApiResendVerificationEmail({ email })
      setResend('success')
    } catch {
      setResend('error')
    }
  }

  return (
    <section className="signup-section container">
      <div className="signup-panel">
        <h1>{copy.title}</h1>
        {verification === 'success' ? (
          <p role="status">{copy.verified}</p>
        ) : (
          <>
            {token && (
              <button
                className="button button-dark"
                type="button"
                disabled={verification === 'pending'}
                onClick={() => void verify()}
              >
                {copy.confirm}
              </button>
            )}
            {verification === 'error' && (
              <p className="signup-error" role="alert">
                {copy.verifyError}
              </p>
            )}
            <form className="signup-form" onSubmit={(event) => void requestLink(event)}>
              <h2>{copy.request}</h2>
              <label className="signup-field">
                <span>{copy.email}</span>
                <input type="email" name="email" autoComplete="email" required />
              </label>
              <button className="button button-dark" type="submit" disabled={resend === 'pending'}>
                {copy.send}
              </button>
              {resend === 'success' && <p role="status">{copy.sent}</p>}
              {resend === 'error' && (
                <p className="signup-error" role="alert">
                  {copy.resendError}
                </p>
              )}
            </form>
          </>
        )}
        <AppLink navigate={navigate} href="/login" className="text-link">
          {copy.login}
        </AppLink>
      </div>
    </section>
  )
}
