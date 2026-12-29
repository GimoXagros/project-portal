import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { ArrowLeft, ArrowUpRight, CalendarDays, House } from 'lucide-react'
import DownloadSection from './DownloadSection'
import { lazy, useEffect, useRef, useState } from 'react'
import HashInfo from './HashInfo'
import ProjectLogo from './ProjectLogo'
import { mountBookmark, mountReadingPreferences } from '../utils/readingShelf'
import reading from '../data/reading.json'
import ShareButton from './ShareButton'
import ScreenshotGallery from './ScreenshotGallery'
import UpdateTimeline from './UpdateTimeline'
import ReportCenter from './ReportCenter'
import { getLocalizedProjects } from '../data/localized'
import { compareProjects, projectBrandStyle, projectVideos, getStatusLabel, getTypeLabel } from '../utils/projectMeta'

const BrowserPatcher = lazy(() => import('./BrowserPatcher'))

function ListBlock({ title, items, emphasis = false, headingLevel = 3 }) {
  if (!items?.length) return null
  const Heading = `h${headingLevel}`
  return <div className={`info-block ${emphasis ? 'warning-note' : ''}`}><Heading>{title}</Heading><ul>{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div>
}

function Steps({ items }) {
  return <ol className="install-steps">{items.map((step, index) => <li key={`${step}-${index}`}>
    <span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p>
  </li>)}</ol>
}

function jumpTo(id) {
  const section = document.getElementById(id)
  const target = section?.querySelector('h2, summary') || section
  if (target?.matches('summary')) target.parentElement.open = true
  else target?.setAttribute('tabindex', '-1')
  target?.focus({ preventScroll: true })
  section?.scrollIntoView({ block: 'start' })
}

function centerSelection(nav) {
  const selected = nav.querySelector('[aria-current]')
  nav.scrollTop = selected.offsetTop - nav.clientHeight / 2 + selected.offsetHeight / 2
}

function ProjectContents({ sections }) {
  const { t } = useLanguage()
  const panel = useRef(null)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const toc = panel.current
    const wide = window.matchMedia('(min-width: 1025px)')
    const targets = sections.map(([id]) => document.getElementById(id))
    function track() {
      const line = document.querySelector('.topbar').offsetHeight + (wide.matches ? 32 : 88)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const index = targets.findLastIndex(el => el && (atEnd || el.getBoundingClientRect().top <= line))
      setCurrent(Math.max(0, index))
    }
    function layout() {
      toc.open = wide.matches
    }
    function dismiss(event) {
      if (!wide.matches && !toc.contains(event.target)) toc.open = false
    }
    layout()
    const observer = new ResizeObserver(track)
    observer.observe(toc.closest('.detail-layout'))
    wide.addEventListener('change', layout)
    window.addEventListener('scroll', track, { passive: true })
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      observer.disconnect()
      wide.removeEventListener('change', layout)
      window.removeEventListener('scroll', track)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [sections])

  useEffect(() => {
    const nav = panel.current.querySelector('nav')
    if (window.innerWidth > 1024 && !nav.contains(document.activeElement)) centerSelection(nav)
  }, [current])

  function reveal() {
    const toc = panel.current
    if (!toc.open) return
    const nav = toc.querySelector('nav')
    centerSelection(nav)
    if (window.innerWidth <= 1024 && nav.getBoundingClientRect().bottom > window.innerHeight) toc.scrollIntoView({ block: 'start' })
  }

  return <details className="detail-jump-links" ref={panel} onToggle={reveal} onKeyDown={event => {
    if (event.key === 'Escape') {
      panel.current.open = false
      panel.current.querySelector('summary').focus()
    }
  }}>
    <summary>
      <span className="reading-percent" aria-hidden="true" />{t('목차', 'Contents')}
      <span className="toc-current">{sections[current][1]}</span>
      <span className="toc-count">{current + 1} / {sections.length}</span>
    </summary>
    <nav aria-label={t('페이지 내 빠른 이동', 'On this page')}>
      {sections.map(([id, label], index) => <button type="button" key={id}
        aria-controls={id} aria-current={index === current ? 'location' : undefined}
        onClick={() => jumpTo(id)}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{label}
      </button>)}
    </nav>
  </details>
}

