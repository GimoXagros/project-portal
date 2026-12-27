import ReleaseItem from './ReleaseItem'
import RelatedNotes from './RelatedNotes'
import DevNoteLink from './DevNoteLink'
import { useLanguage } from '../hooks/useLanguage'
import { ExternalLink } from 'lucide-react'

export default function UpdateTimeline({ changelog, compact = false, limit, offset = 0 }) {
  const { t } = useLanguage()
  const entries = (changelog?.entries || []).slice(offset, limit === undefined ? undefined : offset + limit)
  if (!entries.length) return <div className="update-empty"><span aria-hidden="true">∅</span><h3>{t('아직 기록된 업데이트가 없습니다.', 'No updates yet')}</h3><p>{t('새 릴리스가 확인되면 이곳에 기록합니다.', 'New releases will appear here.')}</p></div>

  return <ol className={`release-list project-update-timeline${compact ? ' compact' : ''}`}>
    {entries.map((entry, index) => <ReleaseItem key={entry.id} entry={entry} latest={!compact && offset + index === 0}>
      <h3>{entry.title}</h3>
      <p>{entry.summary}</p>
      {!compact && entry.changes?.length > 0 && <details className="release-changes" open={offset + index === 0}>
        <summary>{t(`변경 사항 ${entry.changes.length}건`, `${entry.changes.length} ${entry.changes.length === 1 ? 'change' : 'changes'}`)}</summary>
        <ul>{entry.changes.map(change => <li key={change}>{change}</li>)}</ul>
      </details>}
      {(entry.devNoteUrl || entry.devNoteEnUrl || entry.gameplayNotes || (!compact && entry.releaseUrl)) && <div className="update-source-links">
        <DevNoteLink entry={entry} />
        {entry.gameplayNotes && <DevNoteLink
          entry={{ devNoteUrl: entry.gameplayNotes.ko, devNoteEnUrl: entry.gameplayNotes.en }}
          koLabel="플레이 촬영 기록" enLabel="Gameplay capture notes" />}
        {!compact && entry.releaseUrl && <a href={entry.releaseUrl} target="_blank" rel="noreferrer">{entry.sourceLabel || t('GitHub 릴리스 보기', 'View release on GitHub')} <ExternalLink size={14} /></a>}
      </div>}
      {!compact && <RelatedNotes group={entry.id} />}
    </ReleaseItem>)}
  </ol>
}
