import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import useReveal from './hooks/useReveal'
import './App.css'
import { getLocalizedProjects, getLocalizedSite, getLocalizedFaq, getLatestUpdates } from './data/localized'
import { useLanguage } from './hooks/useLanguage'
import Header from './components/Header'
import Hero from './components/Hero'
import ProjectGrid from './components/ProjectGrid'
import Timeline from './components/Timeline'
import About from './components/About'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import ReportCenter from './components/ReportCenter'

const ProjectPage = lazy(() => import('./components/ProjectPage'))
const UpdatesPage = lazy(() => import('./components/UpdatesPage'))

function routeFromHash() {
  let hash = window.location.hash
  if (/^#\/(project|updates)\/narikiri2-save-compat$/.test(hash)) {
    hash = hash.replace('narikiri2-save-compat', 'gba-narikiri2-kor')
    window.history.replaceState(null, '', hash)
  }
  const decode = (value) => { try { return decodeURIComponent(value) } catch { return '__invalid__' } }
  const projectMatch = hash.match(/^#\/project\/([^/]+)$/)
  if (projectMatch) return { type: 'project', id: decode(projectMatch[1]) }
  const updateMatch = hash.match(/^#\/updates(?:\/([^/?]+))?(?:\?(.*))?$/)
  if (updateMatch) {
    const page = Number(new URLSearchParams(updateMatch[2]).get('page'))
    const id = updateMatch[1] && decode(updateMatch[1])
    return { type: id ? 'updates-project' : 'updates', id, page: Number.isSafeInteger(page) && page > 0 ? page : 1 }
  }
  return { type: 'home', anchor: hash || '#top' }
}

class PageBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    const { t } = this.props
    return <main id="main-content" className="section-pad">
      <p role="alert">{t('페이지를 불러오지 못했습니다.', 'Could not load this page.')}</p>
      <button className="button primary" onClick={() => window.location.reload()}>{t('새로고침', 'Reload')}</button>
    </main>
  }
}

// Move focus after the requested page has mounted, even on a cold chunk load.
function PageContent({ route, pageKey, previousPage, children }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const changed = previousPage.current !== pageKey
      const paging = route.page && previousPage.current?.startsWith(route.type + '/' + (route.id || '') + '/')
      previousPage.current = pageKey
      const main = document.getElementById('main-content')
      // A keyboard user may have already focused a control on the new page.
      if (changed && main?.contains(document.activeElement)) return
      const list = paging && changed && main?.querySelector('.updates-layout')
      if (list) {
        list.focus({ preventScroll: true })
        list.scrollIntoView({ behavior: 'instant' })
        return
      }
      const anchor = route.type === 'home' && ['#top', '#projects', '#about', '#faq', '#updates', '#reports'].includes(route.anchor) ? document.getElementById(route.anchor.slice(1)) : null
      if (anchor) anchor.scrollIntoView({ behavior: 'instant' })
      else window.scrollTo({ top: 0, behavior: 'instant' })
      if (changed) {
        main?.setAttribute('tabindex', '-1')
        main?.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [route, pageKey, previousPage])

  return children
}

function App() {
  const { language, t } = useLanguage()
  const projects = useMemo(() => getLocalizedProjects(language), [language])
  const site = getLocalizedSite(language)
  const faq = getLocalizedFaq(language)
  const [route, setRoute] = useState(routeFromHash)
  const pageKey = route.type === 'home' ? 'home' : `${route.type}/${route.id || ''}/${route.page || 1}`
  const pageRef = useRef(null)
  const previousPage = useRef(pageKey)
  useReveal(pageRef, pageKey)
  const activeProject = useMemo(() => route.type === 'project' ? projects.find((project) => project.id === route.id) : null, [route, projects])
  const latestUpdates = useMemo(() => getLatestUpdates(language), [language])

  useEffect(() => {
    const syncRoute = () => setRoute(routeFromHash())
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.querySelector('meta[name="description"]')?.setAttribute('content', site.description)
    if (route.type === 'project') document.title = `${activeProject?.title || t('프로젝트 없음', 'Project not found')} | ${site.name}`
    else if (route.type.startsWith('updates')) document.title = `${route.id ? (projects.find((item) => item.id === route.id)?.title || t('프로젝트 없음', 'Project not found')) + ' · ' : ''}${t('업데이트 기록', 'Release history')} | ${site.name}`
    else document.title = `${site.name} | ${t('개인 게임 프로젝트 아카이브', 'Game projects and tools')}`
  }, [language, t, site, activeProject, projects, route])

  const openProject = (id) => { window.location.hash = `/project/${encodeURIComponent(id)}` }
  const openUpdates = (id) => { window.location.hash = `/updates/${encodeURIComponent(id)}` }
  const navigateHome = (anchor = '#projects') => {
    if (window.location.hash === anchor) {
      setRoute(routeFromHash())
      window.setTimeout(() => document.getElementById(anchor.slice(1))?.scrollIntoView(), 0)
    } else window.location.hash = anchor
  }

  let content
  if (route.type === 'project') content = <ProjectPage projectId={route.id} latest={latestUpdates.find(entry => entry.projectId === route.id)} onBack={() => navigateHome('#projects')} onOpenUpdates={openUpdates} />
  else if (route.type === 'updates' || route.type === 'updates-project') content = <UpdatesPage projects={projects} page={route.page} projectId={route.type === 'updates-project' ? route.id : null} onHome={navigateHome} onOpenProject={openProject} />
  else content = <main id="main-content">
    <Hero site={site} projects={projects} onNavigate={navigateHome} />
    <aside className="site-notice">{site.notice.text}</aside>
    <ProjectGrid projects={projects} />
    <iframe className="cartridge-drawer" loading="lazy" title={t('카트리지 서랍', 'Cartridge drawer')}
      src={`./drawer.html?lang=${language}`} />
    <Timeline updates={latestUpdates} projects={projects} />
    <ReportCenter projects={projects} />
    <About site={site} />
    <FAQ items={faq} />
  </main>

  return <div className="site-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); const main = document.getElementById('main-content'); main?.setAttribute('tabindex', '-1'); main?.focus(); main?.scrollIntoView() }}>{t('본문으로 건너뛰기', 'Skip to content')}</a>
    <Header site={site} projects={projects} activeId={activeProject?.id} reading={Boolean(activeProject)} routeType={route.type} pageKey={pageKey} onNavigateHome={navigateHome} />
    <div className="page-frame" ref={pageRef} key={pageKey}>
      <PageBoundary t={t}>
        <Suspense fallback={<p className="section-pad" role="status">{t('불러오는 중…', 'Loading…')}</p>}>
          <PageContent route={route} pageKey={pageKey} previousPage={previousPage}>{content}</PageContent>
        </Suspense>
      </PageBoundary>
    </div>
    <Footer site={site} />
  </div>
}

export default App