function ReadingPreferences() {
  const ref = useRef(null)
  const { language } = useLanguage()
  useEffect(() => { mountReadingPreferences(ref.current, language) }, [language])
  return <div ref={ref} />
}

function ProjectNavigation({ projectId }) {
  const { t, language } = useLanguage()
  const projects = [...getLocalizedProjects(language)].sort(compareProjects)
  const index = projects.findIndex(item => item.id === projectId)
  if (index < 0 || projects.length < 2) return null

  const link = (project, rel, label) => project && (
    <a rel={rel} href={'#/project/' + encodeURIComponent(project.id)}>
      <span>{label}</span>
      <strong>{project.title}</strong>
    </a>
  )
  return <nav className="adjacent-nav" aria-label={t('프로젝트 이동', 'Project navigation')}>
    {link(projects[index - 1], 'prev', t('이전 프로젝트', 'Previous project'))}
    {link(projects[index + 1], 'next', t('다음 프로젝트', 'Next project'))}
  </nav>
}

function ProjectReading({ ids }) {
  const { t, language } = useLanguage()
  const blog = 'https://gimoxagros.tistory.com'
  return <section id="project-reading" className="detail-section" aria-labelledby="reading-title">
    <div className="journal-heading">
      <h2 id="reading-title">{t('관련 개발 기록', 'Related development notes')}</h2>
      <a href={blog + '/category/개발 기록?lang=' + language} target="_blank" rel="noreferrer">
        {t('개발 기록 전체 보기', 'All development notes')} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
    <ul className="journal-picks">
      {ids.slice(0, 3).map(id => {
        const { title, date, art } = reading.posts[id]
        return <li key={id}>
          <a href={blog + '/' + id + '?lang=' + language} hrefLang={language} target="_blank" rel="noreferrer">
            <span className="journal-art" data-art={art} aria-hidden="true" />
            <time dateTime={date}>{date.replaceAll('-', '.')}</time>
            <strong>{title}</strong>
          </a>
        </li>
      })}
    </ul>
  </section>
}

