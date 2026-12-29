// Also shipped as a standalone module for the Tistory skin. Never persist URLs or markup.
const limit = 6
export function remember(rows, entry) {
  return [entry, ...rows.filter(row => row.id !== entry.id)].slice(0, limit)
}

const node = (tag, text, cls) => {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (cls) el.className = cls
  return el
}

const button = (label, action, cls) => {
  const el = node('button', label, cls)
  el.type = 'button'
  el.onclick = action
  return el
}

const shelfKey = projects => projects ? 'gx-project-shelf-v1' : 'gx-post-shelf-v1'
const toggleEntry = (saved, entry) => saved.some(row => row.id === entry.id)
  ? saved.filter(row => row.id !== entry.id) : [entry, ...saved]

// An explicit save is independent of the visitor's choice to record history.
export function mountBookmark(pin, language, entry) {
  const key = shelfKey(!entry.language)
  const t = (ko, en) => language === 'en' ? en : ko
  const label = t('북마크', 'Bookmark')
  function refresh(toggle = false) {
    try {
      let data
      try { data = JSON.parse(localStorage.getItem(key)) }
      catch (error) { if (!(error instanceof SyntaxError)) throw error }
      if (!data || typeof data !== 'object' || Array.isArray(data)) data = {}
      const saved = Array.isArray(data.saved) ? data.saved.filter(row => row?.id) : []
      if (toggle) {
        data.saved = toggleEntry(saved, entry)
        localStorage.setItem(key, JSON.stringify(data))
      }
      const active = (toggle ? data.saved : saved).some(row => row.id === entry.id)
      pin.disabled = false
      pin.setAttribute('aria-label', label)
      pin.setAttribute('aria-pressed', String(active))
      pin.textContent = active ? t('저장됨', 'Saved') : label
      pin.title = active ? t('북마크 해제', 'Remove bookmark') : t('북마크 추가', 'Add bookmark')
    } catch {
      pin.disabled = true
      pin.removeAttribute('aria-pressed')
      pin.textContent = t('저장 불가', 'Cannot save')
      pin.title = t('브라우저 저장소를 확인해 주세요.', 'Check your browser storage settings.')
      pin.setAttribute('aria-label', pin.title)
    }
  }
  const sync = event => { if (!event.key || event.key === key) refresh() }
  pin.onclick = () => refresh(true)
  window.addEventListener(key, sync)
  window.addEventListener('storage', sync)
  refresh()
  return () => {
    window.removeEventListener(key, sync)
    window.removeEventListener('storage', sync)
    pin.onclick = null
  }
}

