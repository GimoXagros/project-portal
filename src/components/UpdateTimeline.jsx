import { useLanguage } from '../hooks/useLanguage'
import { ExternalLink } from 'lucide-react'

export default function UpdateTimeline({ changelog, compact = false, limit }) {
  const { t } = useLanguage()
  const entries = (changelog?.entries || []).slice(0, limit)
  if (!entries.length) return <div className="update-empty"><span aria-hidden="true">∅</span><h3>{t('아직 기록된 업데이트가 없습니다.', 'No updates yet')}</h3><p>{t('새 릴리스가 확인되면 이곳에 기록합니다.', 'New releases will appear here.')}</p></div>

  return <ol className={`project-update-timeline ${compact ? 'compact' : ''}`}>
    {entries.map((entry, index) => <li key={entry.id} className={index === 0 ? 'latest' : ''}>
      <div className="update-marker" aria-hidden="true"><span /></div>
      <article>
        <div className="update-meta"><time dateTime={entry.date}>{entry.date}</time><code>{entry.version}</code>{entry.status === 'prerelease' ? <b className="prerelease-badge">PRE-RELEASE</b> : index === 0 && <b>LATEST</b>}</div>
        <h3>{entry.title}</h3>
        <p>{entry.summary}</p>
        {!compact && entry.changes?.length > 0 && <ul>{entry.changes.map((change) => <li key={change}>{change}</li>)}</ul>}
        {(entry.devNoteUrl || entry.devNoteEnUrl || entry.gameplayNotes || (!compact && entry.releaseUrl)) && <div className="update-source-links">
          {entry.devNoteUrl && <a href={entry.devNoteUrl} hrefLang="ko" target="_blank" rel="noreferrer">{t(entry.devNoteEnUrl ? '개발 기록 (한국어)' : '개발노트 읽기', 'Read the development notes (Korean)')} <ExternalLink size={14} /></a>}
          {entry.devNoteEnUrl && <a href={entry.devNoteEnUrl} hrefLang="en" target="_blank" rel="noreferrer">{t('개발 기록 (영어)', 'Read the development notes (English)')} <ExternalLink size={14} /></a>}
          {entry.gameplayNotes && <>
            <a href={entry.gameplayNotes.ko} hrefLang="ko" target="_blank" rel="noreferrer">{t('플레이 촬영 기록 (한국어)', 'Gameplay capture notes (Korean)')} <ExternalLink size={14} /></a>
            <a href={entry.gameplayNotes.en} hrefLang="en" target="_blank" rel="noreferrer">{t('플레이 촬영 기록 (영어)', 'Gameplay capture notes (English)')} <ExternalLink size={14} /></a>
          </>}
          {!compact && entry.releaseUrl && <a href={entry.releaseUrl} target="_blank" rel="noreferrer">{entry.sourceLabel || t('GitHub 릴리스 보기', 'View release on GitHub')} <ExternalLink size={14} /></a>}
        </div>}
      </article>
    </li>)}
  </ol>
}
