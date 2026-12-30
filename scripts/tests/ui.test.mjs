import { after, test } from 'node:test'
import { Script } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// Vite compiles the real JSX. No duplicate hand-written component fixtures.
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
after(() => server.close())
const render = async (name, props) => {
  const { default: Component } = await server.ssrLoadModule(`/src/components/${name}.jsx`)
  const stream = await renderToReadableStream(createElement(Component, props))
  // Streaming SSR separates adjacent text nodes with hydration comments.
  return (await new Response(stream).text()).replaceAll('<!-- -->', '')
}
test('the bilingual Tistory skin script parses before deployment', () => {
  const skin = readFileSync(new URL('../../docs/blog/tistory-skin/skin.html', import.meta.url), 'utf8')
  const script = skin.match(/<script id="journal-language">([\s\S]+?)<\/script>/)
  assert.ok(script)
  assert.doesNotThrow(() => new Script(script[1], { filename: 'journal-language' }))
})

test('recent visits move to the front without duplicates and keep six entries', async () => {
  const { remember } = await import('../../src/utils/readingShelf.js')
  const rows = [1,2,3,4,5,6,7,3].reduce((items, id) => remember(items, { id }), [])
  assert.deepEqual(rows.map(row => row.id), [3,7,6,5,4,2])
})

test('empty catalog renders safely', async () => {
  assert.match(await render('ProjectGrid', { projects: [] }), /아직 공개된 프로젝트가 없습니다/)
  assert.equal(await render('Timeline', { projects: [], updates: [] }), '')
})

