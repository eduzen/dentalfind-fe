import { useEffect, useState, type MouseEventHandler } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { ApiError } from '../../api/client'
import {
  completeGoogleSignup,
  getGoogleSignupStatus,
  registerSignup,
  type SignupCredentials,
  type SignupProfile,
  type SignupRole,
} from '../../services/signupApi'
import PracticeSignupForm from './PracticeSignupForm'
import ProfessionalSignupForm from './ProfessionalSignupForm'
import type { SignupCopy } from './signupCopy'

export type SignupProfileMethod =
  | { kind: 'email'; credentials: SignupCredentials }
  | { kind: 'google' }

type SignupProfileStepProps = {
  copy: SignupCopy
  role: SignupRole
  method: SignupProfileMethod
  onBack: () => void
  onNavigate: MouseEventHandler<HTMLAnchorElement>
}

type GoogleSession =
  | { status: 'checking' | 'expired' | 'failed' }
  | { status: 'ready' | 'completed'; email: string }

type SignupError = 'error' | 'emailSignupError' | 'profileError' | 'googleCompletionError'
type Submission =
  | { status: 'idle' | 'submitting' }
  | { status: 'error'; error: SignupError }
  | { status: 'success'; email: string }

function SignupProfileStep({ copy, role, method, onBack, onNavigate }: SignupProfileStepProps) {
  const isGoogle = method.kind === 'google'
  const [googleSession, setGoogleSession] = useState<GoogleSession>({ status: 'checking' })
  const [submission, setSubmission] = useState<Submission>({ status: 'idle' })

  useEffect(() => {
    if (!isGoogle) return

    const controller = new AbortController()
    void getGoogleSignupStatus(controller.signal).then(
      (session) => {
        if (controller.signal.aborted) return
        if (typeof session?.email !== 'string' || typeof session.completed !== 'boolean') {
          setGoogleSession({ status: 'failed' })
          return
        }
        if (session.role !== role) {
          setGoogleSession({ status: 'expired' })
          return
        }
        setGoogleSession({
          status: session.completed ? 'completed' : 'ready',
          email: session.email,
        })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        setGoogleSession({
          status: error instanceof ApiError && error.status === 404 ? 'expired' : 'failed',
        })
      },
    )
    return () => controller.abort()
  }, [isGoogle, role])

  async function submitProfile(profile: SignupProfile) {
    if (submission.status === 'submitting' || profile.role !== role) return
    if (isGoogle && googleSession.status !== 'ready') return

    setSubmission({ status: 'submitting' })
    try {
      const user =
        method.kind === 'google'
          ? await completeGoogleSignup(profile)
          : await registerSignup(method.credentials, profile)
      if (typeof user?.email === 'string') setSubmission({ status: 'success', email: user.email })
      else setSubmission({ status: 'error', error: 'error' })
    } catch (error) {
      let message: SignupError = 'error'
      if (error instanceof ApiError) {
        if (isGoogle && error.status === 409) message = 'googleCompletionError'
        else if (!isGoogle && error.status === 400) message = 'emailSignupError'
        else if (error.status === 422) message = 'profileError'
      }
      setSubmission({ status: 'error', error: message })
    }
  }

  const successfulEmail =
    submission.status === 'success'
      ? submission.email
      : isGoogle && googleSession.status === 'completed'
        ? googleSession.email
        : null

  if (successfulEmail !== null) {
    return (
      <div className="signup-success" role="status">
        <span className="signup-success-icon">
          <CheckCircle2 size={28} />
        </span>
        <h3>{isGoogle ? copy.googleSuccessTitle : copy.emailSuccessTitle}</h3>
        <p>
          {isGoogle ? copy.googleSuccessIntro : copy.emailSuccessIntro}{' '}
          <strong>{successfulEmail}</strong>.
        </p>
        {!isGoogle && (
          <p className="signup-verification-note">
            {copy.emailSuccessNote}{' '}
            <a href="/verify-email" onClick={onNavigate}>
              {copy.resendVerification}
            </a>
          </p>
        )}
        <a className="button button-dark" href={isGoogle ? '/' : '/login'} onClick={onNavigate}>
          {isGoogle ? copy.pageBack : copy.logIn}
        </a>
      </div>
    )
  }

  if (isGoogle && googleSession.status === 'checking') {
    return (
      <p className="signup-profile-status" role="status">
        {copy.googleChecking}
      </p>
    )
  }

  const submissionError = submission.status === 'error' ? submission.error : null
  const email = !isGoogle
    ? method.credentials.email
    : googleSession.status === 'ready'
      ? googleSession.email
      : null
  if (email === null || submissionError === 'googleCompletionError') {
    const message =
      googleSession.status === 'expired'
        ? copy.googleExpired
        : googleSession.status === 'failed'
          ? copy.googleStatusError
          : copy.googleCompletionError
    return (
      <>
        <p className="signup-error" role="alert">
          {message}
        </p>
        <div className="signup-recovery-actions">
          <button className="button button-dark" type="button" onClick={onBack}>
            {copy.restartSignup}
          </button>
          <a href="/login" onClick={onNavigate}>
            {copy.logIn}
          </a>
        </div>
      </>
    )
  }

  const formProps = {
    copy,
    email,
    isSubmitting: submission.status === 'submitting',
    backLabel: isGoogle ? copy.backToMethods : copy.backToCredentials,
    onBack,
  }

  return (
    <>
      {submissionError && (
        <p className="signup-error" role="alert">
          {copy[submissionError]}{' '}
          {submissionError === 'emailSignupError' && (
            <a href="/login" onClick={onNavigate}>
              {copy.logIn}
            </a>
          )}
        </p>
      )}
      {role === 'professional' ? (
        <ProfessionalSignupForm
          {...formProps}
          onSubmit={(profile) => void submitProfile({ ...profile, role })}
        />
      ) : (
        <PracticeSignupForm
          {...formProps}
          onSubmit={(profile) => void submitProfile({ ...profile, role })}
        />
      )}
    </>
  )
}

export default SignupProfileStep
