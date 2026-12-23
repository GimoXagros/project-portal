import { ExternalLink } from 'lucide-react'
import { useLanguage } from '../hooks/useLanguage'

export default function DevNoteLink({ entry, className = 'dev-note-link', koLabel = '개발 기록 읽기', enLabel = 'Read development notes' }) {
  const { language, t } = useLanguage()
  const ko = entry?.devNoteUrl
  const en = entry?.devNoteEnUrl
  if (!ko && !en) return null

  const useEnglish = en && (language === 'en' || !ko)
  // Tistory recognizes translations by tag, but originals inherit the last language.
  const href = useEnglish ? en : en ? `${ko}?lang=ko` : ko
  const label = t(ko ? koLabel : `${koLabel} (영어)`, en ? enLabel : `${enLabel} (Korean)`)
  return <a className={className} href={href} hrefLang={useEnglish ? 'en' : 'ko'} target="_blank" rel="noreferrer">
    {label} <ExternalLink size={14} aria-hidden="true" />
  </a>
}
