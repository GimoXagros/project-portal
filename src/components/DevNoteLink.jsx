import { ExternalLink } from 'lucide-react'
import { useLanguage } from '../hooks/useLanguage'

export default function DevNoteLink({ entry }) {
  const { language, t } = useLanguage()
  const ko = entry?.devNoteUrl
  const en = entry?.devNoteEnUrl
  if (!ko && !en) return null

  const useEnglish = en && (language === 'en' || !ko)
  const label = t(ko ? '개발 기록 읽기' : '개발 기록 읽기 (영어)', en ? 'Read development notes' : 'Read development notes (Korean)')
  return <a className="dev-note-link" href={useEnglish ? en : ko} hrefLang={useEnglish ? 'en' : 'ko'} target="_blank" rel="noreferrer">
    {label} <ExternalLink size={14} aria-hidden="true" />
  </a>
}
