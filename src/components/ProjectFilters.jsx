import { useLanguage } from '../hooks/useLanguage'
import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { filterTypes, getTypeLabel } from '../utils/projectMeta'

export default function ProjectFilters({ query, setQuery, type, setType, platform, setPlatform, platforms, resultCount }) {
  const { t } = useLanguage()
  const search = useRef(null)
  const reset = () => { setQuery(''); setType('all'); setPlatform('all'); search.current?.focus({ preventScroll: true }) }
  const active = query || type !== 'all' || platform !== 'all'
  return <div className="filters" aria-label={t('프로젝트 필터', 'Project filters')}>
    <div className="search-field"><Search size={18} aria-hidden="true" /><label className="sr-only" htmlFor="project-search">{t('프로젝트 검색', 'Search projects')}</label><input ref={search} id="project-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('이름, 원제, 플랫폼, 태그 검색', 'Search names, original titles, platforms, or tags')} /></div>
    <details className="filter-panel">
    <summary>{t('필터', 'Filters')}{(type !== 'all' || platform !== 'all') && t(' · 적용 중', ' · active')}</summary>
    <div className="filter-tabs" aria-label={t('종류 필터', 'Project type')}>
      {filterTypes.map((value) => <button type="button" aria-pressed={type === value} className={type === value ? 'active' : ''} onClick={() => setType(value)} key={value}>{getTypeLabel(value, t)}</button>)}
    </div>
    <div className="filter-bottom">
      <label>{t('플랫폼', 'Platform')} <select value={platform} onChange={(event) => setPlatform(event.target.value)}><option value="all">{t('모든 플랫폼', 'All platforms')}</option>{platforms.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
    </div>
    </details>
    <div className="filter-results"><span className="result-count" role="status" aria-live="polite" aria-atomic="true">{resultCount ? t(`${resultCount}개 표시`, `${resultCount} ${resultCount === 1 ? 'project' : 'projects'}`) : t('검색 결과 0개', 'No results')}</span>{active && <button className="reset-button" type="button" onClick={reset}><X size={15} /> {t('필터 초기화', 'Reset filters')}</button>}</div>
  </div>
}
