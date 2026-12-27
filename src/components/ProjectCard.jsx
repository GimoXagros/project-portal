import { useLanguage } from '../hooks/useLanguage'
import { ArrowUpRight, Star } from 'lucide-react'
import ProjectLogo from './ProjectLogo'
import { projectBrandStyle, getStatusLabel, getTypeLabel } from '../utils/projectMeta'

export default function ProjectCard({ project }) {
  const { t } = useLanguage()
  const platforms = (project.platform || []).join(', ')
  return <article className="project-card project-branded" data-project-id={project.id} style={projectBrandStyle(project)}>
    <div className="card-art">
      <ProjectLogo project={project} />
      <span className="project-open" aria-hidden="true"><ArrowUpRight size={22} /></span>
    </div>
    <div className="project-card-body">
      <div className="card-topline">
        <span className="type-label">{getTypeLabel(project.type, t)}</span>
        {project.featured && <span className="featured-ribbon"><Star size={14} fill="currentColor" aria-hidden="true" />{t('추천', 'Featured')}</span>}
      </div>
      <h3><a href={`#/project/${encodeURIComponent(project.id)}`} title={platforms}>{project.title}</a></h3>
      <p className="project-summary">{project.subtitle || project.description}</p>
      <div className="chip-row" aria-label={t(`플랫폼: ${platforms}`, `Platforms: ${platforms}`)}>{(project.platform || []).slice(0, 2).map((platform) => <span className="chip" key={platform}>{platform}</span>)}{project.platform?.length > 2 && <span className="chip">+{project.platform.length - 2}</span>}</div>
      <div className="project-release-line"><span>{project.version || t('버전 미정', 'Version pending')}</span><span className={`status-badge status-${project.status}`}>{getStatusLabel(project.status, t)}</span></div>
      {project.prerelease && <div className="project-prerelease-line"><span>{t('시험판 ·', 'Pre-release ·')} {project.prerelease.version}</span></div>}
    </div>
  </article>
}
