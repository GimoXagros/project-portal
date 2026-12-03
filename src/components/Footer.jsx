import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { ArrowUp } from 'lucide-react'
import { assetUrl } from '../utils/projectMeta'

const currentYear = new Date().getFullYear()

export default function Footer({ site, onNavigate }) {
  const { t } = useLanguage()
  return <footer className="footer">
    <div className="footer-brand"><img className="archive-icon" src={assetUrl('assets/branding/ICO_rev.1.png')} width="36" height="36" alt="" /><div><strong>{site.name}</strong><p>{site.subtitle}</p></div></div>
    <div className="footer-meta"><a href="https://api.market.ogq.me/da/iv/65e7a87a969a1" target="_blank" rel="noreferrer">{t('소담이 이모티콘으로 응원하기 ↗', 'Support Sodam with stickers ↗')}</a><p>© {currentYear} {site.authorName}. Non-commercial personal archive.</p></div>
    <div className="footer-actions">{site.githubUrl && <a href={site.githubUrl} target="_blank" rel="noreferrer" aria-label={t('GitHub 방문', 'Visit GitHub')}><GithubIcon size={18} aria-hidden="true" /></a>}<button type="button" onClick={() => onNavigate('#top')} aria-label={t('페이지 맨 위로', 'Back to top')}><ArrowUp size={18} /></button></div>
  </footer>
}
