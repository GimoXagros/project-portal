import { useLanguage } from '../hooks/useLanguage'
import { ArrowUpRight } from 'lucide-react'
import ProjectLogo from './ProjectLogo'
import { projectBrandStyle, getStatusLabel, getTypeLabel } from '../utils/projectMeta'

export default function ProjectCard({ project, onOpen, featured = false }) {
  const { t } = useLanguage()
  return <article className="project-card project-branded" data-project-id={project.id} style={projectBrandStyle(project)}>
    <ProjectLogo project={project} />
    <div className="project-card-body">
      <div className="card-topline">
        <span className="type-label">{getTypeLabel(project.type, t)}</span>
        {featured && <span className="featured-ribbon">{t('추천', 'Featured')}</span>}
      </div>
      <h3>{project.title}</h3>
      <div className="project-release-line"><span>{project.version || t('버전 미정', 'Version pending')}</span><span className={`status-badge status-${project.status}`}>{getStatusLabel(project.status, t)}</span></div>
      {project.prerelease && <div className="project-prerelease-line"><span>{t('시험판 ·', 'Pre-release ·')} {project.prerelease.version}</span></div>}
      <p className="project-summary">{project.subtitle || project.description}</p>
      <div className="chip-row" aria-label={t(`플랫폼: ${(project.platform || []).join(', ')}`, `Platforms: ${(project.platform || []).join(', ')}`)} title={(project.platform || []).join(', ')}>{(project.platform || []).slice(0, 2).map((platform) => <span className="chip" key={platform}>{platform}</span>)}{project.platform?.length > 2 && <span className="chip">+{project.platform.length - 2}</span>}</div>
      <div className="card-footer">
        <button type="button" onClick={() => onOpen(project.id)} aria-label={t(`${project.title} 상세보기`, `View details for ${project.title}`)}>{t('상세보기', 'View details')} <ArrowUpRight size={17} /></button>
      </div>
    </div>
  </article>
}
