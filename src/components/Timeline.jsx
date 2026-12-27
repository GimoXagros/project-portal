import DevNoteLink from './DevNoteLink'
import { useLanguage } from '../hooks/useLanguage'
import { ArrowUpRight } from 'lucide-react'
import ReleaseItem from './ReleaseItem'
import SectionHeading from './SectionHeading'

export function UpdateFeed({ items, home = false }) {
  const { t } = useLanguage()
  const Heading = home ? 'h3' : 'h2'
  return <ol className="release-list update-feed">
    {items.map(({ project, entry, count }) => <ReleaseItem key={project.id} project={project} entry={entry}>
      <Heading><a href={`#/updates/${project.id}`}>
        {project.title}
        <span>{!home && t(`기록 ${count}건`, `${count} ${count === 1 ? 'entry' : 'entries'}`)}<ArrowUpRight size={18} aria-hidden="true" /></span>
      </a></Heading>
      <p>{entry?.summary || t('아직 기록된 업데이트가 없습니다.', 'No updates yet')}</p>
      <DevNoteLink entry={entry} />
    </ReleaseItem>)}
  </ol>
}

export default function Timeline({ updates, projects }) {
  const { t } = useLanguage()
  const latest = [...updates].sort((a, b) => b.date.localeCompare(a.date))
    .filter((update, index, all) => projects.some(project => project.id === update.projectId) && all.findIndex(item => item.projectId === update.projectId) === index)
    .slice(0, 4).map(entry => ({ entry, project: projects.find(item => item.id === entry.projectId) }))
  if (!latest.length) return null
  return <section className="timeline-section section-pad" id="updates" aria-labelledby="updates-title">
    <SectionHeading index="02" eyebrow="PROJECT NOTES" title={t('최근 업데이트', 'Latest updates')} description={t('프로젝트별 최신 변경 사항입니다.', 'The latest changes for each project.')} />
    <UpdateFeed items={latest} home />
    <a className="all-updates-link" href="#/updates">{t('전체 업데이트 보기', 'View all updates')} <ArrowUpRight size={17} /></a>
  </section>
}
