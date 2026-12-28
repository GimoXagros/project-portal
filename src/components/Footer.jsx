import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { ArrowUp, ArrowUpRight, Heart } from 'lucide-react'
import { assetUrl } from '../utils/projectMeta'

const currentYear = new Date().getFullYear()

function backToTop() {
  document.querySelector('.topbar .brand')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0 })
}

export default function Footer({ site }) {
  const { language, t } = useLanguage()
  const journal = path => site.blogUrl + path + '?lang=' + language
  return <footer className="footer">
    <div className="footer-main">
      <div className="footer-brand">
        <strong><img src={assetUrl('assets/branding/ICO_rev.1.png')} width="44" height="44" alt="" />{site.name}</strong>
        <p>{site.subtitle}</p>
        <a href="https://api.market.ogq.me/da/iv/65e7a87a969a1" target="_blank" rel="noreferrer">
          <Heart size={17} aria-hidden="true" />{t('소담이 이모티콘으로 응원하기', 'Support Sodam with stickers')}<ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
      <nav aria-label={t('하단 메뉴', 'Footer navigation')}>
        <div>
          <h2><a href="#top">{t('웹 포털', 'Project portal')}</a></h2>
          <a href="#projects">{t('프로젝트 목록', 'Projects')}</a>
          <a href="#/updates">{t('업데이트 기록', 'Release history')}</a>
          <a href="#reports">{t('오류 제보', 'Report an issue')}</a>
          <a href="#faq">{t('자주 묻는 질문', 'FAQ')}</a>
        </div>
        <div>
          <h2><a href={journal('')}>{t('블로그', 'Blog')}<ArrowUpRight size={16} aria-hidden="true" /></a></h2>
          <a href={journal('category/개발 기록')}>{t('개발 기록', 'Development notes')}</a>
          <a href={journal('category/설치·사용 가이드')}>{t('설치·사용 가이드', 'Setup and usage')}</a>
          <a href={journal('category/콘텐츠 제작 기록')}>{t('콘텐츠 제작 기록', 'Creative journal')}</a>
          <a href={journal('category')}>{t('전체 글', 'All posts')}</a>
        </div>
      </nav>
    </div>
    <div className="footer-base">
      <small>© {currentYear} {site.authorName} · {t('비영리 개인 자료실', 'Non-commercial personal archive')}</small>
      {site.githubUrl && <a href={site.githubUrl} target="_blank" rel="noreferrer" aria-label={t('GitHub 방문', 'Visit GitHub')}><GithubIcon size={18} aria-hidden="true" />GitHub</a>}
      <span className="top-slot">
        <button className="back-to-top" type="button" onClick={backToTop} aria-label={t('맨 위로', 'Back to top')}>
          <span>{t('맨 위로', 'Back to top')}</span><ArrowUp size={21} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </span>
    </div>
  </footer>
}
