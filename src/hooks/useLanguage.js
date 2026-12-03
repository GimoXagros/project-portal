import { createContext, useContext } from 'react'

export const LanguageContext = createContext({ language: 'ko', t: (korean) => korean })

export function useLanguage() {
  return useContext(LanguageContext)
}

export function preferredLanguage() {
  try {
    const saved = localStorage.getItem('project-portal-language')
    if (saved === 'en' || saved === 'ko') return saved
  } catch { /* Browser preferences still work when storage is unavailable. */ }
  const preferred = (navigator.languages || [navigator.language])
    .map(tag => tag.split('-')[0].toLowerCase())
    .find(language => language === 'ko' || language === 'en')
  return preferred || 'ko'
}
