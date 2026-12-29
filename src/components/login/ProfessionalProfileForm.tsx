import { useState, type FormEvent, type ReactElement } from 'react'
import { apiFetchWithCsrf } from '../../api/client'
import type { ProfessionalProfileOut } from '../../api/generated/models'
import { signupCopy, type SignupLanguage } from '../signup/signupCopy'
import { isSignupProfession, signupProfessions } from '../signup/signupProfessions'
import { loginCopy } from './loginCopy'

type ProfessionalProfileFormProps = {
  language: SignupLanguage
  disabled: boolean
  onSave: (profile: ProfessionalProfileOut) => void
}

export default function ProfessionalProfileForm({
  language,
  disabled,
  onSave,
}: ProfessionalProfileFormProps): ReactElement {
  const signup = signupCopy[language]
  const copy = loginCopy[language]
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const profession = data.get('profession')
    if (!isSignupProfession(profession) || status === 'saving' || disabled) return
    setStatus('saving')
    try {
      onSave(
        await apiFetchWithCsrf<ProfessionalProfileOut>('/api/auth/me/professional-profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profession, city: String(data.get('city')).trim() }),
        }),
      )
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="signup-form" onSubmit={(event) => void submit(event)}>
      <h3>{signup.workFormTitle}</h3>
      <p>{copy.profileHint}</p>
      <label className="signup-field">
        <span>{signup.fields.profession}</span>
        <select className="signup-select" name="profession" defaultValue="" required>
          <option value="" disabled>
            {signup.placeholders.profession}
          </option>
          {signupProfessions.map((value) => (
            <option key={value} value={value}>
              {signup.professions[value]}
            </option>
          ))}
        </select>
      </label>
      <label className="signup-field">
        <span>{signup.fields.city}</span>
        <input name="city" autoComplete="address-level2" maxLength={100} />
      </label>
      <button
        type="submit"
        className="button button-dark"
        disabled={disabled || status === 'saving'}
      >
        {status === 'saving' ? signup.submitting : signup.submit}
      </button>
      {status === 'error' && (
        <p className="signup-error" role="alert">
          {copy.profileError}
        </p>
      )}
    </form>
  )
}
