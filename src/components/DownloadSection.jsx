import { useLanguage } from '../hooks/useLanguage'
import GithubIcon from './icons/GithubIcon'
import { Check, Copy, Download, ExternalLink, FileArchive, PackageOpen } from 'lucide-react'
import { useState } from 'react'
import { hasReleaseDownload, isPrereleaseChannel } from '../utils/projectMeta'

function DownloadLink({ item, enabled, copied, onCopy }) {
  const { t } = useLanguage()
  const ready = enabled && Boolean(item.url)
  return <div className="download-entry">
    {ready ? <a className="download-row" href={item.url} target="_blank" rel="noreferrer"><span><FileArchive size={18} /><strong>{item.label}</strong>{item.filename && <small>{item.filename}</small>}</span><span>{item.size || t('크기 미표기', 'Size unavailable')} <Download size={17} /></span></a>
      : <div className="download-row disabled" aria-disabled="true"><span><FileArchive size={18} /><strong>{item.label}</strong>{item.filename && <small>{item.filename}</small>}</span><span>{item.size || t('배포 준비 중', 'Not yet available')} <PackageOpen size={17} /></span></div>}
    {item.sha256 && <details className="download-integrity"><summary>{t('SHA-256 확인 및 복사', 'View and copy SHA-256')}</summary><div className="download-hash"><code>{item.sha256}</code><button type="button" onClick={() => onCopy(item.sha256)} aria-label={`${item.filename || item.label} ${t('SHA-256 복사', 'SHA-256: copy')}`}>{copied === item.sha256 ? <Check size={16} /> : <Copy size={16} />}<span aria-live="polite">{copied === item.sha256 ? t('복사됨', 'Copied') : t('복사', 'Copy')}</span></button></div></details>}
  </div>
}

function ReleaseDownloadList({ release, copied, onCopy }) {
  const { t } = useLanguage()
  const downloads = release.downloads || []
  if (!downloads.length) return null
  return <div className="download-list">{downloads.map((item, index) => <div key={`${item.label}-${index}`}>
    <DownloadLink item={item} enabled={release.downloadEnabled !== false} copied={copied} onCopy={onCopy} />
    {(item.parts || []).length > 0 && <div className="part-list"><p>{t('분할 파일은 모든 파트를 받은 뒤 프로젝트 안내에 따라 결합해야 합니다.', 'For split downloads, get every part and follow the project instructions to combine them.')}</p>{item.parts.map((part, partIndex) => <DownloadLink item={part} enabled={release.downloadEnabled !== false} copied={copied} onCopy={onCopy} key={`${part.label}-${partIndex}`} />)}</div>}
  </div>)}</div>
}

export default function DownloadSection({ project }) {
  const { t } = useLanguage()
  const versions = project.downloadVersions?.length ? project.downloadVersions : [project, ...(project.prerelease ? [project.prerelease] : [])]
  const [selectedVersion, setSelectedVersion] = useState(project.version || '')
  const [copied, setCopied] = useState('')
  const release = versions.find((item) => item.version === selectedVersion) || versions[0]
  const enabled = hasReleaseDownload(release)
  const preview = isPrereleaseChannel(release)
  const copy = async (value) => {
    try { await navigator.clipboard.writeText(value); setCopied(value) }
    catch { setCopied('') }
  }
  if (project.type === 'korean-patch') return null
  if (project.sourceInstall) return <section className="detail-section download-section" id="download" aria-labelledby="download-title">
    <div className="detail-section-title"><h2 id="download-title">{t('저장소에서 설치', 'Install from the repository')}</h2></div>
    <div className="download-callout ready">
      <div><span className="download-state">SOURCE · {project.releaseDate}</span><h3>{project.version}</h3><p>{t('별도 실행 파일 없이 Git으로 저장소를 복제한 뒤 아래 설치 안내를 따라 실행하세요.', 'Clone the repository with Git, then follow the installation guide below.')}</p></div>
      <a className="button ghost" href={project.releaseUrl} target="_blank" rel="noreferrer"><PackageOpen size={17} /> {t('릴리스 노트', 'Release notes')}</a>
    </div>
    <div className="external-actions"><a href={`${project.repository}#readme`} target="_blank" rel="noreferrer"><GithubIcon size={17} aria-hidden="true" /> {t('원본 설치 문서', 'Installation documentation')} <ExternalLink size={14} /></a></div>
  </section>
  return <section className="detail-section download-section" id="download" aria-labelledby="download-title">
    <div className="detail-section-title"><h2 id="download-title">{t('다운로드', 'Downloads')}</h2></div>
    {versions.some((item) => item.version) && <div className="download-version-picker">
      <label htmlFor="download-version">{t('다운로드 버전', 'Download version')}</label>
      <select id="download-version" value={release.version} onChange={(event) => { setSelectedVersion(event.target.value); setCopied('') }}>
        {versions.map((item) => <option key={item.version} value={item.version}>{item.version} · {isPrereleaseChannel(item) ? t('프리릴리즈', 'Pre-release') : t('정식판', 'Stable')}{item.version === project.version ? t(' (기본)', ' (default)') : ''}</option>)}
      </select>
    </div>}
    <div className={`download-callout ${preview ? 'prerelease-callout' : ''} ${enabled ? 'ready' : ''}`}>
      <div><span className="download-state">{enabled ? (preview ? 'PRE-RELEASE' : 'STABLE') : 'NOT YET AVAILABLE'}{release.releaseDate ? ` · ${release.releaseDate}` : ''}</span>
        <h3>{enabled ? `${preview ? t('프리릴리즈', 'Pre-release') : t('정식 릴리스', 'Stable release')} ${release.version}` : t('배포 준비 중', 'Not yet available')}</h3>
        {release.summary && <p>{release.summary}</p>}
        {!enabled && <p>{t('GitHub Releases 또는 다운로드 파일이 아직 연결되지 않았습니다.', 'There is no release or download link yet.')}</p>}
      </div>
      {release.releaseUrl && <a className="button ghost" href={release.releaseUrl} target="_blank" rel="noreferrer"><PackageOpen size={17} /> {t('릴리스 노트', 'Release notes')}</a>}
      {!enabled && <button className="button primary" type="button" disabled><PackageOpen size={18} /> {t(t('배포 준비 중', 'Not yet available'), 'Not yet available')}</button>}
    </div>
    {release.notes?.length > 0 && <ul className="prerelease-notes">{release.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
    <ReleaseDownloadList release={release} copied={copied} onCopy={copy} />
    <div className="external-actions">
      {project.upstream?.url && <a href={project.upstream.url} target="_blank" rel="noreferrer"><GithubIcon size={17} aria-hidden="true" /> Upstream: {project.upstream.name} <ExternalLink size={14} /></a>}
      {project.issuesUrl && <a href={project.issuesUrl} target="_blank" rel="noreferrer">Issues <ExternalLink size={14} /></a>}
    </div>
  </section>
}
