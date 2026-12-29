import RelatedNotes from './RelatedNotes'
import { UpdateFeed } from './Timeline'
import { useLanguage } from '../hooks/useLanguage'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import UpdateTimeline from './UpdateTimeline'
import { getProjectChangelog } from '../data/changelogs'
import { projectBrandStyle } from '../utils/projectMeta'
import { releasePageSize as pageSize } from '../utils/dates'

const pageLink = (base, page) => page === 1 ? base : base + '?page=' + page

function Pagination({ base, page, pages }) {
  const { t } = useLanguage()
  if (pages < 2) return null
  const start = Math.max(1, Math.min(page - 1, pages - 2))
  const middle = Math.max(4, Math.min(page, pages - 3))
  function direction(n, label, rel) {
    return n < 1 || n > pages
      ? <span className={rel} aria-disabled="true">{label}</span>
      : <a className={rel} rel={rel} href={pageLink(base, n)} aria-label={label}>{label}</a>
  }
  return <nav className="page-nav" aria-label={t('업데이트 페이지', 'Update pages')}>
    {direction(page - 1, t('이전', 'Previous'), 'prev')}
    {Array.from({ length: pages }, (_, i) => {
      const n = i + 1
      const distance = Math.abs(n - middle)
      if (pages > 7 && n > 1 && n < pages && distance > 2) return null
      if (pages > 7 && n > 2 && n < pages - 1 && distance === 2) return <span key={n} className="gap" aria-hidden="true">…</span>
      return <a key={n} className={n >= start && n < start + 3 ? 'near' : 'far'} href={pageLink(base, n)}
        aria-label={t(n + '페이지', 'Page ' + n)} aria-current={n === page ? 'page' : undefined}>{n}</a>
    })}
    {direction(page + 1, t('다음', 'Next'), 'next')}
    <span className="page-position">{t(page + ' / ' + pages + ' 페이지', 'Page ' + page + ' of ' + pages)}</span>
  </nav>
}

export default function UpdatesPage({ projects, projectId, page = 1, onHome, onOpenProject }) {
  const { language, t } = useLanguage()
  const project = projectId ? projects.find((item) => item.id === projectId) : null
  if (projectId && !project) return <main className="not-found section-pad" id="main-content"><span>404</span><h1>{t('업데이트 기록을 찾을 수 없습니다.', 'Release history not found')}</h1><p>{t('등록되지 않은 프로젝트이거나 주소가 변경된 기록입니다.', 'The project is not listed or its address has changed.')}</p><button className="button primary" type="button" onClick={() => { window.location.hash = '/updates' }}><ArrowLeft size={18} /> {t('업데이트 목록으로', 'All updates')}</button></main>

  const history = project && getProjectChangelog(project.id, language)
  const items = projects.map(item => {
    const { entries } = getProjectChangelog(item.id, language)
    return { project: item, entry: entries[0], count: entries.length }
  }).sort((a, b) => (b.entry?.date || '').localeCompare(a.entry?.date || '') || a.project.title.localeCompare(b.project.title, language))
  const pages = Math.ceil((project ? history.entries : items).length / pageSize)
  const current = Math.max(1, Math.min(page, pages))
  const offset = (current - 1) * pageSize
  const indexPage = 1 + Math.floor(items.findIndex(item => item.project === project) / pageSize)
  const pager = <Pagination base={project ? '#/updates/' + project.id : '#/updates'} page={current} pages={pages} />
  const choose = t('업데이트 프로젝트 선택', 'Choose a project')

  return <main className="updates-page" id="main-content">
    <header className="updates-hero section-pad">
      {project
        ? <a className="back-button" href={pageLink('#/updates', indexPage)}><ArrowLeft size={18} />{t('전체 업데이트', 'All updates')}</a>
        : <button className="back-button" type="button" onClick={() => onHome('#top')}><ArrowLeft size={18} />{t('아카이브 홈', 'Archive home')}</button>}
      <h1>{project ? t(`${project.title} 업데이트`, `${project.title} updates`) : t('프로젝트별 업데이트 기록', 'Project release history')}</h1>
      <p>{project ? project.subtitle : t('최근 업데이트 순입니다. 프로젝트를 선택하면 이전 버전의 변경 사항도 볼 수 있습니다.', 'Listed by latest update. Select a project to browse earlier versions.')}</p>
      {project && <button className="button ghost" type="button" onClick={() => onOpenProject(project.id)}>{t('프로젝트 상세', 'Project details')} <ArrowUpRight size={17} /></button>}
      {!project && <RelatedNotes group="portal" />}
    </header>
    <div className="updates-layout section-pad" tabIndex={-1}>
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
          <UpdateTimeline changelog={history} offset={offset} limit={pageSize} />
          {pager}
        </section>
      </div> : <>
        <section className="update-index" aria-label={choose}><UpdateFeed items={items.slice(offset, offset + pageSize)} />{pager}</section>
        <RelatedNotes group="general" />
      </>}
    </div>
  </main>
}
