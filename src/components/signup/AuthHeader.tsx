import type { MouseEvent, ReactElement } from 'react'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import ThemeSelect, { type ThemeControlProps } from '../layout/ThemeSelect'
import type { SignupLanguage } from './signupCopy'

type AuthHeaderProps = {
  language: SignupLanguage
  onLanguageChange: (language: SignupLanguage) => void
  themeControl: ThemeControlProps
  navigate: BrowserNavigate
  homeLabel: string
  backLabel: string
  languageLabel: string
}

export default function AuthHeader({
  language,
  onLanguageChange,
  themeControl,
  navigate,
  homeLabel,
  backLabel,
  languageLabel,
}: AuthHeaderProps): ReactElement {
  function navigateHome(event: MouseEvent<HTMLAnchorElement>): void {
    event.preventDefault()
    navigate('/')
  }

  return (
    <header className="signup-nav">
      <div className="container signup-nav-inner">
        <a className="brand" href="/" onClick={navigateHome} aria-label={homeLabel}>
          <span className="brand-mark">
            <span />
          </span>
          dentalfind<span className="brand-dot">.</span>
        </a>
        <div className="signup-nav-actions">
          <a className="signup-page-home" href="/" onClick={navigateHome}>
            {backLabel}
          </a>
          <select
            className="language-select"
            aria-label={languageLabel}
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
  )
}
