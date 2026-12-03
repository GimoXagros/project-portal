import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useRef, useState } from 'react'
import { Copy, ExternalLink, MessageSquare, RefreshCw } from 'lucide-react'
import site from '../data/site.json'
import { buildReport, fetchReportIssues, githubRepository, reportKinds, reportKindsEn, reportStatus, reportStatuses, reportStatusesEn } from '../utils/reports'

function ProjectReports({ project }) {
  const { t, language } = useLanguage()
  const kinds = language === 'en' ? reportKindsEn : reportKinds
  const statuses = language === 'en' ? reportStatusesEn : reportStatuses
  const repository = githubRepository(project.reportRepository || project.repository).url
  const [fields, setFields] = useState({ kind: 'bug', title: '', version: project.version || '', environment: '', description: '', steps: '', expected: '' })
  const [isPrepared, setPrepared] = useState(false)
  const draft = isPrepared ? buildReport(project, fields, language) : null
  const [message, setMessage] = useState('')
  const [feed, setFeed] = useState({ kind: 'idle', issues: [] })
  const [filter, setFilter] = useState('all')
  const request = useRef(null)
  const prepared = useRef(null)

  useEffect(() => () => { const controller = request.current; request.current = null; controller?.abort() }, [])
  useEffect(() => { if (isPrepared) prepared.current?.focus() }, [isPrepared])

  const change = event => {
    setFields(current => ({ ...current, [event.target.name]: event.target.value }))
    setPrepared(false)
    setMessage('')
  }
  const prepare = event => {
    event.preventDefault()
    if (!fields.title.trim() || !fields.description.trim()) return setMessage(['제목과 내용을 입력해 주세요.', 'Enter a title and description.'])
    setPrepared(true)
    setMessage('')
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft.title + '\n\n' + draft.body)
      setMessage(['제보 내용을 복사했습니다. GitHub 작성 화면에 붙여 넣어 주세요.', 'Report copied. Paste it into the GitHub issue form.'])
    } catch {
      setMessage(['자동 복사가 되지 않았습니다. 아래 미리보기의 내용을 선택해 복사해 주세요.', 'Could not copy automatically. Select and copy the text from the preview below.'])
    }
  }
  const loadIssues = async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setFeed({ kind: 'loading', issues: [] })
    const timer = window.setTimeout(() => controller.abort(), 15000)
    try {
      const data = await fetchReportIssues(repository, { signal: controller.signal, projectId: project.reportRepository ? project.id : undefined })
      if (request.current !== controller) return
      setFeed({ ...data, kind: 'ready', loadedAt: new Date() })
    } catch (error) {
      if (request.current !== controller) return
      const message = controller.signal.aborted
        ? ['조회 시간이 초과됐습니다. 다시 시도하거나 GitHub 이슈 목록을 열어 주세요.', 'The request timed out. Try again or open issues on GitHub.']
        : error instanceof TypeError || error instanceof SyntaxError
          ? ['네트워크 연결이나 GitHub 응답을 확인할 수 없습니다. 다시 시도하거나 GitHub 이슈 목록을 열어 주세요.', 'Could not reach GitHub or read its response. Try again or open issues on GitHub.']
          : [error.message, error.en || error.message]
      setFeed({ kind: 'error', issues: [], message })
    } finally { window.clearTimeout(timer) }
  }
  const visible = feed.issues.filter(issue => filter === 'all' || reportStatus(issue) === filter)
  return <>
    <p className="report-intro">{t('오류·오역·개선 의견과 사용 후기를 남겨 주세요.', 'Report a bug or translation issue, suggest an improvement, or share your experience.')} <strong>{t('GitHub 로그인 후 최종 등록', 'Sign in to GitHub to submit your report')}</strong>{t('하며, 등록된 제보와 댓글은 공개됩니다. 스크린샷은 GitHub 작성 화면에서 첨부할 수 있습니다.', '. Reports and comments are public. You can attach screenshots on GitHub.')}</p>
    <p className="report-notice">{t('비밀글은 지원하지 않습니다. 개인정보·인증 정보·ROM·BIOS 파일은 첨부하지 마세요.', 'Reports are public. Do not include personal information, credentials, ROMs or BIOS files.')}</p>
    {project.reportRepository && <p className="report-feed-note">{t('이 프로젝트의 제보는 포털 저장소에 접수하며, 아래 현황에는 이 프로젝트의 제보만 표시합니다.', 'Reports for this project go to the portal repository. The list below shows only reports for this project.')}</p>}
    <details className="report-compose">
      <summary><MessageSquare size={18} aria-hidden="true" /> {t('제보하기', 'Write a report')}</summary>
      <form className="report-form" onSubmit={prepare}>
        <div className="report-field-grid">
          <label>{t('제보 종류', 'Report type')}<select name="kind" value={fields.kind} onChange={change}>{Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>{t('사용 버전', 'Version used')}<input name="version" value={fields.version} onChange={change} maxLength={100} placeholder={t('예: v1.1a', 'e.g. v1.1a')} /></label>
        </div>
        <label>{t('제목', 'Title')} <span>{t('(필수)', '(required)')}</span><input name="title" value={fields.title} onChange={change} required maxLength={100} placeholder={t('어떤 문제가 발생했나요?', 'What would you like to report?')} /></label>
        <label>{t('실행 환경', 'Environment')}<input name="environment" value={fields.environment} onChange={change} maxLength={200} placeholder={t('기기·에뮬레이터·브라우저·운영체제와 버전', 'Device, emulator, browser or operating system and version')} /></label>
        <label>{t('제보 내용', 'Description')} <span>{t('(필수)', '(required)')}</span><textarea name="description" value={fields.description} onChange={change} required maxLength={2000} rows={5} placeholder={t('발생한 문제 또는 남기고 싶은 의견을 적어 주세요.', 'Describe the issue or share your feedback.')} /></label>
        <label>{t('재현 순서·발생 위치', 'Steps to reproduce or location')}<textarea name="steps" value={fields.steps} onChange={change} maxLength={1500} rows={3} placeholder={t('메뉴·대사·발생 장소, 문제를 다시 확인할 수 있는 순서', 'Menu, dialogue, location or steps to reproduce the issue')} /></label>
        <label>{t('기대 결과·수정 의견', 'Expected result or suggestion')}<textarea name="expected" value={fields.expected} onChange={change} maxLength={1000} rows={3} placeholder={t('원하는 동작, 제안 번역과 변경 이유', 'Expected behavior, suggested translation or reason for the change')} /></label>
        <button className="button primary" type="submit">{t('제보 내용 확인', 'Review report')}</button>
      </form>
      {draft && <div className="report-prepared" ref={prepared} tabIndex={-1}>
        <h3>{t('GitHub에서 최종 등록해 주세요', 'Submit your report on GitHub')}</h3>
        <p>{t('아직 접수되지 않았습니다. 아래 버튼으로 작성 화면을 열고 내용을 확인한 뒤 등록하면 제보가 접수됩니다.', 'Your report is ready to review. Open the GitHub issue form below and submit it there.')}</p>
        {draft.tooLong && <p className="report-notice">{t('내용이 길어 링크로 전달할 수 없습니다. 내용을 복사한 뒤 GitHub의 제목과 본문에 붙여 넣어 주세요.', 'This report is too long to include in a link. Copy the title and body into the GitHub issue form.')}</p>}
        <div className="report-actions">
          <a className="button primary" href={draft.tooLong ? repository + '/issues/new' : draft.url} target="_blank" rel="noreferrer">{t('GitHub에서 제보 등록', 'Open GitHub issue form')} <ExternalLink size={16} aria-hidden="true" /></a>
          <button className="button ghost" type="button" onClick={copy}><Copy size={16} aria-hidden="true" /> {t('제보 내용 복사', 'Copy report')}</button>
        </div>
        <details><summary>{t('작성 내용 미리보기', 'Preview report')}</summary><pre>{draft.title + '\n\n' + draft.body}</pre></details>
      </div>}
      {message && <p role="status">{t(...message)}</p>}
    </details>
    <div className="report-status-panel">
      <div className="report-panel-title"><h3>{t('제보 처리 현황', 'Report status')}</h3><button type="button" className="button ghost" onClick={loadIssues} disabled={feed.kind === 'loading'}><RefreshCw size={16} aria-hidden="true" /> {feed.kind === 'loading' ? t('불러오는 중…', 'Loading…') : feed.kind === 'ready' ? t('새로고침', 'Refresh') : t('현황 불러오기', 'Load reports')}</button></div>
      {feed.kind === 'idle' && <p>{t('현황을 불러오면 이 저장소의 공개 이슈와 처리 상태를 확인할 수 있습니다.', 'Load reports to see public issues and their status.')}</p>}
      {feed.kind === 'loading' && <p role="status">{t('GitHub 이슈를 확인하고 있습니다.', 'Loading GitHub issues.')}</p>}
      {feed.kind === 'error' && <p className="report-notice" role="status">{t(...feed.message)}</p>}
      <dl className="report-counts">{Object.entries(statuses).map(([status, label]) => <div key={status} className={'report-' + status}><dt>{label}</dt><dd>{feed.kind === 'ready' ? feed.issues.filter(issue => reportStatus(issue) === status).length : '—'}</dd></div>)}</dl>
      {feed.kind === 'ready' && <>
        <p className="report-feed-note">{feed.partial
          ? t(`최근 업데이트된 GitHub 항목 최대 100개 중 해당 이슈 ${feed.issues.length}건 기준입니다. 이전 기록은 GitHub에서 확인하세요.`, `Showing ${feed.issues.length} matching issues from the last 100 updated GitHub items. See GitHub for older issues.`)
          : t(`공개 이슈 ${feed.issues.length}건 기준입니다.`, `Public issues: ${feed.issues.length}.`)} · {t('조회', 'Checked')} {feed.loadedAt.toLocaleTimeString(language === 'en' ? 'en' : 'ko-KR')}</p>
        <details className="report-list"><summary>{t(`제보 목록 펼치기 · ${feed.issues.length}건`, `View reports (${feed.issues.length})`)}</summary>
          <label>{t('처리 상태', 'Status')}<select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">{t('전체', 'All')}</option>{Object.entries(statuses).map(([status, label]) => <option key={status} value={status}>{label}</option>)}</select></label>
          {visible.length ? <ul>{visible.map(issue => <li key={issue.number}><span className={'report-state report-' + reportStatus(issue)}>{statuses[reportStatus(issue)]}</span><a href={repository + '/issues/' + issue.number} target="_blank" rel="noreferrer">#{issue.number} {issue.title} <ExternalLink size={14} aria-hidden="true" /></a></li>)}</ul> : <p>{t('표시할 제보가 없습니다.', 'No reports to show.')}</p>}
        </details>
      </>}
      <details className="report-feed-note"><summary>{t('처리 상태 안내', 'How statuses work')}</summary><p>{t('열린 이슈는 접수로 표시되며, 확인 라벨을 붙이면 확인으로 바뀝니다. GitHub에서 이슈를 완료로 닫으면 해결, 계획 없음이나 중복으로 닫으면 종료로 표시됩니다. Projects 보드의 Done은 포털 상태에 영향을 주지 않습니다. 사용 후기도 같은 이슈 목록에 포함됩니다.', 'Open issues are marked Received. A confirmation label such as “confirmed” marks an issue Confirmed. Closing it as completed marks it Resolved. Closing it as not planned or duplicate marks it Closed. Moving a card to Done in GitHub Projects does not change its status here. Reviews appear in the same list.')}</p></details>
      <a className="report-all-link" href={repository + '/issues'} target="_blank" rel="noreferrer">{t('GitHub에서 전체 제보·댓글 보기', 'View all issues and comments on GitHub')} <ExternalLink size={15} aria-hidden="true" /></a>
    </div>
  </>
}

export default function ReportCenter({ project, projects = [] }) {
  const { t } = useLanguage()
  const portal = { id: 'portal', title: t('웹페이지·자료실', 'Website and archive'), repository: site.repository }
  const [selectedId, setSelectedId] = useState('portal')
  const selected = project || projects.find(item => item.id === selectedId) || portal
  return <section className={project ? 'detail-section report-center' : 'report-center section-pad'} id="reports" aria-labelledby="report-title">
    <div className="detail-section-title"><h2 id="report-title">{t('제보·사용 후기', 'Reports and reviews')}</h2></div>
    {!project && <label className="report-project-select">{t('제보할 프로젝트', 'Choose a project')}<select value={selected.id} onChange={event => setSelectedId(event.target.value)}><option value="portal">{portal.title}</option>{projects.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
    <ProjectReports key={selected.id} project={selected} />
  </section>
}