test('repository links use supported decorative icons and retain GitHub labels', async () => {
  for (const name of ['Header', 'Hero', 'ProjectDetail', 'Footer', 'DownloadSection']) {
    const component = await server.ssrLoadModule(`/src/components/${name}.jsx`)
    assert.equal(typeof component.default, 'function')
    const source = readFileSync(new URL(`../../src/components/${name}.jsx`, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /\bGithub\b/)
    assert.match(source, /<GithubIcon[^>]*aria-hidden="true"/)
    assert.match(source, /import GithubIcon from '\.\/icons\/GithubIcon'/)
  }
  const html = await render('Hero', { site: { description: 'test', githubUrl: 'https://github.com/GimoXagros' }, projects: [] })
  assert.match(html, /fill="currentColor"/)
  assert.match(html, /stroke="none"/)
  const originalSVG = readFileSync(new URL('../../public/assets/icons/simple-icons/github.svg', import.meta.url), 'utf8')
  assert.ok(html.includes(originalSVG.match(/<path d="([^"]+)"/)[1]))
  assert.match(html, /focusable="false"/)
  assert.match(html, /href="https:\/\/github.com\/GimoXagros"/)
  assert.match(html, /GitHub<\/a>/)
  const footer = await render('Footer', { site: { githubUrl: 'https://github.com/GimoXagros' }, onNavigate() {} })
  assert.match(footer, /aria-label="GitHub 방문"/)
  assert.ok(footer.includes(`© ${new Date().getFullYear()}`))
})
test('Hero date does not depend on project order or timezone', async () => {
  const site = { description: 'test' }
  const projects = [{ lastUpdated: '2026-08-29' }, { lastUpdated: '2026-09-01' }, { lastUpdated: 'invalid' }]
  const html = await render('Hero', { site, projects })
  assert.match(html, /최근 업데이트<\/dt><dd><a href="#\/updates">2026-09-01/)
  assert.equal(html, await render('Hero', { site, projects: [...projects].reverse() }))
  assert.match(await render('Hero', { site, projects: [] }), /최근 업데이트<\/dt><dd>—/)
})
test('missing downloads, gallery and hashes do not expose empty controls', async () => {
  const html = await render('DownloadSection', { project: { downloadEnabled: false, downloads: [] } })
  assert.match(html, /disabled=""/); assert.match(html, /배포 준비 중/); assert.doesNotMatch(html, /href=/)
  const missingURL = await render('DownloadSection', { project: { downloadEnabled: true, downloads: [{ label: 'test', url: '' }] } })
  assert.match(missingURL, /aria-disabled="true"/); assert.doesNotMatch(missingURL, /href=/)
  assert.equal(await render('ScreenshotGallery', { screenshots: [] }), '')
  assert.equal(await render('HashInfo', { project: {} }), '')
})
test('reduced motion and progressive visibility rules remain explicit', () => {
  const css = readFileSync(new URL('../../src/styles/motion.css', import.meta.url), 'utf8')
  const reduce = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
  assert.match(reduce, /animation: none !important/)
  assert.match(reduce, /transition: none !important/)
  assert.match(reduce, /opacity: 1 !important/)
  assert.match(reduce, /scroll-behavior: auto/)
  assert.doesNotMatch(css, /transition:\s*all|will-change:/)
  const hook = readFileSync(new URL('../../src/hooks/useReveal.js', import.meta.url), 'utf8')
  assert.match(hook, /!window.IntersectionObserver \|\| media.matches/)
  assert.match(hook, /observer\.unobserve\(target\)/)
})

test('current projects derive the Hero date from the latest release regardless of array order', async () => {
  const projects = JSON.parse(readFileSync(new URL('../../src/data/projects.json', import.meta.url), 'utf8'))
  const html = await render('Hero', { site: { description: 'test' }, projects })
  assert.ok(html.includes('최근 업데이트</dt><dd><a href="#/updates">' + projects.map(project => project.lastUpdated).sort().at(-1)))
  assert.equal(html, await render('Hero', { site: { description: 'test' }, projects: [...projects].reverse() }))
  assert.ok(html.includes('<dt>공개 프로젝트</dt><dd>' + projects.length + '</dd>'))
  assert.equal(projects.length, 8)
  assert.ok(projects.some(project => project.id === 'gba-one-piece-dragon-dream-kor' && project.webPatcher))
})

test('all projects expose their full public release history from the first recorded point', async () => {
  const projects = JSON.parse(readFileSync(new URL('../../src/data/projects.json', import.meta.url), 'utf8'))
  const expected = {
    gameyob: ['v0.5.14', 'v0.5.13', 'v0.5.12', 'v0.5.11', 'v0.5.10', 'v0.5.9-ko', 'v0.5.8-ko', 'v0.5.7-ko', 'v0.5.5-ko', 'v0.5.3-ko', 'v0.5.2-ko.1'],
    gbarunner3: ['custom-v0.2.3', 'custom-v0.2.2', 'custom-v0.2.1', 'custom-v0.2.0', 'custom-v0.1.7', 'custom-v0.1.6', 'custom-v0.1.5', 'custom-v0.1.4', 'custom-v0.1.3-rc3', 'custom-v0.1.3', 'custom-v0.1.3-rc2', 'custom-v0.1.3-rc1', 'custom-v0.1.2', 'custom-v0.1.1', 'custom-v0.1.0-rc5', 'custom-v0.1.0-rc1'],
    nitroswan: ['v0.7.7-custom.r13', 'v0.7.7-custom.r12', 'v0.7.7-custom.r11', 'v0.7.7-custom.r10', 'v0.7.7-custom.r9', 'v0.7.7-custom.r8', 'v0.7.7-custom.r7', 'v0.7.7-custom.r6', 'v0.7.7-custom.r5', 'v0.7.7-custom.r4', 'v0.7.7-custom.r3', 'v0.7.7-custom.r2', 'v0.7.7-custom', 'v0.7.7'],
    'gba-dbs1.5-porting': ['v1.0.5', 'v1.0.4', 'v1.0.0'],
    'gba-narikiri3-kor': ['v1.4', 'v1.3c', 'v1.3b', 'v1.3a', 'v1.3', 'v1.2', 'v1.1a'],
    'gba-narikiri2-kor': ['v1.2', 'v1.1g', 'v1.1f', 'v1.1e', 'v1.1d', 'v1.1c', 'v1.1b', 'v1.1a', 'v1.1', 'v1.0', 'v0.9d', 'v0.9c', 'v0.9b', 'v0.9a', 'v0.9', 'v0.5'],
  }
  for (const [id, versions] of Object.entries(expected)) {
    const changelog = JSON.parse(readFileSync(new URL(`../../src/data/changelogs/${id}.json`, import.meta.url), 'utf8'))
    assert.deepEqual([...new Set(changelog.entries.map((entry) => entry.version).filter(version => versions.includes(version)))], versions)
  }
  const project = projects.find((item) => item.id === 'nitroswan')
  const changelog = JSON.parse(readFileSync(new URL('../../src/data/changelogs/nitroswan.json', import.meta.url), 'utf8'))
  const html = await render('ProjectDetail', { project, changelog })
  assert.match(html, /최종 파일명의 별도 실기 재검사는 하지 않았습니다/)
  assert.match(html, /모든 게임·BIOS·표시 모드의 완전한 호환성이나 속도 향상을 보증하지 않습니다/)
  for (const download of project.downloads) {
    assert.ok(download.url.startsWith(project.repository + '/releases/download/' + project.version + '/'))
    assert.ok(html.includes(download.url))
    assert.ok(html.includes(download.sha256))
  }
  const timeline = await render('UpdateTimeline', { changelog })
  assert.ok(timeline.indexOf('v0.7.7-custom.r8') < timeline.indexOf('v0.7.7-custom.r7'))
  assert.ok(timeline.indexOf('v0.7.7-custom.r7') < timeline.indexOf('v0.7.7-custom.r6'))
})

test('Narikiri 3 retains the v1.3 test history without retired release links or patch choices', async () => {
  const game = projects.find(p => p.id === 'gba-narikiri3-kor')
  assert.deepEqual(game.webPatcher.versions.map(v => v.version), ['v1.4', 'v1.3', 'v1.2', 'v1.1a'])
  const { getProjectChangelog } = await server.ssrLoadModule('/src/data/changelogs/index.js')
  for (const language of ['ko', 'en']) {
    const { entries } = getProjectChangelog(game.id, language)
    for (const version of ['v1.3a', 'v1.3b', 'v1.3c']) {
      assert.equal(entries.find(e => e.version === version).releaseUrl, undefined)
      assert.ok(entries[0].changes.some(change => change.includes(version)))
    }
  }
})

test('Narikiri renders its current stable release with all selectable patch versions', async () => {
  const projects = JSON.parse(readFileSync(new URL('../../src/data/projects.json', import.meta.url), 'utf8'))
  const project = projects.find((item) => item.id === 'gba-narikiri2-kor')
  const html = await render('ProjectDetail', { project })
  assert.equal(project.type, 'korean-patch')
  assert.equal(project.webPatcher.defaultVersion, 'v1.2')
  assert.deepEqual(project.webPatcher.versions.map(v => v.version), ['v1.2', 'v1.1', 'v1.0', 'v0.9d', 'v0.9c', 'v0.9b', 'v0.9a', 'v0.9'])
  assert.equal(project.version, project.webPatcher.defaultVersion)
  const current = project.webPatcher.versions.find(v => v.version === project.version)
  assert.equal(project.releasePolicy, 'latest-stable')
  assert.equal(project.status, 'released')
  assert.equal(current.prerelease, false)
  assert.doesNotMatch(html, /<option value="v1\.1[a-g]"/)
  assert.equal(project.videos.length, 2)
  assert.equal(project.screenshots.length, 6)
  assert.equal(occurrences(html, 'class="gallery-poster"'), 2)
  assert.match(html, /<video [^>]*preload="none"/)
  assert.doesNotMatch(html, /<video [^>]*autoPlay/i)
  assert.ok(html.includes('일본어 원본에 직접 적용'))
  const previous = project.webPatcher.versions.find(v => v.version !== current.version)
  assert.deepEqual(current.source, previous.source)
  assert.notDeepEqual(current.source, project.webPatcher.versions.find(v => v.version === 'v0.9c').source)
  assert.equal(current.output.size, 8388608)
  assert.notEqual(current.output.sha256, previous.output.sha256)
  for (const text of ['테일즈 오브 더 월드 나리키리 던전2', 'AN9J', 'logo-20260913.png']) assert.ok(html.includes(text))
  for (const download of project.downloads) {
    assert.ok(html.includes(download.url))
    assert.ok(html.includes(download.sha256))
  }
  assert.match(html, /width="1254" height="1254"/)
  assert.doesNotMatch(html, /href="[^"]+\.(gba|sav|ips)"/)
  assert.doesNotMatch(html, /id="download"|href="[^"]*\/releases\/download\//)
  for (const text of ['브라우저에서 바로 패치', 'ROM은 업로드되지 않습니다', 'RomPatcher.js', 'v3.2.1', 'ROM 선택', '패치 적용', '검증 후 활성화']) assert.ok(html.includes(text))
  assert.match(html, /<label for="patch-version">/)
  assert.match(html, /<select id="patch-version">/)
  assert.ok(html.includes('<option value="' + current.version + '" selected="">' + current.version + ' (최신)</option>'))
  assert.match(html, /<option value="v0\.9d">v0\.9d \(프리릴리즈\)<\/option>/)
  assert.match(html, /<option value="v0\.9b">v0\.9b \(프리릴리즈\)<\/option>/)
  assert.match(html, /<option value="v0\.9a">v0\.9a \(프리릴리즈\)<\/option>/)
  assert.match(html, /<option value="v0\.9">v0\.9 \(프리릴리즈\)<\/option>/)
  assert.match(html, /type="file"/)
  assert.match(html, /disabled=""/)
  assert.ok(html.includes(current.output.filename))
  assert.doesNotMatch(html, /download="NARIKIRI2_AN9J_K_DALMOORI_v0\.9c\.gba"/)
})

const projects = JSON.parse(readFileSync(new URL('../../src/data/projects.json', import.meta.url), 'utf8'))
test('every Korean patch renders a patcher and no direct download controls', async () => {
  for (const project of projects.filter(item => item.type === 'korean-patch')) {
    const html = await render('ProjectDetail', { project })
    assert.match(html, /id="browser-patcher"/)
    assert.doesNotMatch(html, /id="download"|href="[^"]*\/releases\/download\//)
    assert.equal(await render('DownloadSection', { project }), '')
  }
})

test('emulators and compatibility layers render all version choices', async () => {
  for (const project of projects.filter(item => item.downloadEnabled)) {
    const html = await render('DownloadSection', { project })
    assert.match(html, /select id="download-version"/)
    for (const version of project.downloadVersions) assert.ok(html.includes('value="' + version.version + '"'))
    assert.ok(html.includes('value="' + project.version + '" selected=""'))
  }
})
const changelogFor = (id) => JSON.parse(readFileSync(new URL(`../../src/data/changelogs/${id}.json`, import.meta.url), 'utf8'))
const occurrences = (html, text) => html.split(text).length - 1
const escape = (text) => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')

test('home renders each project once including featured projects', async () => {
  const priorWindow = globalThis.window
  const priorMatchMedia = globalThis.matchMedia
  globalThis.matchMedia = () => ({ matches: false })
  globalThis.window = { location: { hash: '' } }
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    const html = renderToStaticMarkup(createElement(App))
    for (const project of projects) assert.equal(occurrences(html, `data-project-id="${project.id}"`), 1)
    assert.equal(occurrences(html, 'class="featured-ribbon"'), projects.filter(p=>p.featured).length)
    assert.match(html, /프로젝트 검색/)
    assert.match(html, /종류 필터/)
    assert.match(html, /모든 플랫폼/)
    assert.match(html, /aria-live="polite"/)
    assert.doesNotMatch(html, /featured-grid|featured-section/)
  } finally { globalThis.window = priorWindow; globalThis.matchMedia = priorMatchMedia }
})

test('catalog orders featured first, dates descending and keeps ties stable', async () => {
  const fixtures = ['a','b','c','d'].map((id, i) => ({ ...projects[0], id, featured: i > 0, lastUpdated: i===3 ? '2026-09-08' : '2026-09-05' }))
  const html = await render('ProjectGrid', { projects: fixtures })
  assert.deepEqual([...html.matchAll(/data-project-id="([^"]+)"/g)].map(m=>m[1]), ['d','b','c','a'])
  assert.deepEqual(fixtures.map(p=>p.id), ['a','b','c','d'])
})

test('detail links follow the catalog order, without wrapping at either end', async () => {
  const grid = await render('ProjectGrid', { projects })
  const order = [...grid.matchAll(/data-project-id="([^"]+)"/g)].map(match => match[1])
  assert.equal(order.length, projects.length)
  for (const [index, id] of order.entries()) {
    const html = await render('ProjectDetail', { project: projects.find(project => project.id === id) })
    const nav = html.match(/<nav class="adjacent-nav"[^>]*>(.*?)<\/nav>/s)?.[1]
    assert.ok(nav, id)
    const links = [...nav.matchAll(/rel="(prev|next)" href="#\/project\/([^"]+)"/g)]
    const expected = [['prev', order[index - 1]], ['next', order[index + 1]]].filter(([, target]) => target)
    assert.deepEqual(links.map(link => link.slice(1)), expected, id)
  }
})

test('home hides preview controls for an empty catalog or a single game', async () => {
  const site = {}
  assert.doesNotMatch(await render('Hero', { site, projects: [] }), /class="game-screen"/)
  const game = projects.find(project => project.id === 'gba-narikiri3-kor')
  const single = await render('Hero', { site, projects: [game] })
  assert.match(single, /class="game-screen"/)
  assert.doesNotMatch(single, /다음 게임|이전 게임/)
})

test('catalog shows the platform selector alongside populated categories', async () => {
  const html = await render('ProjectGrid', { projects: projects.filter(p => p.type === 'utility') })
  assert.match(html, /<select id="project-platform".*<\/select>.*class="filter-tabs"/)
  assert.doesNotMatch(html, /<details/)
  assert.match(html, />호환 계층<\/button>/)
  assert.doesNotMatch(html, />기타<\/button>/)
})

test('filters expose the selected platform, separate clear and reset controls and result count', async () => {
  const html = await render('ProjectFilters', { query:'test', type:'emulator', platform:'DS', platforms:['DS','DSi'], resultCount:2 })
  assert.match(html, /role="search"/)
  assert.match(html, /aria-label="검색어 지우기"/)
  assert.match(html, /<label[^>]*for="project-platform">플랫폼/)
  assert.match(html, /<option value="DS" selected=""/)
  const empty = await render('ProjectFilters', { query:'', type:'all', platform:'all', platforms:[], resultCount:7 })
  assert.doesNotMatch(empty, /검색어 지우기|필터 초기화/)
  assert.match(html, /aria-pressed="true"/)
  assert.match(html, /필터 초기화/)
  assert.match(html, /2개 표시/)
  assert.match(html, /value="DSi"/)
})

test('cards use subtitles and summarize platforms without losing names', async () => {
  const project = {...projects[0], platform:['DS','DSi','3DS'], subtitle:'짧은 요약', description:'긴 릴리스 설명'}
  const html = await render('ProjectCard', {project})
  assert.match(html,/짧은 요약/); assert.doesNotMatch(html,/긴 릴리스 설명/)
  assert.match(html,/title="DS, DSi, 3DS"/); assert.match(html,/>\+1</)
})

test('project breadcrumbs link home and the catalog and end with the current title', async () => {
  for (const project of projects) {
    const html = await render('ProjectDetail', { project })
    const trail = html.match(/<nav class="breadcrumb" aria-label="현재 위치">(.*?)<\/nav>/)?.[1]
    assert.ok(trail?.includes('href="#top" aria-label="홈"'))
    assert.ok(trail.includes('href="#projects">프로젝트 목록</a>'))
    assert.ok(trail.endsWith('<li aria-current="page"><span>' + escape(project.title) + '</span></li></ol>'))
    assert.equal(occurrences(trail, '<a '), 2)
  }
  assert.doesNotMatch(await render('ProjectDetail', { project: null }), /class="breadcrumb"/)
})

test('detail has one copy of notes, real jump targets and one compact update', async () => {
  for (const project of projects) {
    const changelog = changelogFor(project.id)
    const html = await render('ProjectDetail', {project, changelog})
    for (const note of project.notes) assert.equal(occurrences(html, escape(note)),1, `${project.id}: ${note}`)
    assert.equal(occurrences(html, 'class="update-marker"'),1)
    assert.match(html,/전체 업데이트 기록 보기/)
    assert.match(html,/페이지 내 빠른 이동/)
    const toc = html.match(/<details class="detail-jump-links".*?<\/details>/)?.[0]
    assert.ok(toc?.includes('목차'))
    assert.equal(occurrences(toc, 'aria-current="location"'), 1)
    assert.ok(toc.indexOf('aria-controls="reports"') < toc.indexOf('aria-controls="project-changelog"'))
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
    assert.equal(new Set(ids).size,ids.length)
    for (const hash of project.downloads.map(d=>d.sha256)) assert.ok(html.includes(hash))
    if (project.type === 'korean-patch' || project.downloads.length) assert.match(html,/SHA-256 복사/)
    assert.doesNotMatch(html,/warning-aside/)
  }
})

async function updatePages(projectId) {
  const length = projectId ? changelogFor(projectId).entries.length : projects.length
  return Promise.all(Array.from({ length: Math.ceil(length / 5) }, (_, i) =>
    render('UpdatesPage', { projects, projectId, page: i + 1 })))
}

test('update pages cover each project and release exactly once and only mark the latest record', async () => {
  const html = (await updatePages()).join('')
  for (const project of projects) {
    assert.equal(occurrences(html, 'href="#/updates/' + project.id + '"'), 1)
    const pages = await updatePages(project.id)
    const selected = pages.join('')
    const changelog = changelogFor(project.id)
    assert.equal(occurrences(selected, 'class="update-marker"'), changelog.entries.length)
    assert.equal(occurrences(selected, '최신 기록'), 1)
    for (const entry of changelog.entries) assert.ok(selected.includes(escape(entry.summary)))
    assert.doesNotMatch(selected, /selected-update-cover|<img/)
    for (const [i, page] of pages.entries()) {
      assert.equal(occurrences(page, 'class="update-marker"'), Math.min(5, changelog.entries.length - 5 * i))
      assert.equal(page.includes('rel="prev"'), i > 0)
      assert.equal(page.includes('rel="next"'), i < pages.length - 1)
      if (pages.length === 1) assert.doesNotMatch(page, /class="page-nav"/)
      else assert.ok(page.includes('aria-current="page">' + (i + 1) + '</a>'))
    }
    assert.equal(await render('UpdatesPage', { projects, projectId: project.id, page: 999 }), pages.at(-1))
  }
  assert.doesNotMatch(html, /update-project-tabs/)
})

test('long update indexes keep both ends and collapse only distant numbers', async () => {
  const many = Array.from({ length: 51 }, (_, i) => ({ ...projects[0], id: 'fixture-' + i }))
  const html = await render('UpdatesPage', { projects: many, page: 6 })
  assert.equal(occurrences(html, 'class="gap"'), 2)
  for (const page of [1, 5, 6, 7, 11]) assert.ok(html.includes('aria-label="' + page + '페이지"'))
  assert.doesNotMatch(html, /aria-label="4페이지"/)
})

test('the release index is chronological and distinguishes a preview from a stable release or note', async () => {
  const html = (await updatePages()).join('')
  const dates = [...html.matchAll(/<time dateTime="([^"]+)"/gi)].map(match => match[1])
  assert.equal(dates.length, projects.length)
  assert.deepEqual(dates, [...dates].sort().reverse())
  const entries = ['prerelease', 'release', undefined].map((status, i) => ({
    id: 'test-' + i, version: 'v1', title: 'Test ' + i, summary: 'Summary', date: '2026-11-01',
    status, changes: ['One change'],
  }))
  const history = await render('UpdateTimeline', { changelog: { entries } })
  const articles = history.split('<article>').slice(1)
  assert.match(articles[0], /시험판/)
  assert.match(articles[0], /최신 기록/)
  assert.match(articles[1], /정식판/)
  assert.doesNotMatch(articles[2], /정식판|시험판/)
  assert.equal(occurrences(history, 'class="release-changes"'), 3)
  assert.equal(occurrences(history, 'class="release-changes" open'), 1)
})

test('compact timeline limits entries without reordering same-date versions', async () => {
  const changelog = changelogFor('gba-narikiri2-kor')
  const html = await render('UpdateTimeline',{changelog,compact:true,limit:1})
  assert.equal(occurrences(html,'class="update-marker"'),1)
  assert.ok(html.includes(changelog.entries[0].version))
  assert.ok(html.includes(changelog.entries[0].title))
  assert.ok(!html.includes(changelog.entries[1].title))
  const all = await render('UpdateTimeline',{changelog})
  assert.equal(occurrences(all,'class="update-marker"'),changelog.entries.length)
})

test('published development notes link from project timelines and updates index', async () => {
  for (const project of projects) {
    const changelog = changelogFor(project.id)
    const url = changelog.entries.find(entry => entry.devNoteUrl)?.devNoteUrl
    if (!url) {
      const html = await render('UpdateTimeline', { changelog })
      assert.doesNotMatch(html, /개발노트 읽기/)
      continue
    }
    assert.match(url, /^https:\/\/gimoxagros\.tistory\.com\/\d+$/)
    const compact = await render('UpdateTimeline', { changelog, compact: true, limit: 1 })
    const full = await render('UpdateTimeline', { changelog })
    if (changelog.entries[0].devNoteUrl) assert.ok(compact.includes(changelog.entries[0].devNoteUrl))
    else assert.ok(!compact.includes(url), 'old articles must not be attributed to a new release')
    assert.ok(full.includes(url))
  }
  const index = (await updatePages()).join('')
  assert.ok(index.includes('https://gimoxagros.tistory.com/10'))
})

test('home feed caps latest projects at four with no repeated logos', async () => {
  const fixtures = Array.from({length:6},(_,i)=>({...projects[0],id:`project-${i}`}))
  const updates = fixtures.map((p,i)=>({...changelogFor('gameyob').entries[0],projectId:p.id,date:`2026-09-0${i+1}`}))
  const html = await render('Timeline',{projects:fixtures,updates:[...updates,updates[0]]})
  assert.equal(occurrences(html,'<li '),4)
  assert.doesNotMatch(html,/<img|latest-update-card/)
  assert.ok(html.indexOf('2026-09-06') < html.indexOf('2026-09-05'))
})

test('unknown project and update routes retain 404', async () => {
  assert.match(await render('ProjectDetail',{project:null}),/404/)
  assert.match(await render('UpdatesPage',{projects,projectId:'unknown'}),/404/)
})

test('source-only release exposes installation and release notes without unavailable or file controls', async () => {
  const project = { ...projects.find(p => p.id === 'ai-work-skills'), sourceInstall: true, downloadEnabled: false, downloads: [], downloadVersions: [] }
  const html = await render('ProjectDetail', { project, changelog: changelogFor(project.id) })
  assert.ok(html.includes(project.releaseUrl))
  assert.ok(html.includes(project.repository + '#readme'))
  assert.match(html, /저장소에서 설치/)
  assert.match(html, /python -X utf8 install.py/)
  assert.doesNotMatch(html, /배포 준비 중|NOT YET AVAILABLE|id="download-version"|SHA-256 복사/)
})

test('catalog previews match the current release history in both languages', async () => {
  const catalog = await server.ssrLoadModule('/src/data/localized.js')
  const history = await server.ssrLoadModule('/src/data/changelogs/index.js')
  for (const language of ['ko', 'en']) {
    const previews = catalog.getLatestUpdates(language)
    const full = history.getAllLatestUpdates(language)
    assert.deepEqual(previews.map(entry => entry.id), full.map(entry => entry.id))
    for (const [index, preview] of previews.entries()) {
      for (const key of ['title', 'summary', 'date', 'version', 'status', 'devNoteUrl', 'devNoteEnUrl', 'gameplayNotes']) {
        assert.deepEqual(preview[key], full[index][key])
      }
    }
    for (const card of catalog.getLocalizedProjects(language)) {
      assert.ok(!card.downloadVersions && !card.webPatcher && !card.installGuide)
    }
  }
})
test('development note links follow language on the home feed and timeline, and label fallbacks', async () => {
  const { LanguageContext } = await server.ssrLoadModule('/src/hooks/useLanguage.js')
  const entry = { ...changelogFor('gameyob').entries[0], projectId: 'gameyob', devNoteUrl: 'https://gimoxagros.tistory.com/62', devNoteEnUrl: 'https://gimoxagros.tistory.com/63' }
  for (const [name, props] of [['Timeline', { projects, updates: [entry] }], ['UpdateTimeline', { changelog: { entries: [entry] } }]]) {
    const { default: Component } = await server.ssrLoadModule('/src/components/' + name + '.jsx')
    const english = () => renderToStaticMarkup(createElement(LanguageContext.Provider, { value: { language: 'en', t: (_, en) => en } }, createElement(Component, props)))
    const ko = await render(name, props)
    assert.ok(ko.includes(`href="${entry.devNoteUrl}?lang=ko"`) && !ko.includes(entry.devNoteEnUrl))
    const en = english()
    assert.ok(en.includes(`href="${entry.devNoteEnUrl}"`) && !en.includes(entry.devNoteUrl))
    const saved = entry.devNoteEnUrl
    delete entry.devNoteEnUrl
    assert.match(english(), /Read development notes \(Korean\)/)
    assert.ok(english().includes(`href="${entry.devNoteUrl}"`))
    entry.devNoteEnUrl = saved
  }
})

test('reading lists have unique, localized destinations after excluding the current post', () => {
  const { topics, posts } = JSON.parse(readFileSync(new URL('../../src/data/reading.json', import.meta.url)))
  const articles = Object.values(topics).flatMap(topic => topic.articles)
  assert.equal(new Set(articles).size, articles.length)
  for (const project of projects) {
    for (const lang of ['ko', 'en']) assert.ok(topics[project.id]?.[lang].length >= 3, project.id)
  }
  for (const topic of Object.values(topics)) {
    for (const lang of ['ko', 'en']) {
      const ids = topic[lang]
      if (!ids.length) continue
      assert.equal(ids.length, new Set(ids).size)
      for (const article of topic.articles) assert.ok(ids.filter(id => article !== id).length >= 3)
      for (const id of ids) {
        const post = posts[id]
        assert.ok(Number.isSafeInteger(id) && articles.includes(id) && post?.title, String(id))
        assert.equal(/[가-힣]/.test(post.title), lang === 'ko', post.title)
        assert.equal(new Date(post.date).toISOString().slice(0, 10), post.date)
      }
    }
  }
})

test('historical development notes are reachable from the matching release or the general index', async () => {
  const { LanguageContext } = await server.ssrLoadModule('/src/hooks/useLanguage.js')
  const { default: UpdatesPage } = await server.ssrLoadModule('/src/components/UpdatesPage.jsx')
  const notes = JSON.parse(readFileSync(new URL('../../src/data/relatedNotes.json', import.meta.url), 'utf8'))
  for (const language of ['ko', 'en']) {
    const value = { language, t: (ko, en) => language === 'ko' ? ko : en }
    const page = (projectId, number = 1) => renderToStaticMarkup(createElement(LanguageContext.Provider, { value },
      createElement(UpdatesPage, { projects, projectId, page: number })))
    const index = page()
    for (const note of [...notes.general, ...notes.portal]) {
      assert.ok(index.includes(language === 'en' && note.devNoteEnUrl || note.devNoteUrl))
    }
    for (const project of projects) {
      const entries = changelogFor(project.id).entries
      const html = Array.from({ length: Math.ceil(entries.length / 5) }, (_, i) => page(project.id, i + 1)).join('')
      const articles = html.split('<article>').slice(1).map(s => s.split('</article>')[0])
      for (const [i, entry] of entries.entries()) {
        if (entry.id === 'dbs15-gba-v1-0-0') {
          const post = language === 'ko' ? '52?lang=ko' : '53'
          assert.ok(articles[i].includes(`href="https://gimoxagros.tistory.com/${post}"`), 'Digimon v1.0.0 ' + language)
        }
        for (const note of notes[entry.id] || []) {
          const url = !note.devNoteEnUrl ? note.devNoteUrl
            : language === 'en' ? note.devNoteEnUrl : note.devNoteUrl + '?lang=ko'
          assert.equal(occurrences(html, 'href="' + url + '"'), 1)
          assert.ok(articles[i].includes(url) && articles[i].includes(escape(note[language])))
          if (language === 'en' && !note.devNoteEnUrl) assert.ok(articles[i].includes(escape(note.en) + ' (Korean)'))
        }
        if (entry.gameplayNotes) {
          assert.ok(articles[i].includes(entry.gameplayNotes[language]))
          assert.ok(!articles[i].includes(entry.gameplayNotes[language === 'ko' ? 'en' : 'ko']))
        }
      }
    }
  }
})

test('AI Work Skills lists all three October releases and offers only published ZIPs', async () => {
  const project = projects.find(p => p.id === 'ai-work-skills')
  const { getProjectChangelog } = await server.ssrLoadModule('/src/data/changelogs/index.js')
  for (const language of ['ko', 'en']) {
    const entries = getProjectChangelog(project.id, language).entries
    for (const version of ['v2026.10.25.1', 'v2026.10.22.1', 'v2026.10.13.1']) {
      const matches = entries.filter(entry => entry.version === version)
      assert.equal(matches.length, 1)
      assert.equal(matches[0].releaseUrl, project.repository + '/releases/tag/' + version)
      assert.equal(/[가-힣]/.test(matches[0].summary), language === 'ko')
      const zip = project.downloadVersions.find(item => item.version === version)
      if (version === 'v2026.10.22.1') assert.equal(zip, undefined)
      else assert.equal(zip.downloads[0].filename, 'ai-work-skills-' + version + '.zip')
    }
  }
})

test('Digimon translation steps and submission links are available in both languages', async () => {
  const { LanguageContext } = await server.ssrLoadModule('/src/hooks/useLanguage.js')
  const { default: ProjectPage } = await server.ssrLoadModule('/src/components/ProjectPage.jsx')
  const projectId = 'gba-dbs1.5-porting'
  const project = projects.find(p => p.id === projectId)
  for (const language of ['ko', 'en']) {
    const value = { language, t: (ko, en) => language === 'ko' ? ko : en }
    const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value }, createElement(ProjectPage, { projectId })))
    const section = html.split('id="community-translation"')[1].split('</section>')[0]
    assert.ok(section.includes(language === 'ko' ? '커뮤니티 번역 참여' : 'Community translations'))
    assert.equal(/[가-힣]/.test(section), language === 'ko')
    for (const text of ['{count}', '{number}', 'English', project.repository + '/blob/main/localization/community/en.json', project.repository + '/tree/main/localization/community', project.issuesUrl + '/new']) {
      assert.ok(section.includes(text), text)
    }
    assert.ok(html.includes('id="browser-patcher"'))
    assert.ok(!html.includes('id="download"'))
  }
})
