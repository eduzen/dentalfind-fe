import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  googleSignupStartUrl,
  type SignupCredentials,
  type SignupRole,
} from '../../services/signupApi'
import AccountCredentialsForm from './AccountCredentialsForm'
import type { SignupCopy } from './signupCopy'

type SignupMethodStepProps = {
  copy: SignupCopy
  role: SignupRole
  googleEnabled: boolean
  googleResult: string | null
  credentials?: SignupCredentials
  onBack: () => void
  onContinue: (credentials: SignupCredentials) => void
}

function SignupMethodStep({
  copy,
  role,
  googleEnabled,
  googleResult,
  credentials,
  onBack,
  onContinue,
}: SignupMethodStepProps) {
  const [useEmail, setUseEmail] = useState(!googleResult && !!credentials)

  if (!googleEnabled || useEmail) {
    return (
      <AccountCredentialsForm
        copy={copy}
        initialValues={credentials ?? { email: '', password: '' }}
        backLabel={googleEnabled ? copy.backToMethods : copy.backToChoice}
        onBack={googleEnabled ? () => setUseEmail(false) : onBack}
        onContinue={onContinue}
      />
    )
  }

  return (
    <div className="signup-form-view">
      <button className="signup-back" type="button" onClick={onBack}>
        <ArrowLeft size={15} />
        {copy.backToChoice}
      </button>
      <div className="signup-panel-heading">
        <span className="signup-step">02 / 03</span>
        <h3>{copy.credentialsTitle}</h3>
        <p>{copy.methodHint}</p>
      </div>
      {(googleResult === 'error' || googleResult === 'unavailable') && (
        <p className="signup-error" role="alert">
          {googleResult === 'unavailable' ? copy.googleUnavailable : copy.googleStartError}
        </p>
      )}
      <div className="signup-form">
        <a className="button button-light" href={googleSignupStartUrl(role)}>
          {copy.googleMethod}
        </a>
        <button
          className="button button-dark signup-submit"
          type="button"
          onClick={() => setUseEmail(true)}
        >
          {copy.emailMethod}
        </button>
      </div>
    </div>
  )
}

export default SignupMethodStep
