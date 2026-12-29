import { useState } from 'react'

export type ThemePreference = 'system' | 'light' | 'dark'

type ThemeState = {
  theme: ThemePreference
  setTheme: (theme: ThemePreference) => void
}

// Keep in sync with the first-paint script in index.html.
const THEME_STORAGE_KEY = 'dentalfind-theme'

function getInitialTheme(): ThemePreference {
  const theme = document.documentElement.dataset.theme
  return theme === 'dark' || theme === 'light' ? theme : 'system'
}

export function useTheme(): ThemeState {
  const [theme, setPreference] = useState(getInitialTheme)

  function setTheme(next: ThemePreference): void {
    const followsSystem = next === 'system'
    const { dataset } = document.documentElement
    if (followsSystem) delete dataset.theme
    else dataset.theme = next

    const scheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
    if (scheme) scheme.content = followsSystem ? 'light dark' : next

    setPreference(next)
    try {
      if (followsSystem) window.localStorage.removeItem(THEME_STORAGE_KEY)
      else window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // The preference still applies to the current page.
    }
  }

  return { theme, setTheme }
}
