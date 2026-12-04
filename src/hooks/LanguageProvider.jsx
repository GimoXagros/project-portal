import { useMemo, useState } from 'react'
import { LanguageContext, preferredLanguage } from './useLanguage'

export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(preferredLanguage)
  const value = useMemo(() => ({
    language,
    t: (korean, english) => language === 'en' ? english : korean,
    changeLanguage(next) {
      setLanguage(next)
      const url = new URL(window.location.href)
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', next)
        window.history.replaceState(window.history.state, '', url)
      }
      try { localStorage.setItem('project-portal-language', next) } catch { /* Keep the choice for this visit. */ }
    },
  }), [language])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
