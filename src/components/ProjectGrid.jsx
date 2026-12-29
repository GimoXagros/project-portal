import { useLanguage } from '../hooks/useLanguage'
import { useMemo, useState } from 'react'
import ProjectCard from './ProjectCard'
import ProjectFilters from './ProjectFilters'
import SectionHeading from './SectionHeading'
import { loupe } from '@lucasmarkes/hairline'
import { compareProjects, filterTypes, getProjectSearchText } from '../utils/projectMeta'

const category = project => filterTypes.includes(project.type) ? project.type : 'other'

// Mount only the magnifier. The React entry registers the entire figure set.
function mountLoupe(node) {
  const figure = loupe(node)
  return () => figure.destroy()
}

export default function ProjectGrid({ projects }) {
  const { t } = useLanguage()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [platform, setPlatform] = useState('all')
  const types = filterTypes.filter(type => type === 'all' || projects.some(project => category(project) === type))
  const platforms = useMemo(() => [...new Set(projects.flatMap((project) => project.platform || []))].sort(), [projects])
  const filtered = useMemo(() => projects.filter((project) => {
    const matchesQuery = !query || getProjectSearchText(project).includes(query.trim().toLocaleLowerCase('ko'))
    const matchesType = type === 'all' || category(project) === type
    const matchesPlatform = platform === 'all' || (project.platform || []).includes(platform)
    return matchesQuery && matchesType && matchesPlatform
  }).sort(compareProjects), [platform, projects, query, type])

  if (!projects.length) return <section className="projects-section section-pad" id="projects" aria-labelledby="projects-title">
    <SectionHeading index="01" eyebrow="ARCHIVE" title={t('프로젝트 아카이브', 'Project archive')} description={t('현재 공개된 프로젝트가 이곳에 표시됩니다.', 'Published projects appear here.')} />
    <div className="empty-state"><span aria-hidden="true">∅</span><h3>{t('아직 공개된 프로젝트가 없습니다.', 'No projects yet')}</h3><p>{t('공개 프로젝트를 준비하고 있습니다.', 'Projects will appear here when they are published.')}</p></div>
  </section>

  return <section className="projects-section section-pad" id="projects" aria-labelledby="projects-title">
    <SectionHeading index="01" eyebrow="ARCHIVE" title={t('프로젝트 아카이브', 'Project archive')} />
    <ProjectFilters types={types} query={query} setQuery={setQuery} type={type} setType={setType} platform={platform} setPlatform={setPlatform} platforms={platforms} resultCount={filtered.length} />
    {filtered.length ? <div className="project-grid">
      {filtered.map((project) => <ProjectCard project={project} key={project.id} />)}
    </div> : <div className="empty-state">
      <div className="search-loupe" ref={mountLoupe} aria-hidden="true" />
      <h3>{t('조건에 맞는 프로젝트가 없습니다.', 'No matching projects')}</h3>
      <p>{t('검색어나 필터를 바꾸어 다시 확인해 주세요.', 'Try a different search term or change your filters.')}</p>
      <button className="search-again" type="button" onClick={() => {
        setQuery('')
        setType('all')
        setPlatform('all')
        document.getElementById('project-search').focus()
      }}>{t('모든 프로젝트 보기', 'Browse all projects')}</button>
    </div>}
  </section>
}
