import GithubIcon from './icons/GithubIcon'
import { ArrowDownRight } from 'lucide-react'
import { latestDate } from '../utils/dates'
import { assetUrl } from '../utils/projectMeta'

export default function Hero({ site, projects, onNavigate }) {
  const published = projects
  const categoryCount = new Set(published.map((project) => project.type)).size
  const latest = latestDate(published.map((project) => project.lastUpdated))

  return <section className="hero" id="top" aria-labelledby="hero-title">
    <div className="hero-copy-block">
      <p className="kicker">RETRO GAMES · AI TOOLS · RELEASE ARCHIVE</p>
      <h1 id="hero-title"><span>게임과 작업 도구</span><em>배포 자료실</em></h1>
      <p className="hero-copy">{site.description}</p>
      <div className="hero-actions">
        <button className="button primary" type="button" onClick={() => onNavigate('#projects')}>프로젝트 보기 <ArrowDownRight size={18} /></button>
        {site.githubUrl ? <a className="button ghost" href={site.githubUrl} target="_blank" rel="noreferrer"><GithubIcon size={18} aria-hidden="true" /> GitHub</a> : <span className="mode-label">GitHub 주소 연결 전</span>}
      </div>
    </div>
    <div className="hero-side" aria-hidden="true">
      <div className="archive-mark"><img className="archive-logo" src={assetUrl('assets/branding/logo.png')} width="1280" height="1280" alt="" /><small>GAMES / AI TOOLS · RELEASE INDEX</small></div>
      <div className="dial"><span>01</span><span>06</span><span>12</span><span>18</span></div>
    </div>
    <div className="hero-scrap-decor" aria-hidden="true"><span /><span /><span /></div>
    <dl className="hero-stats" aria-label="사이트 현황">
      <div><dt>공개 프로젝트</dt><dd>{published.length || '—'}</dd></div>
      <div><dt>최근 업데이트</dt><dd>{latest || '—'}</dd></div>
      <div><dt>카테고리</dt><dd>{categoryCount || '—'}</dd></div>
    </dl>
  </section>
}