export function mountShelf(trigger, language, catalog) {
  const projects = Boolean(catalog)
  const key = shelfKey(projects)
  const t = (ko, en) => language === 'en' ? en : ko
  const project = id => catalog?.find(item => item.id === id)
  const valid = row => projects ? project(row?.id) : typeof row?.id === 'string' && /^[1-9]\d*$/.test(row.id) &&
    ['ko', 'en'].includes(row.language) && typeof row.title === 'string' && row.title.trim()
  let recent, saved, paused, unavailable, bookmarks, current, removed
  function read() {
    let data
    try { data = JSON.parse(localStorage.getItem(key)) }
    catch (error) { unavailable = !(error instanceof SyntaxError) }
    recent = Array.isArray(data?.recent) ? data.recent.filter(valid).slice(0, limit) : []
    saved = Array.isArray(data?.saved) ? data.saved.filter(valid) : []
    paused = data?.paused === true
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ recent, saved, paused }))
      unavailable = false
    } catch {
      unavailable = true
      read()
    }
  }
  function visit(entry) {
    if (!valid(entry)) return
    current = entry.id
    read()
    if (paused || unavailable) return
    recent = remember(recent, entry)
    persist()
    if (dialog.open) render()
  }

  const dialog = node('dialog', '', 'gx-shelf')
  const heading = node('h2', projects ? t('프로젝트 보관함','Project library') : t('글 보관함','Reading list'))
  heading.id = 'gx-shelf-title'
  dialog.setAttribute('aria-labelledby', heading.id)
  const head = node('div', '', 'shelf-head')
  const close = button('×', () => dialog.close(), 'shelf-close')
  close.setAttribute('aria-label', t('닫기', 'Close'))
  head.append(heading, close)
  const tabs = node('div', '', 'shelf-tabs')
  const historyTab = button('', () => { bookmarks = false; render() })
  const savedTab = button('', () => { bookmarks = true; render() })
  tabs.append(historyTab, savedTab)
  const list = node('ul')
  const status = node('p', '', 'shelf-status')
  status.setAttribute('role', 'status')
  const foot = node('div', '', 'shelf-foot')
  const record = node('input')
  record.type = 'checkbox'
  record.onchange = () => {
    read()
    paused = !record.checked
    persist()
    render()
  }
  const consent = node('label')
  consent.append(record, t('최근 본 항목 기록', 'Remember visits'))
  const clear = button('', () => {
    read()
    if (removed) {
      recent = removed
      removed = null
    } else {
      removed = recent
      recent = []
    }
    persist()
    render()
  })
  foot.append(consent, clear)
  dialog.append(head, tabs, list, status, foot)
  document.body.append(dialog)
  dialog.onclick = event => {
    if (event.target.closest('a')) dialog.close()
    else if (event.target === dialog) {
      const box = dialog.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
    }
  }

  function render(message) {
    historyTab.textContent = t('최근 본 항목', 'Recent') + ' · ' + recent.length
    savedTab.textContent = t('북마크', 'Bookmarks') + ' · ' + saved.length
    historyTab.setAttribute('aria-pressed', String(!bookmarks))
    savedTab.setAttribute('aria-pressed', String(bookmarks))
    record.checked = !paused
    clear.hidden = unavailable || bookmarks || (!recent.length && !removed)
    clear.textContent = removed ? t('삭제 취소', 'Undo clear') : t('기록 지우기', 'Clear history')
    if (unavailable) {
      record.checked = false
      record.disabled = true
    }
    status.textContent = unavailable ? t('브라우저에 저장할 수 없어요.', 'Browser storage unavailable.')
      : message || t('이 브라우저에만 저장됩니다.', 'Saved in this browser only.')
    list.replaceChildren()
    const entries = bookmarks ? saved : recent
    if (!entries.length) {
      const empty = node('li', bookmarks ? t('목록에서 책갈피를 누르면 여기에 모입니다.', 'Select a bookmark icon to save an item here.')
        : projects ? t('열어 본 프로젝트가 여기에 표시됩니다.', 'Projects you open will appear here.')
          : t('읽은 글이 여기에 표시됩니다.', 'Posts you read will appear here.'), 'shelf-empty')
      const browse = node('a', projects ? t('전체 프로젝트 보기', 'Browse projects') : t('전체 글 보기', 'Browse posts'))
      browse.href = projects ? '#projects' : '/category?lang=' + language
      empty.append(browse)
      list.append(empty)
    }
    entries.forEach((entry, index) => {
      const row = node('li')
      const { id } = entry
      const item = projects ? project(id) : entry
      const a = node('a')
      a.href = projects ? '#/project/' + encodeURIComponent(id) : '/' + id + '?lang=' + entry.language
      const mark = node('span', projects ? '' : entry.language.toUpperCase(), 'shelf-mark')
      if (item.logo && projects) {
        const img = node('img')
        img.alt = ''
        img.src = item.logo
        mark.append(img)
      }
      const title = node('strong', item.title)
      title.lang = projects ? language : entry.language
      a.append(mark, title)
      if (current === id) {
        a.setAttribute('aria-current', 'page')
        title.prepend(node('small', t('현재 페이지', 'Current page')))
      }
      const pinned = saved.some(x => x.id === id)
      const pin = button('', () => {
        read()
        const adding = !saved.some(x => x.id === id)
        saved = toggleEntry(saved, entry)
        persist()
        window.dispatchEvent(new Event(key))
        render(adding ? t('북마크에 추가했어요.', 'Bookmark added.') : t('북마크에서 지웠어요.', 'Bookmark removed.'))
        const buttons = list.querySelectorAll('button')
        const target = buttons[Math.min(index, buttons.length - 1)] || savedTab
        target.focus({ preventScroll:true })
      }, 'shelf-pin')
      pin.disabled = Boolean(unavailable)
      pin.setAttribute('aria-pressed', String(pinned))
      pin.title = pinned ? t('북마크 해제', 'Remove bookmark') : t('북마크 추가', 'Add bookmark')
      pin.setAttribute('aria-label', t('북마크', 'Bookmark') + ' · ' + item.title)
      row.append(a, pin)
      list.append(row)
    })
  }
  function open() {
    read()
    removed = null
    bookmarks = false
    render()
    dialog.showModal()
    list.scrollTop = 0
  }
  trigger.addEventListener('click', open)
  return { visit, destroy() { trigger.removeEventListener('click', open); dialog.remove() } }
}