export default function ProjectDetail({ project, changelog, onBack, onOpenUpdates }) {
  const { t, language } = useLanguage()
  const bookmark = useRef(null)
  useEffect(() => {
    if (project) return mountBookmark(bookmark.current, language, { id: project.id })
  }, [project, language])
  const picks = reading.topics[project?.id]?.[language]
  if (!project) return <main className="not-found section-pad" id="main-content"><span>404</span><h1>{t('프로젝트를 찾을 수 없습니다.', 'Project not found')}</h1><p>{t('주소가 바뀌었거나 데이터에서 제거된 항목입니다.', 'This project may have moved or is no longer listed.')}</p><button className="button primary" type="button" onClick={onBack}><ArrowLeft size={18} /> {t('아카이브로 돌아가기', 'Back to the archive')}</button></main>
  const patcher = project.webPatcher || project.prerelease?.webPatcher
  const videos = projectVideos(project)
  const translation = project.communityTranslation
  const hasHashes = project.originalHash || project.patchHash || project.patchedHash || project.hashes?.length
  const hasConditions = ['requirements', 'compatibility', 'scope', 'notes'].some((field) => project[field]?.length)
  const sections = [
    ['overview', t('개요', 'Overview')], ...(project.screenshots?.length || videos.length ? [['project-media', t('화면 자료', 'Media')]] : []), ...(patcher ? [['browser-patcher', t('웹 패처', 'Web patcher')]] : []), ...(patcher && !project.downloadEnabled ? [] : [['download', project.sourceInstall ? t('저장소 설치', 'Install from source') : t('다운로드', 'Downloads')]]),
    ...(project.installGuide?.length ? [['installation', t('설치', 'Installation')]] : []),
    ...(translation ? [['community-translation', t('번역 참여', 'Contribute a translation')]] : []),
    ...(hasConditions ? [['conditions', t('검증·제한', 'Compatibility')]] : []), ...(hasHashes ? [['integrity', t('무결성', 'File integrity')]] : []),
    ['reports', t('제보', 'Reports')], ['project-changelog', t('업데이트', 'Updates')], ...(project.credits?.length || project.license ? [['credits', t('Credits·라이선스', 'Credits and license')]] : []),
    ...(picks?.length ? [['project-reading', t('개발 기록', 'Dev notes')]] : []),
  ]
  const installation = <Steps items={project.installGuide} />
  return <main className="project-detail project-branded" id="main-content" style={projectBrandStyle(project)}>
    <div className="detail-hero">
      <nav className="breadcrumb" aria-label={t('현재 위치', 'Breadcrumb')}>
        <ol>
          <li><a href="#top" aria-label={t('홈', 'Home')}><House size={18} aria-hidden="true" /></a></li>
          <li><a href="#projects">{t('프로젝트 목록', 'All projects')}</a></li>
          <li aria-current="page"><span>{project.title}</span></li>
        </ol>
      </nav>
      <div className="detail-hero-grid">
        <ProjectLogo project={project} context="detail" />
        <div className="detail-heading-copy">
          <span className="type-label">{getTypeLabel(project.type, t)}</span>
          <h1>{project.title}</h1>
          {project.titleOriginal && <p className="detail-original">{project.titleOriginal}</p>}
          <p className="detail-subtitle">{project.subtitle}</p>
          <div className="detail-actions">
            {project.repository && <a className="button ghost" href={project.repository} target="_blank" rel="noreferrer"><GithubIcon size={17} aria-hidden="true" /> {t('GitHub 저장소', 'GitHub repository')}</a>}
            <button className="button ghost page-bookmark" ref={bookmark} type="button" />
            <ShareButton project={project} />
          </div>
        </div>
      </div>
      <dl className="detail-facts">
        <div><dt>{t('상태', 'Status')}</dt><dd>{getStatusLabel(project.status, t)}</dd></div>
        <div><dt>{t('버전', 'Version')}</dt><dd>{project.version || t('미정', 'Unspecified')}</dd></div>
        <div><dt>{t('플랫폼', 'Platform')}</dt><dd>{(project.platform || []).join(' · ') || t('미정', 'Unspecified')}</dd></div>
        <div><dt>{t('배포일', 'Release date')}</dt><dd>{project.releaseDate || t('미정', 'Unspecified')}</dd></div>
      </dl>
    </div>
    <div className="detail-layout section-pad">
      <div className="detail-rail">
        <ProjectContents key={project.id} sections={sections} />
        <aside className="detail-aside" aria-label={t('프로젝트 부가 정보', 'Additional project information')}>
          {(project.fileSize || project.lastUpdated) && <dl className="aside-facts">{project.fileSize && <div><dt>{t('파일 크기', 'File size')}</dt><dd>{project.fileSize}</dd></div>}{project.lastUpdated && <div><dt><CalendarDays size={15} /> {t('최종 업데이트', 'Last updated')}</dt><dd>{project.lastUpdated}</dd></div>}</dl>}
          {project.tags?.length > 0 && <div className="chip-row">{project.tags.map((tag) => <span className="chip" key={tag}>#{tag}</span>)}</div>}
        </aside>
      </div>
      <div className="detail-main">
        <section className="detail-section intro-section" id="overview"><div className="detail-section-title"><h2>{t('프로젝트 개요', 'Project overview')}</h2><ReadingPreferences /></div><p className="lead-description">{project.description}</p><ListBlock title={t('핵심 기능', 'Key features')} items={project.features} /></section>
        <ScreenshotGallery key={project.id} screenshots={project.screenshots} videos={videos} />
        {patcher && <BrowserPatcher project={project} />}
        {(!patcher || project.downloadEnabled) && <DownloadSection project={project} />}
        <p><a className="button ghost" href="https://api.market.ogq.me/da/iv/65e7a87a969a1" target="_blank" rel="noreferrer">{t('♡ 소담이 이모티콘으로 응원하기', '♡ Support Sodam with stickers')} <ArrowUpRight size={16} aria-hidden="true" /></a></p>
        {project.installGuide?.length > 0 && <section className="detail-section" id="installation">{patcher ? <details><summary>{t('웹 패처 사용·기기 배치 안내', 'Patching and transferring files to your device')}</summary>{installation}</details> : <><div className="detail-section-title"><h2>{t('설치·사용 안내', 'Installation and usage')}</h2></div>{installation}</>}</section>}
        {translation && <section className="detail-section community-translation" id="community-translation" aria-labelledby="translation-title">
          <div className="detail-section-title"><h2 id="translation-title">{t('커뮤니티 번역 참여', 'Community translations')}</h2></div>
          <Steps items={translation.steps} />
          <div className="external-actions">
            <a href={translation.sampleUrl} target="_blank" rel="noreferrer">{t('영어 샘플 열기', 'Open English sample')} (en.json) <ArrowUpRight size={14} aria-hidden="true" /></a>
            <a href={translation.guideUrl} target="_blank" rel="noreferrer">{t('번역 예시 보기', 'View translation example')} <ArrowUpRight size={14} aria-hidden="true" /></a>
            <a href={`${project.issuesUrl}/new`} target="_blank" rel="noreferrer">{t('GitHub 이슈로 제출하기', 'Submit via GitHub Issues')} <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </section>}
        {hasConditions && <section className="detail-section" id="conditions"><div className="detail-section-title"><h2>{t('지원 및 검증 범위', 'Compatibility and limitations')}</h2></div>
          <div className="condition-group"><h3>{t('사용 조건과 검증 범위', 'Requirements and testing')}</h3><ListBlock headingLevel={4} title={t('준비할 환경·파일', 'What you need')} items={project.requirements} /><ListBlock headingLevel={4} title={t('확인된 환경·사용 범위', 'Tested configurations')} items={project.compatibility} /></div>
          {project.scope?.length > 0 && <details className="technical-scope"><summary>{t('기술적 작업 범위', 'Technical scope')}</summary><ul>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul></details>}
          <ListBlock title={t('주의 및 제한', 'Notes and limitations')} items={project.notes} emphasis />
        </section>}
        <HashInfo project={project} />
        <ReportCenter project={project} />
        <section className="detail-section project-changelog-section" id="project-changelog" aria-labelledby="project-changelog-title"><div className="detail-section-title"><h2 id="project-changelog-title">{t('최신 업데이트', 'Latest update')}</h2></div><UpdateTimeline changelog={changelog} compact limit={1} /><button className="button ghost" type="button" onClick={() => onOpenUpdates(project.id)}>{t('전체 업데이트 기록 보기', 'View release history')} <ArrowUpRight size={17} /></button></section>
        {(project.credits?.length > 0 || project.license) && <section className="detail-section credit-card" id="credits"><div className="detail-section-title"><h2>{t('Credits·라이선스', 'Credits and license')}</h2></div>{project.credits?.length > 0 && <ul>{project.credits.map((credit, index) => <li key={index}>{typeof credit === 'string' ? credit : <><span>{credit.role}</span><a href={credit.url} target="_blank" rel="noreferrer">{credit.name}</a></>}</li>)}</ul>}{project.license && <p>{project.license}</p>}</section>}
        {picks?.length > 0 && <ProjectReading ids={picks} />}
        <ProjectNavigation projectId={project.id} />
      </div>
    </div>
  </main>
}
