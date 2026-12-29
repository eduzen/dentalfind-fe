import { SunMoon } from 'lucide-react'
import type { ReactElement } from 'react'
import type { ThemePreference } from '../../hooks/useTheme'
import type { Language } from '../opportunities/opportunities'

export type ThemeControlProps = {
  theme: ThemePreference
  onThemeChange: (theme: ThemePreference) => void
}

type ThemeSelectProps = ThemeControlProps & { language: Language }

const themeCopy = {
  en: { label: 'Appearance', system: 'System', light: 'Light', dark: 'Dark' },
  nl: { label: 'Weergave', system: 'Systeem', light: 'Licht', dark: 'Donker' },
  es: { label: 'Apariencia', system: 'Sistema', light: 'Claro', dark: 'Oscuro' },
}

export default function ThemeSelect({
  language,
  theme,
  onThemeChange,
}: ThemeSelectProps): ReactElement {
  const copy = themeCopy[language]

  return (
    <span className="theme-control">
      <SunMoon size={16} aria-hidden="true" />
      <select
        className="language-select"
        aria-label={copy.label}
        value={theme}
        onChange={(event) => onThemeChange(event.target.value as ThemePreference)}
      >
        <option value="system">{copy.system}</option>
        <option value="light">{copy.light}</option>
        <option value="dark">{copy.dark}</option>
      </select>
    </span>
  )
}