// Shared by the project overview and the journal's article toolbar.
export function mountReadingPreferences(group, language) {
  const t = (ko, en) => language === 'en' ? en : ko
  const fields = [
    ['size', t('본문 글자 크기', 'Text size'), ['default', 'large', 'larger'], t(['기본', '크게', '더 크게'], ['Default', 'Large', 'Extra large'])],
    ['spacing', t('줄 간격', 'Line spacing'), ['compact', 'default', 'loose'], t(['좁게', '기본', '넓게'], ['Tight', 'Default', 'Loose'])],
    ['width', t('본문 너비', 'Text width'), ['narrow', 'medium', 'default'], t(['좁게', '중간', '기본'], ['Narrow', 'Medium', 'Default'])],
  ]
  const panel = node('div', '', 'reading-panel')
  panel.id = 'gx-reading-panel'
  const trigger = button(t('읽기 설정', 'Reading settings'), () => toggle(panel.hidden), 'reading-trigger')
  const icon = node('span', 'Aa')
  icon.setAttribute('aria-hidden', 'true')
  trigger.prepend(icon)
  trigger.setAttribute('aria-controls', panel.id)
  function toggle(open) {
    panel.hidden = !open
    trigger.setAttribute('aria-expanded', String(open))
    if (!open && group.contains(document.activeElement)) trigger.focus()
  }
  toggle(false)

  const status = node('span')
  status.setAttribute('role', 'status')
  const temporary = t('이 페이지에서만 적용됩니다.', 'Applies to this page only.')
  function save(input) {
    try {
      if (input.value === 'default') localStorage.removeItem(input.name)
      else localStorage.setItem(input.name, input.value)
    } catch { status.textContent = temporary }
  }
  for (const [field, title, values, labels] of fields) {
    const key = 'gx-reading-' + field
    let selected = 'default'
    try {
      const value = localStorage.getItem(key)
      if (values.includes(value)) selected = value
    } catch { status.textContent = temporary }
    const row = node('div', '', 'reading-options reading-' + field)
    row.setAttribute('role', 'radiogroup')
    row.setAttribute('aria-label', title)
    row.append(node('strong', title))
    values.forEach((value, i) => {
      const label = node('label')
      const radio = node('input')
      radio.type = 'radio'
      radio.name = key
      radio.value = value
      radio.checked = selected === value
      radio.onchange = () => {
        status.textContent = ''
        save(radio)
      }
      label.append(radio, node('span', labels[i]))
      row.append(label)
    })
    panel.append(row)
  }
  const reset = button(t('기본값 복원', 'Reset settings'), () => {
    status.textContent = t('기본값으로 복원했습니다.', 'Defaults restored.')
    for (const input of panel.querySelectorAll('input[value=default]')) {
      input.checked = true
      save(input)
    }
  })
  const actions = node('div', '', 'reading-actions')
  actions.append(reset, status, button(t('완료', 'Done'), () => toggle(false)))
  panel.append(actions)
  group.className = 'reading-preferences'
  group.replaceChildren(trigger, panel)
  group.onkeydown = event => {
    if (event.key === 'Escape' && !panel.hidden) toggle(false)
  }
}

// Older journal skins still import this name from the shared module.
export { mountReadingPreferences as mountReadingSize }

