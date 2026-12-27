import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { useState } from 'react'
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { latestDate } from '../utils/dates'
import { assetUrl } from '../utils/projectMeta'

const highlights = [
  ['gba-narikiri3-kor', 'play/forest-battle.png'],
  ['gba-narikiri2-kor', 'gallery/world-map.png'],
  ['gba-dbs1.5-porting', 'v104-capture/train-fight.png'],
]

function GamePreview({ projects }) {
  const { t } = useLanguage()
  const [index, setIndex] = useState(0)
  const slides = highlights.filter(([id]) => projects.some(project => project.id === id))
  if (!slides.length) return null
  const current = index % slides.length
  const [id, image] = slides[current]
  const { title } = projects.find(project => project.id === id)
  const href = `#/project/${id}`

  return <div className="hero-side" role="group" aria-label={t('게임 화면 미리보기', 'Game previews')}>
    <div className="handheld">
      <span className="d-pad" aria-hidden="true" />
      <a className="game-screen" href={href} aria-label={t(`${title} 상세보기`, `View details for ${title}`)}>
        <img src={assetUrl(`assets/projects/${id}/${image}`)} width="240" height="160" alt={title} />
      </a>
      <span className="game-keys" aria-hidden="true" />
    </div>
    <div className="preview-controls">
      {slides.length > 1 && <button type="button" aria-label={t('이전 게임', 'Previous game')} onClick={() => setIndex((current + slides.length - 1) % slides.length)}><ChevronLeft /></button>}
      <div aria-live="polite" aria-atomic="true">
        <span className="preview-count">{current + 1} / {slides.length}</span>
        <a href={href}>{title} <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
      {slides.length > 1 && <button type="button" aria-label={t('다음 게임', 'Next game')} onClick={() => setIndex((current + 1) % slides.length)}><ChevronRight /></button>}
    </div>
  </div>
}

export default function Hero({ site, projects, onNavigate }) {
  const { t } = useLanguage()
  const categoryCount = new Set(projects.map((project) => project.type)).size
  const latest = latestDate(projects.map((project) => project.lastUpdated))

  return <section className="hero" id="top" aria-labelledby="hero-title">
    <div className="hero-copy-block">
      <p className="kicker">Retro games &amp; AI tools</p>
      <h1 id="hero-title"><span>{t('게임과 작업 도구', 'Games and tools')}</span><em>{t('배포 자료실', 'Release archive')}</em></h1>
      <p className="hero-copy">{t('에뮬레이터와 AI 작업 도구를 내려받고 GBA 게임에 한국어 패치를 적용할 수 있어요. 프로젝트별로 지원 기기와 버전별 변경 사항을 확인해 보세요.', 'Download emulators and AI tools or apply Korean patches to GBA games. Check supported devices and see what changed in each release.')}</p>
      <div className="hero-actions">
        <button className="button primary" type="button" onClick={() => onNavigate('#projects')}>{t('프로젝트 보기', 'Browse projects')} <ArrowDown size={18} aria-hidden="true" /></button>
        {site.githubUrl ? <a className="button ghost" href={site.githubUrl} target="_blank" rel="noreferrer"><GithubIcon size={18} aria-hidden="true" /> GitHub</a> : <span className="mode-label">{t('GitHub 주소 연결 전', 'GitHub link unavailable')}</span>}
      </div>
    </div>
    <GamePreview projects={projects} />
    <dl className="hero-stats" aria-label={t('사이트 현황', 'Archive statistics')}>
      <div><dt>{t('공개 프로젝트', 'Public projects')}</dt><dd>{projects.length || '—'}</dd></div>
      <div><dt>{t('최근 업데이트', 'Latest updates')}</dt><dd>{latest || '—'}</dd></div>
      <div><dt>{t('카테고리', 'Categories')}</dt><dd>{categoryCount || '—'}</dd></div>
    </dl>
  </section>
}
