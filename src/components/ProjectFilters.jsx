import { useLanguage } from '../hooks/useLanguage'
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useRef } from 'react'
import { filterTypes, getTypeLabel } from '../utils/projectMeta'

export default function ProjectFilters({ types = filterTypes, query, setQuery, type, setType, platform, setPlatform, platforms, resultCount }) {
  const { t } = useLanguage()
  const search = useRef(null)
  const clearQuery = () => { setQuery(''); search.current?.focus({ preventScroll: true }) }
  const reset = () => { setType('all'); setPlatform('all'); clearQuery() }
  const active = query || type !== 'all' || platform !== 'all'
  return <div className="filters" role="search" aria-label={t('프로젝트 필터', 'Project filters')}>
    <div className="filter-bar">
      <div className="search-field">
        <Search size={20} aria-hidden="true" />
        <label className="sr-only" htmlFor="project-search">{t('프로젝트 검색', 'Search projects')}</label>
        <input ref={search} id="project-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder={t('이름, 기기, 태그로 검색', 'Search by name, device or tag')} />
        {query && <button type="button" aria-label={t('검색어 지우기', 'Clear search')} onClick={clearQuery}><X size={18} aria-hidden="true" /></button>}
      </div>
      <div className="platform-filter">
        <SlidersHorizontal size={17} aria-hidden="true" />
        <label className="sr-only" htmlFor="project-platform">{t('플랫폼', 'Platform')}</label>
        <select id="project-platform" value={platform} onChange={event => setPlatform(event.target.value)}>
          <option value="all">{t('모든 플랫폼', 'All platforms')}</option>
          {platforms.map(item => <option value={item} key={item}>{item}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </div>
    </div>
    <div className="filter-options">
      <div className="filter-tabs" role="group" aria-label={t('종류 필터', 'Project type')}>
        {types.map(value => <button type="button" aria-pressed={type === value} onClick={() => setType(value)} key={value}>{getTypeLabel(value, t)}</button>)}
      </div>
      <div className="filter-results">
        <span className="result-count" role="status" aria-atomic="true" aria-live="polite">{resultCount ? t(`${resultCount}개 표시`, `${resultCount} ${resultCount === 1 ? 'project' : 'projects'}`) : t('검색 결과 0개', 'No results')}</span>
        {active && <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> {t('필터 초기화', 'Reset filters')}</button>}
      </div>
    </div>
  </div>
}
