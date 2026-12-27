import { BookOpen, FlaskConical, Tag } from 'lucide-react'
import { useLanguage } from '../hooks/useLanguage'
import { projectBrandStyle } from '../utils/projectMeta'

export default function ReleaseItem({ entry, project, latest, children }) {
  const { t } = useLanguage()
  const preview = entry?.status === 'prerelease'
  const stable = entry?.status === 'release'
  const Icon = preview ? FlaskConical : stable ? Tag : BookOpen
  return <li className={project ? 'project-branded' : latest ? 'latest' : undefined} style={project && projectBrandStyle(project)}>
    <div className="update-marker" aria-hidden="true"><Icon size={17} /></div>
    <article>
      {entry && <div className="update-meta">
        <time dateTime={entry.date}>{entry.date}</time>
        <code>{entry.version}</code>
        <span className={preview ? 'prerelease-badge' : undefined}>
          {preview ? t('시험판', 'Pre-release') : stable ? t('정식판', 'Stable') : t('기록', 'Note')}
        </span>
        {latest && <strong>{t('최신 기록', 'Latest update')}</strong>}
      </div>}
      {children}
    </article>
  </li>
}
