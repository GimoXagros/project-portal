import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CircleHelp, Clock3, History, House, Info, LayoutGrid, Menu, MessageSquare, Moon, Search, Sun, X } from 'lucide-react'
import { mountFinder, mountShelf } from '../utils/readingShelf'
import { assetUrl } from '../utils/projectMeta'

const navigation = [
  ['홈', '#top', 'Home', House],
  ['프로젝트', '#projects', 'Projects', LayoutGrid],
  ['업데이트', '#/updates', 'Updates', History],
  ['제보', '#reports', 'Reports', MessageSquare],
  ['소개', '#about', 'About', Info],
  ['FAQ', '#faq', 'FAQ', CircleHelp],
]
const themeKey = 'project-portal-theme'
function savedTheme() {
  try { const value = localStorage.getItem(themeKey); return ['light', 'dark'].includes(value) ? value : null } catch { return null }
}

export default function Header({ site, projects, activeId, reading, routeType, pageKey, onNavigateHome }) {
  const { language, changeLanguage, t } = useLanguage()
  const [theme, setTheme] = useState(() => savedTheme() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const explicitTheme = useRef(Boolean(savedTheme()))
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState('#top')
  const headerRef = useRef(null)
  const barRef = useRef(null)
  const menuButton = useRef(null)
  const spyLock = useRef(0)
  const shelfButton = useRef(null)
  const finderButton = useRef(null)

  useEffect(() => mountFinder(finderButton.current, language, {
    portal: new URL('./', document.baseURI).href, blog: site.blogUrl,
  }), [language, site.blogUrl])

  useEffect(() => {
    const items = projects.map(({ id, title, branding }) => ({ id, title, logo: assetUrl(branding?.logo) }))
    const shelf = mountShelf(shelfButton.current, language, items)
    if (activeId) shelf.visit({ id: activeId })
    return shelf.destroy
  }, [activeId, language, projects])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => { if (!explicitTheme.current) setTheme(media.matches ? 'dark' : 'light') }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    let frame = 0
    const toTop = document.querySelector('.back-to-top')
    const footer = toTop?.closest('footer')
    const update = () => {
      frame = 0
      const article = reading && document.querySelector('.detail-main')
      const bar = barRef.current
      const offset = Math.max(0, window.scrollY)
      const remaining = (article ? article.getBoundingClientRect().bottom : document.documentElement.scrollHeight - window.scrollY) - window.innerHeight
      const ratio = remaining <= 1 ? 1 : offset / (offset + remaining)
      const floating = offset > Math.min(480, window.innerHeight * .75) && footer?.getBoundingClientRect().top > window.innerHeight
      toTop?.classList.toggle('is-floating', Boolean(floating))
      if (floating) toTop.style.setProperty('--position', ratio * 100 + '%')
      bar.style.setProperty('--scroll-progress', !article && !offset ? 0 : ratio)
      if (article) {
        const percent = String(Math.floor(ratio * 100))
        const meter = document.querySelector('.detail-jump-links .reading-percent')
        if (meter && meter.textContent !== percent + '%') {
          bar.setAttribute('aria-valuenow', percent)
          meter.textContent = percent + '%'
          meter.style.setProperty('--read', percent + '%')
        }
      }
      if (headerRef.current) headerRef.current.dataset.scrolled = String(window.scrollY > 24)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    resize?.observe(document.body)
    schedule()
    return () => { cancelAnimationFrame(frame); resize?.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule) }
  }, [pageKey, reading])

  useEffect(() => {
    if (routeType !== 'home' || !window.IntersectionObserver) return undefined
    const sections = ['top', 'projects', 'updates', 'reports', 'about', 'faq'].map((id) => document.getElementById(id)).filter(Boolean)
    const update = () => {
      if (performance.now() < spyLock.current) return
      const current = sections.filter((node) => node.getBoundingClientRect().top <= window.innerHeight * .3).at(-1)
      setSection('#' + (current?.id || 'top'))
    }
    let observer
    try {
      observer = new IntersectionObserver(update, { rootMargin: '-70px 0px -70% 0px' })
      sections.forEach((node) => observer.observe(node))
    } catch {
      observer?.disconnect()
      return undefined
    }
    const settle = () => { spyLock.current = 0; update() }
    window.addEventListener('scrollend', settle)
    update()
    return () => { observer.disconnect(); window.removeEventListener('scrollend', settle) }
  }, [routeType, pageKey])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const keydown = (event) => {
      if (event.key !== 'Escape') return
      close()
      menuButton.current?.focus()
    }
    const outside = (event) => {
      if (!headerRef.current?.contains(event.target)) close()
    }
    const desktop = matchMedia('(min-width: 1025px)')
    document.addEventListener('keydown', keydown)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    window.addEventListener('hashchange', close)
    desktop.addEventListener('change', close)
    return () => {
      document.removeEventListener('keydown', keydown)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('hashchange', close)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  const current = (href) => {
    if (routeType === 'home') return (section === '#updates' ? '#/updates' : section) === href ? 'location' : undefined
    if (routeType === 'project' && href === '#projects') return 'location'
    if (routeType.startsWith('updates') && href === '#/updates') return 'page'
  }
  const closeLinks = () => {
    if (open) menuButton.current?.focus()
    setOpen(false)
  }
  const follow = (href) => {
    closeLinks()
    if (!href.startsWith('#/')) { spyLock.current = performance.now() + 500; setSection(href) }
    onNavigateHome(href)
  }
  const links = <>
    {navigation.map(([label, href, english, Icon]) => <button type="button" aria-current={current(href)} key={href} onClick={() => follow(href)}>
      <Icon className="nav-symbol" size={18} aria-hidden="true" />{t(label, english)}
    </button>)}
    <div className="nav-external">
      <a href={site.blogUrl + '?lang=' + language} onClick={closeLinks}>{t('블로그', 'Blog')} <ArrowUpRight size={15} aria-hidden="true" /></a>
      {site.githubUrl && <a href={site.githubUrl} target="_blank" rel="noreferrer" onClick={closeLinks}><GithubIcon size={16} aria-hidden="true" /> GitHub</a>}
    </div>
  </>
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    explicitTheme.current = true
    setTheme(next)
    try { localStorage.setItem(themeKey, next) } catch { /* Session-only choice when storage is unavailable. */ }
  }

  return <header className="topbar" ref={headerRef}>
    <button className="brand brand-button" type="button" onClick={() => follow('#top')} aria-label={site.name + t(' 홈', ' home')}>
      <img className="archive-icon" src={assetUrl('assets/branding/ICO_rev.1.png')} width="36" height="36" alt="" /><strong>{site.name}</strong>
    </button>
    <nav className="desktop-nav" aria-label={t('주요 메뉴', 'Main navigation')}>{links}</nav>
    <div className="header-actions">
      <button type="button" ref={finderButton} className="icon-button finder-trigger" aria-haspopup="dialog"
        aria-label={t('통합 검색', 'Search archive')}><Search size={19} aria-hidden="true" /></button>
      <button type="button" ref={shelfButton} className="icon-button shelf-trigger" aria-haspopup="dialog"
        title={t('최근 본 프로젝트와 북마크', 'Recent projects and bookmarks')} aria-label={t('최근 본 프로젝트와 북마크', 'Recent projects and bookmarks')}>
        <Clock3 size={19} aria-hidden="true" /><span>{t('최근 본 항목','Recent')}</span>
      </button>
      <select className="language-select" aria-label="언어 / Language" value={language} onChange={event => changeLanguage(event.target.value)}>
        <option value="ko" lang="ko">한국어</option>
        <option value="en" lang="en">English</option>
      </select>
      <button className="icon-button theme-button" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? t('라이트 테마로 변경', 'Switch to light theme') : t('다크 테마로 변경', 'Switch to dark theme')}>
        <span key={theme} aria-hidden="true">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</span>
      </button>
      <button ref={menuButton} className="icon-button menu-button" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t('메뉴 닫기', 'Close menu') : t('메뉴 열기', 'Open menu')}>
        {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
      </button>
    </div>
    <nav className="mobile-nav" data-open={open} inert={!open} aria-hidden={!open} id="mobile-menu" aria-label={t('모바일 메뉴', 'Mobile navigation')}>{links}</nav>
    <div className="scroll-progress" ref={barRef} aria-hidden={reading ? undefined : true}
      role={reading ? 'progressbar' : undefined} aria-label={reading ? t('읽기 진행률', 'Reading progress') : undefined}
      aria-valuenow={reading ? 0 : undefined} />
  </header>
}