// Native links keep normal tab navigation and open-in-new-tab behavior.
export function mountFinder(trigger, language, { portal, blog, journal = false }) {
  const t = (ko, en) => language === 'en' ? en : ko
  const title = t('통합 검색', 'Search archive')
  trigger.setAttribute('aria-label', title)
  trigger.setAttribute('aria-keyshortcuts', 'Control+k Meta+k')
  trigger.title = title + ' (Ctrl / ⌘ K)'
  const dialog = node('dialog', '', 'gx-shelf quick-finder')
  dialog.setAttribute('aria-label', title)
  const head = node('div', '', 'shelf-head')
  const close = button('×', () => dialog.close(), 'shelf-close')
  close.setAttribute('aria-label', t('닫기', 'Close'))
  const input = node('input')
  input.type = 'search'
  input.placeholder = t('프로젝트, 버전, 블로그 글 검색', 'Search projects, versions and posts')
  input.setAttribute('aria-label', input.placeholder)
  input.autocomplete = 'off'
  input.autofocus = true
  head.append(input, close)
  const groups = [t('전체', 'All'), t('프로젝트', 'Projects'), t('업데이트', 'Updates'), t('블로그', 'Blog')]
  const tabs = node('div', '', 'shelf-tabs')
  let filter = 0
  groups.forEach((name, index) => tabs.append(button(name, () => {
    filter = index
    render()
  })))
  const scope = node('div', '', 'finder-scope')
  const lang = node('select')
  lang.setAttribute('aria-label', t('게시글 언어', 'Post language'))
  const picks = node('input')
  picks.type = 'checkbox'
  const only = node('label')
  only.append(picks, t('추천 글만', 'Picks only'))
  scope.append(lang, only)
  lang.onchange = picks.onchange = render
  const summary = node('div', '', 'finder-summary')
  const status = node('span')
  status.setAttribute('role', 'status')
  const hint = node('kbd', /Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K')
  summary.append(status, hint)
  const list = node('ul')
  const fullSearch = node('a', '', 'finder-more')
  dialog.append(head, tabs, scope, summary, list, fullSearch)

  let entries, loading, failed, loadedAt
  const normalize = str => str.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  function index({ projects, updates, notes }) {
    const project = id => projects.find(p => p.id === id)
    const aliases = p => [p.id, p.ko, p.en]
    const route = path => (journal ? portal + '?lang=' + language : '') + '#/' + path
    const results = []
    function add(type, label, meta, href, terms, post) {
      results.push({ type, label, meta, href, lang: post?.lang, pick: post?.pick, match: normalize([label, meta, ...terms].join('|')) })
    }
    for (const p of projects) {
      add(1, p[language], p.version, route('project/' + encodeURIComponent(p.id)), [...aliases(p), p.keywords])
    }
    const categories = {
      '개발 기록': 'Development notes', '프로젝트 안내': 'Project guides', '설치·사용 가이드': 'Setup and usage',
      '콘텐츠 제작 기록': 'Creative journal', 'AI 콘텐츠 제작 가이드': 'AI creative guides',
    }
    const selectedLang = lang.value
    lang.replaceChildren()
    for (const [value, name] of [['', t('모든 언어', 'All languages')], ['ko', '한국어'], ['en', 'English']]) {
      const count = notes.filter(n => !value || n.lang === value).length
      lang.append(new Option(name + ' · ' + count, value))
    }
    lang.value = selectedLang
    // Search both languages, keeping the current language first within the blog.
    for (const post of notes.sort((a, b) => Number(b.lang === language) - Number(a.lang === language))) {
      if (!['ko', 'en'].includes(post.lang) || !/^(?:[1-9]\d*|entry\/[^/?#]+)$/.test(post.id)) continue
      const category = t(post.category, categories[post.category] || post.category)
      const meta = [post.lang.toUpperCase(), category, post.date].filter(Boolean).join(' · ')
      add(3, post.title, meta, blog + post.id + '?lang=' + post.lang,
        [post.pick, post.category, categories[post.category], ...(post.tags || []), ...post.projects.flatMap(id => aliases(project(id)))], post)
    }
    for (const entry of updates) {
      const p = project(entry.project)
      const page = entry.page > 1 ? '?page=' + entry.page : ''
      add(2, entry[language], p[language] + ' · ' + entry.version,
        route('updates/' + encodeURIComponent(p.id) + page), [...aliases(p), entry.ko, entry.en])
    }
    return results
  }
  function render() {
    const query = input.value.trim()
    scope.hidden = filter !== 3 || !entries
    const terms = query.split(/\s+/).map(normalize)
    Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === filter)))
    fullSearch.href = blog + (query ? 'search/' + encodeURIComponent(query) : 'category') + '?lang=' + (filter === 3 && lang.value ? lang.value : language)
    fullSearch.textContent = query ? t('티스토리에서 본문 검색 ↗', 'Search post text on Tistory ↗') : t('블로그 전체 글 보기 ↗', 'Browse all posts ↗')
    list.replaceChildren()
    if (failed) {
      status.textContent = t('검색 목록을 불러오지 못했어요.', 'Could not load search results.')
      const row = node('li', '', 'shelf-empty')
      row.append(button(t('다시 시도', 'Retry'), () => { input.focus(); load() }))
      list.append(row)
      return
    }
    if (!entries) {
      status.textContent = t('검색 목록을 불러오는 중…', 'Loading search index…')
      return
    }
    const matches = entries.filter(row => {
      if (filter && row.type !== filter) return false
      if (filter === 3 && ((lang.value && lang.value !== row.lang) || (picks.checked && !row.pick))) return false
      return terms.every(term => row.match.includes(term))
    })
    status.textContent = t('검색 결과 ' + matches.length + '건', matches.length + (matches.length === 1 ? ' result' : ' results'))
    if (!matches.length) {
      const empty = node('li', t('다른 검색어나 분류로 찾아보세요.', 'Try another term or category.'), 'shelf-empty')
      empty.append(button(t('검색 초기화', 'Reset search'), () => {
        reset()
        render()
        input.focus()
      }))
      list.append(empty)
    }
    for (const item of matches) {
      const row = node('li')
      const a = node('a')
      a.href = item.href
      if (item.lang) a.hreflang = item.lang
      const text = node('strong', item.label)
      if (item.lang) text.lang = item.lang
      text.prepend(node('small', groups[item.type] + ' · ' + item.meta))
      a.append(text)
      row.append(a)
      list.append(row)
    }
    list.scrollTop = 0
  }
  input.oninput = render
  dialog.onclick = event => {
    if (event.target.closest('a')) dialog.close()
    else if (event.target === dialog) {
      const r = dialog.getBoundingClientRect()
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
    }
  }
  dialog.onkeydown = event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
    const links = Array.from(list.querySelectorAll('a'))
    if (!links.length) return
    const i = links.indexOf(event.target)
    if (i < 0 && event.target !== input) return
    if (event.key === 'Enter' && event.target === input) links[0].click()
    else if (event.key === 'ArrowDown') links[(i + 1) % links.length].focus()
    else if (event.key === 'ArrowUp') (i === 0 ? input : links[i < 0 ? links.length - 1 : i - 1]).focus()
    else return
    event.preventDefault()
  }
  function reset() {
    input.value = ''
    filter = 0
    lang.value = ''
    picks.checked = false
  }
  function open() {
    if (document.querySelector('dialog[open]')) return
    reset()
    document.body.append(dialog)
    dialog.showModal()
    input.focus()
    load()
  }
  async function load() {
    failed = false
    render()
    if (loading || (entries && Date.now() - loadedAt < 300000)) return
    loading = true
    try {
      const res = await fetch(portal + 'journal/finder.json', { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(8000) })
      if (!res.ok) throw Error('Search index unavailable')
      entries = index(await res.json())
      loadedAt = Date.now()
      render()
    } catch {
      failed = !entries
      render()
    } finally { loading = false }
  }
  dialog.onclose = () => { if (!dialog.open) dialog.remove() }
  function shortcut(event) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.isComposing ||
        (event.code !== 'KeyK' && event.key.toLowerCase() !== 'k') || event.target.isContentEditable ||
        event.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]')) return
    event.preventDefault()
    open()
  }
  trigger.addEventListener('click', open)
  document.addEventListener('keydown', shortcut)
  return () => {
    trigger.removeEventListener('click', open)
    document.removeEventListener('keydown', shortcut)
    dialog.remove()
  }
}
