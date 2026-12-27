import RelatedNotes from './RelatedNotes'
import { UpdateFeed } from './Timeline'
import { useLanguage } from '../hooks/useLanguage'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import UpdateTimeline from './UpdateTimeline'
import { getProjectChangelog } from '../data/changelogs'
import { projectBrandStyle } from '../utils/projectMeta'

export default function UpdatesPage({ projects, projectId, onHome, onOpenProject }) {
  const { language, t } = useLanguage()
  const project = projectId ? projects.find((item) => item.id === projectId) : null
  if (projectId && !project) return <main className="not-found section-pad" id="main-content"><span>404</span><h1>{t('업데이트 기록을 찾을 수 없습니다.', 'Release history not found')}</h1><p>{t('등록되지 않은 프로젝트이거나 주소가 변경된 기록입니다.', 'The project is not listed or its address has changed.')}</p><button className="button primary" type="button" onClick={() => { window.location.hash = '/updates' }}><ArrowLeft size={18} /> {t('업데이트 목록으로', 'All updates')}</button></main>

  const history = project && getProjectChangelog(project.id, language)
  const items = !project && projects.map(item => {
    const { entries } = getProjectChangelog(item.id, language)
    return { project: item, entry: entries[0], count: entries.length }
  }).sort((a, b) => (b.entry?.date || '').localeCompare(a.entry?.date || '') || a.project.title.localeCompare(b.project.title, language))
  const choose = t('업데이트 프로젝트 선택', 'Choose a project')

  return <main className="updates-page" id="main-content">
    <header className="updates-hero section-pad">
      {project
        ? <a className="back-button" href="#/updates"><ArrowLeft size={18} />{t('전체 업데이트', 'All updates')}</a>
        : <button className="back-button" type="button" onClick={() => onHome('#top')}><ArrowLeft size={18} />{t('아카이브 홈', 'Archive home')}</button>}
      <h1>{project ? t(`${project.title} 업데이트`, `${project.title} updates`) : t('프로젝트별 업데이트 기록', 'Project release history')}</h1>
      <p>{project ? project.subtitle : t('최근 업데이트 순입니다. 프로젝트를 선택하면 이전 버전의 변경 사항도 볼 수 있습니다.', 'Listed by latest update. Select a project to browse earlier versions.')}</p>
      {project && <button className="button ghost" type="button" onClick={() => onOpenProject(project.id)}>{t('프로젝트 상세', 'Project details')} <ArrowUpRight size={17} /></button>}
      {!project && <RelatedNotes group="portal" />}
    </header>
    <div className="updates-layout section-pad">
      {project ? <div className="history-layout">
        <nav className="update-project-tabs" aria-label={choose}>
          {projects.map(item => <a href={`#/updates/${item.id}`} key={item.id} aria-current={projectId === item.id ? 'page' : undefined}>
            {item.title}
          </a>)}
        </nav>
        <select className="history-select" aria-label={choose} value={project.id}
          onChange={event => { window.location.hash = '/updates/' + event.target.value }}>
          {projects.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
        </select>
        <section className="selected-update-project project-branded" style={projectBrandStyle(project)} aria-labelledby="release-heading">
          <h2 id="release-heading">{t('변경 이력', 'Release history')} <span>{history.entries.length}</span></h2>
          <UpdateTimeline changelog={history} />
        </section>
      </div> : <>
        <section className="update-index" aria-label={choose}><UpdateFeed items={items} /></section>
        <RelatedNotes group="general" />
      </>}
    </div>
  </main>
}
