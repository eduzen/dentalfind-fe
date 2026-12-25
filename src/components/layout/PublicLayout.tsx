import type { ReactElement, ReactNode } from 'react'
import type { BrowserNavigate } from '../../hooks/useBrowserPath'
import type { Language } from '../opportunities/opportunities'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import type { ThemeControlProps } from './ThemeSelect'

type PublicLayoutProps = {
  language: Language
  onLanguageChange: (language: Language) => void
  themeControl: ThemeControlProps
  pathname: string
  navigate: BrowserNavigate
  children: ReactNode
}

export default function PublicLayout({
  language,
  onLanguageChange,
  themeControl,
  pathname,
  navigate,
  children,
}: PublicLayoutProps): ReactElement {
  return (
    <main>
      <SiteHeader
        key={pathname}
        language={language}
        onLanguageChange={onLanguageChange}
        themeControl={themeControl}
        pathname={pathname}
        navigate={navigate}
      />
      {children}
      <SiteFooter language={language} navigate={navigate} />
    </main>
  )
}
