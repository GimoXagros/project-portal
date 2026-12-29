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

export function mountShelf(trigger, language, catalog) {
  const projects = Boolean(catalog)
  const key = projects ? 'gx-project-shelf-v1' : 'gx-post-shelf-v1'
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
        saved = adding ? [entry, ...saved] : saved.filter(x => x.id !== id)
        persist()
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
