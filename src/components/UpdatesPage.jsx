import DevNoteLink from './DevNoteLink'
import { useLanguage } from '../hooks/useLanguage'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import UpdateTimeline from './UpdateTimeline'
import { getLatestProjectUpdate, getProjectChangelog } from '../data/changelogs'
import { projectBrandStyle } from '../utils/projectMeta'

export default function UpdatesPage({ projects, projectId, onHome, onOpenProject }) {
  const { language, t } = useLanguage()
  const project = projectId ? projects.find((item) => item.id === projectId) : null
  if (projectId && !project) return <main className="not-found section-pad" id="main-content"><span>404</span><h1>{t('업데이트 기록을 찾을 수 없습니다.', 'Release history not found')}</h1><p>{t('등록되지 않은 프로젝트이거나 주소가 변경된 기록입니다.', 'The project is not listed or its address has changed.')}</p><button className="button primary" type="button" onClick={() => { window.location.hash = '/updates' }}><ArrowLeft size={18} /> {t('업데이트 목록으로', 'All updates')}</button></main>

  return <main className="updates-page" id="main-content">
    <header className="updates-hero section-pad">
      <button className="back-button" type="button" onClick={() => onHome('#top')}><ArrowLeft size={18} /> {t('아카이브 홈', 'Archive home')}</button>
      <h1>{project ? t(`${project.title} 업데이트`, `${project.title} updates`) : t('프로젝트별 업데이트 기록', 'Project release history')}</h1>
      <p>{project ? project.subtitle : t('프로젝트를 선택해 최초 공개부터 최신 릴리스까지 확인하세요.', 'Choose a project to browse its release history.')}</p>
      {project && <button className="button ghost" type="button" onClick={() => onOpenProject(project.id)}>{t('프로젝트 상세', 'Project details')} <ArrowUpRight size={17} /></button>}
      {!project && <a className="button ghost" href="https://gimoxagros.tistory.com/10" target="_blank" rel="noreferrer">{t('포털 개발노트 읽기', 'Read the portal development notes (Korean)')} <ArrowUpRight size={17} /></a>}
    </header>
    <div className="updates-layout section-pad">
      {project ? <>
        <nav className="update-project-tabs" aria-label={t('업데이트 프로젝트 선택', 'Choose a project')}>{projects.map((item) => <a href={`#/updates/${item.id}`} key={item.id} aria-current={projectId === item.id ? 'page' : undefined}>{item.title}</a>)}</nav>
        <section className="selected-update-project project-branded" style={projectBrandStyle(project)} aria-label={t(`${project.title} 전체 업데이트`, `All updates for ${project.title}`)}><UpdateTimeline changelog={getProjectChangelog(project.id, language)} /></section>
      </> : <section className="update-index" aria-label={t('업데이트 프로젝트 선택', 'Choose a project')}><div className="update-index-grid">{projects.map((item) => {
        const latest = getLatestProjectUpdate(item.id, language)
        return <article className="project-branded" style={projectBrandStyle(item)} key={item.id}><time dateTime={latest?.date}>{latest?.date || '—'}</time><h2><a href={`#/updates/${item.id}`}>{item.title} <ArrowUpRight size={17} /></a></h2><span>{latest?.version || t('업데이트 없음', 'No updates')}</span><p>{latest?.summary || t('아직 기록된 업데이트가 없습니다.', 'No updates yet')}</p><DevNoteLink entry={latest} /></article>
      })}</div></section>}
    </div>
  </main>
}
