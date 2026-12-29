import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { getStatusLabel, projectVideos } from '../src/utils/projectMeta.js'
import { sortUpdates } from '../src/utils/dates.js'

const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)))
const projects = read('projects')
const reading = read('reading')
const blogPosts = read('blogPosts')
const english = read('releaseNotes.en')
const live = process.argv.includes('--live')
const server = live ? null : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = live ? 'https://gimoxagros.github.io/project-portal/' : server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  // Simulate Tistory's two inline slot layouts without loading or refreshing real ads.
  if (!live) {
    const skin = name => readFileSync(new URL('../docs/blog/tistory-skin/' + name, import.meta.url), 'utf8')
    const page = await browser.newPage()
    const slot = '<ins class="adsbygoogle" data-ad-format="auto" style="display:block"><div style="width:858px;position:relative;height:280px"><iframe title="fixture" width="858" height="280" style="position:absolute;left:0;border:0;width:858px;max-width:none"></iframe></div></ins>'
    await page.setContent('<style>' + skin('style.css') + '</style>' + skin('skin.html').match(/<style>[\s\S]*?<\/style>/)[0] +
      '<main class="gx-shell"><div class="article-body"><div class="revenue_unit_wrap"><div class="revenue_unit_item adsense responsive">' +
      slot + '</div></div>' + slot + '</div></main>')
    for (const width of [1440, 390, 320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const expected = Math.min(858, await page.locator('.article-body').evaluate(el => el.clientWidth))
      assert.deepEqual(await page.locator('ins iframe').evaluateAll(frames => frames.map(f => f.offsetWidth)), [expected, expected])
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    await page.close()
  }
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // Keep the checks isolated from GitHub issues, video embeds and analytics.
    await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort())
    await page.goto(base + '?lang=ko', { waitUntil: 'domcontentloaded' })
    const header = page.locator('.topbar')
    const menu = header.locator('.menu-button')
    const nav = header.locator('nav:visible')
    if (width === 390) {
      await menu.click()
      await page.keyboard.press('Tab')
      assert.equal(await nav.locator(':focus').count(), 1)
      await page.keyboard.press('Escape')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
      assert.equal(await header.locator('.menu-button:focus').count(), 1)
      await menu.click()
    }
    assert.equal(await nav.getByRole('link', { name: '블로그' }).getAttribute('href'), 'https://gimoxagros.tistory.com/?lang=ko')
    await nav.getByRole('button', { name: '프로젝트', exact: true }).click()
    assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    await page.waitForURL('**#projects')
    const footer = page.locator('.footer')
    const devNotes = footer.locator('a[href*="category/개발"]')
    assert.equal(await devNotes.getAttribute('href'), 'https://gimoxagros.tistory.com/category/개발 기록?lang=ko')
    const drawer = page.frameLocator('.cartridge-drawer')
    await page.locator('.cartridge-drawer').scrollIntoViewIfNeeded()
    const slots = drawer.getByRole('button')
    await slots.first().waitFor()
    assert.equal(await slots.count(), 3)
    const destinations = new Set()
    for (const slot of await slots.all()) {
      await slot.press('Enter')
      assert.equal(await slot.getAttribute('aria-pressed'), 'true')
      const href = await drawer.locator('#detail').getAttribute('href')
      const game = projects.find(p => href === './?lang=ko#/project/' + p.id)
      assert.ok(game && !destinations.has(href))
      destinations.add(href)
      const src = await slot.locator('img').evaluate(async image => { await image.decode(); return image.currentSrc })
      assert.ok(game.screenshots.some(item => new URL(item.src, base).href === src))
      const notes = read('changelogs/' + game.id).entries.find(entry => entry.gameplayNotes).gameplayNotes
      assert.equal(await drawer.locator('#post').getAttribute('href'), notes.ko + '?lang=ko')
    }
    assert.ok(await drawer.locator('html').evaluate(root => root.scrollWidth <= innerWidth && root.scrollHeight <= innerHeight))
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.locator('.language-select').selectOption('en')
    await page.locator('.cartridge-drawer[title="Cartridge drawer"]').scrollIntoViewIfNeeded()
    assert.equal(await devNotes.getAttribute('href'), 'https://gimoxagros.tistory.com/category/개발 기록?lang=en')
    const lastSlot = drawer.getByRole('button', { name: /Digimon Battle Spirit/ })
    await lastSlot.click()
    assert.equal(await drawer.locator('#post').getAttribute('href'), 'https://gimoxagros.tistory.com/59?lang=en')
    assert.equal(await drawer.locator('#detail').getAttribute('href'), './?lang=en#/project/gba-dbs1.5-porting')
    await page.locator('.language-select').selectOption('ko')
    const previewLink = page.locator('.game-screen')
    const first = await previewLink.getAttribute('href')
    const seen = new Set()
    for (let i = 0; i < 3; i++) {
      const href = await previewLink.getAttribute('href')
      const project = projects.find(item => href === '#/project/' + item.id)
      assert.ok(project && !seen.has(href), 'Unknown or repeated preview: ' + href)
      seen.add(href)
      const image = await previewLink.locator('img').evaluate(async img => { await img.decode(); return img.currentSrc })
      assert.ok(project.screenshots.some(item => image === new URL(item.src, base).href), image)
      assert.equal(await page.locator('.preview-caption a').getAttribute('href'), href)
      await page.getByRole('button', { name: '다음 게임' }).click()
    }
    assert.equal(await previewLink.getAttribute('href'), first)
    const thumbs = page.locator('.preview-thumb')
    assert.equal(await thumbs.count(), seen.size)
    for (const [i, href] of [...seen].entries()) {
      await thumbs.nth(i).click()
      assert.equal(await thumbs.nth(i).getAttribute('aria-pressed'), 'true')
      assert.equal(await previewLink.getAttribute('href'), href)
    }
    assert.equal(await page.locator('.hero-stats a').getAttribute('href'), '#/updates')
    await page.locator('.hero-actions .primary').click()
    const logos = page.locator('.logo-card img')
    assert.equal(await logos.count(), projects.filter(p => p.branding?.logo).length)
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded()
      assert.ok(await logo.evaluate(async img => {
        await img.decode()
        return img.clientHeight <= img.parentElement.clientHeight && img.clientWidth <= img.parentElement.clientWidth
      }), 'Clipped project logo')
    }
    const cards = page.locator('.project-card')
    assert.equal(await cards.count(), projects.length)
    for (const card of await cards.all()) {
      const id = await card.getAttribute('data-project-id')
      const project = projects.find(item => item.id === id)
      assert.equal(await card.getByRole('link', { name: project.title, exact: true }).getAttribute('href'), '#/project/' + id)
      assert.equal(await card.locator('.status-badge').innerText(), getStatusLabel(project.status, ko => ko))
      assert.ok((await card.locator('.project-release-line').innerText()).includes(project.version))
      assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth), id + ' card overflow')
    }
    const platform = page.getByRole('combobox', { name: '플랫폼', exact: true })
    const query = page.getByRole('searchbox', { name: '프로젝트 검색' })
    await platform.selectOption('Nintendo DS')
    await page.getByRole('button', { name: '에뮬레이터', exact: true }).click()
    await query.fill('gameyob')
    assert.deepEqual(await cards.evaluateAll(items => items.map(item => item.dataset.projectId)), ['gameyob'])
    await page.getByRole('button', { name: '검색어 지우기' }).press('Enter')
    assert.equal(await query.inputValue(), '')
    assert.equal(await platform.inputValue(), 'Nintendo DS')
    assert.ok(await query.evaluate(input => input === document.activeElement))
    assert.equal(await cards.count(), projects.filter(p => p.type === 'emulator' && p.platform.includes('Nintendo DS')).length)
    await platform.selectOption('all')
    await page.getByRole('button', { name: '호환 계층', exact: true }).click()
    assert.equal(await page.locator('.project-card').count(), projects.filter(p => p.type === 'utility').length)
    await platform.selectOption('Game Boy Advance')
    await query.fill('no-such-project')
    await page.locator('.search-loupe svg').waitFor()
    await page.locator('.reset-button').click()
    assert.equal(await page.locator('.project-card').count(), projects.length)
    assert.equal(await platform.inputValue(), 'all')
    assert.equal(await query.inputValue(), '')
    assert.ok(await query.evaluate(input => input === document.activeElement))
    await query.fill('no-such-project')
    await page.locator('.search-again').click()
    assert.equal(await cards.count(), projects.length)
    assert.ok(await query.evaluate(input => input === document.activeElement))
    console.log(width + 'px: previews, logos, category, empty search and reset passed')

    const finder = page.locator('.quick-finder')
    await page.locator('.finder-trigger').click()
    const term = finder.locator('input[type=search]')
    await finder.locator('li a').first().waitFor()
    await finder.locator('.shelf-tabs button').nth(1).click()
    assert.equal(await finder.locator('li a').count(), projects.length)
    await finder.locator('.shelf-tabs button').nth(3).click()
    const results = finder.locator('li a')
    assert.equal(await results.count(), blogPosts.length)
    const languageFilter = finder.locator('select')
    for (const language of ['en', 'ko']) {
      await languageFilter.selectOption(language)
      const posts = blogPosts.filter(p => p.lang === language)
      assert.deepEqual(await results.evaluateAll(links => links.map(a => a.getAttribute('href'))),
        posts.map(p => 'https://gimoxagros.tistory.com/' + p.id + '?lang=' + language))
    }
    await languageFilter.selectOption('')
    const onlyPicks = finder.locator('input[type=checkbox]')
    await onlyPicks.check()
    assert.equal(await results.count(), blogPosts.filter(post => reading.posts[post.id]).length)
    await onlyPicks.uncheck()
    const unlisted = blogPosts.find(post => !reading.posts[post.id])
    if (unlisted) {
      await term.fill(unlisted.title)
      assert.ok(await results.evaluateAll((links, id) => links.some(a => a.pathname === '/' + id), unlisted.id))
    }
    await term.fill('no-such-project')
    await finder.locator('li button').click()
    assert.equal(await term.inputValue(), '')
    await term.fill('gbarunner3 0.1.7')
    await term.press('ArrowDown')
    assert.ok(await finder.locator('li a:focus').count())
    await page.keyboard.press('Escape')
    await page.keyboard.press('Control+k')
    await finder.waitFor()
    await page.keyboard.press('Escape')

    const shelf = page.locator('.gx-shelf:not(.quick-finder)')
    const shelfButton = page.locator('.shelf-trigger')
    await shelfButton.click()
    await shelf.locator('.shelf-empty').waitFor()
    await page.keyboard.press('Escape')
    assert.ok(await shelfButton.evaluate(el => el === document.activeElement))
    await page.locator('.all-updates-link').click()
    const index = page.locator('.update-index h2 a')
    await index.first().waitFor()
    const pager = page.locator('.page-nav')
    const destinationsByPage = []
    for (let i = 0; i < Math.ceil(projects.length / 5); i++) {
      if (i) {
        await pager.locator('[rel=next]').press('Enter')
        await pager.locator('[aria-current]').filter({ hasText: String(i + 1) }).waitFor()
        await page.locator('.updates-layout:focus').waitFor()
      }
      destinationsByPage.push(...await index.evaluateAll(links => links.map(a => a.hash)))
    }
    assert.deepEqual(destinationsByPage.sort(), projects.map(p => '#/updates/' + p.id).sort())
    const target = await index.first().getAttribute('href')
    await index.first().click()
    await page.locator('#release-heading').waitFor()
    assert.equal(new URL(page.url()).hash, target)
    if (projects.length > 5) {
      await page.locator('.updates-hero .back-button').click()
      await index.first().waitFor()
      assert.equal(await index.first().getAttribute('href'), target)
      await index.first().click()
      await page.locator('#release-heading').waitFor()
    }
    const topButton = footer.getByRole('button', { name: '맨 위로' })
    await footer.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => !document.querySelector('.back-to-top').classList.contains('is-floating'))
    await topButton.click()
    await page.waitForFunction(() => window.scrollY < 2)
    assert.equal(await header.locator('.brand:focus').count(), 1)
    assert.equal(new URL(page.url()).hash, target, 'Back to top must keep the current release history')
    const next = projects.find(project => '#/updates/' + project.id !== target)
    if (next) {
      const chooser = page.locator('.history-select')
      if (await chooser.isVisible()) await chooser.selectOption(next.id)
      else await page.locator(`.update-project-tabs a[href="#/updates/${next.id}"]`).click()
      await page.locator(`.update-project-tabs a[href="#/updates/${next.id}"][aria-current]`).waitFor({ state: 'attached' })
      const older = page.locator('.release-changes:not([open])').first()
      if (await older.count()) {
        const summary = older.locator('summary')
        await summary.focus()
        await page.keyboard.press('Enter')
        const focused = page.locator('.release-changes:has(summary:focus)')
        assert.ok(await focused.locator('ul').isVisible())
        await page.keyboard.press('Space')
        assert.ok(await focused.locator('ul').isHidden())
      }
    }
    await page.locator('.updates-hero .back-button').click()
    await index.first().waitFor()

    for (const project of projects) {
      const entries = sortUpdates(read('changelogs/' + project.id).entries)
      await page.goto(base + '?lang=ko#/updates/' + project.id, { waitUntil: 'domcontentloaded' })
      for (const lang of ['ko', 'en']) {
        await page.locator('.language-select').selectOption(lang)
        const expected = entries.map(e => [e.version, ...(lang === 'ko' ? [e.title, e.summary] : [english[e.id].title, english[e.id].summary])])
        // Walk back in English to ensure language switching keeps the current page.
        const pages = Math.ceil(entries.length / 5)
        for (let step = 0; step < pages; step++) {
          const number = lang === 'ko' ? step + 1 : pages - step
          if (step) await pager.locator(lang === 'ko' ? '[rel=next]' : '[rel=prev]').click()
          await page.waitForFunction(rows => {
            const articles = document.querySelectorAll('.selected-update-project .project-update-timeline > li > article')
            return rows.length === articles.length && rows.every((row, i) =>
              ['code', 'h3', 'p'].every((selector, j) => articles[i].querySelector(selector)?.textContent === row[j]))
          }, expected.slice((number - 1) * 5, number * 5), { timeout: 10000 }).catch(() => {
            throw new Error('Release history mismatch: ' + [project.id, lang, width, number].join(' '))
          })
          assert.equal(await page.locator('.project-update-timeline .latest').count(), Number(number === 1))
          if (pages > 1) {
            assert.equal(await pager.locator('[aria-current]').innerText(), String(number))
            assert.ok(await pager.evaluate(el => el.scrollWidth <= el.clientWidth))
          } else assert.equal(await pager.count(), 0)
        }
      }
      await page.locator('.updates-hero .button.ghost').click()
      const picker = page.locator(project.webPatcher ? '#patch-version' : '#download-version')
      const versions = project.webPatcher?.versions || project.downloadVersions
      await picker.waitFor({ state: 'visible' })
      const trail = page.locator('.project-detail .breadcrumb')
      const checkTrail = async (name, home, catalog) => {
        assert.equal(await trail.getAttribute('aria-label'), name)
        assert.equal(await trail.getByRole('link', { name: home, exact: true }).getAttribute('href'), '#top')
        assert.equal(await trail.getByRole('link', { name: catalog, exact: true }).getAttribute('href'), '#projects')
        assert.equal(await trail.locator('[aria-current=page]').textContent(), await page.locator('main h1').textContent())
        assert.ok(await trail.evaluate(el => el.scrollWidth <= el.clientWidth))
      }
      await checkTrail('Breadcrumb', 'Home', 'All projects')
      const toc = page.locator('.detail-jump-links')
      const targets = await toc.locator('button').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-controls')))
      assert.deepEqual(targets, await page.locator('.detail-main > section[id]').evaluateAll(nodes => nodes.map(node => node.id)), project.id)
      if (project === projects[0]) {
        const progress = page.getByRole('progressbar', { name: 'Reading progress' })
        await progress.waitFor()
        await page.waitForFunction(() => document.querySelector('.reading-percent')?.textContent === '0%')
        assert.equal(await progress.getAttribute('aria-valuenow'), '0')
        const summary = toc.locator('summary')
        if (!await toc.locator('nav').isVisible()) await summary.press('Enter')
        await toc.getByRole('button', { name: 'Reports', exact: true }).press('Enter')
        await page.waitForFunction(() => document.querySelector('.detail-jump-links [aria-current="location"]')?.getAttribute('aria-controls') === 'reports')
        assert.ok(await page.locator('#report-title').evaluate(el => el === document.activeElement && el.getBoundingClientRect().top >= document.querySelector('.topbar').offsetHeight))
        const percent = Number(await progress.getAttribute('aria-valuenow'))
        assert.ok(percent > 0 && percent < 100)
        assert.equal(await toc.locator('.reading-percent').textContent(), percent + '%')
        assert.equal(await toc.locator('nav').isVisible(), width > 1024)
        if (width <= 1024) {
          await page.waitForFunction(() => {
            const reports = document.getElementById('reports')
            const offset = parseFloat(getComputedStyle(reports).scrollMarginTop) + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
            return Math.abs(reports.getBoundingClientRect().top - offset) < 2
          })
          await summary.click()
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          assert.equal(await toc.locator('[aria-current]').getAttribute('aria-controls'), 'reports')
          await summary.press('Escape')
        }
        await page.locator('.detail-main').evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
        await page.waitForFunction(() => document.querySelector('.reading-percent')?.textContent === '100%')
        assert.equal(await progress.getAttribute('aria-valuenow'), '100')

        // Start the return trip from mid-article, after the end-of-article check has settled.
        await page.evaluate(() => window.scrollTo({ top: window.scrollY / 2, behavior: 'instant' }))
        await page.locator('.back-to-top.is-floating').waitFor()
        const toTop = footer.getByRole('button', { name: 'Back to top' })
        const before = page.url()
        assert.ok(await toTop.evaluate(el => getComputedStyle(el).position === 'fixed' && el.offsetWidth >= 44))
        await toTop.press('Enter')
        await page.waitForFunction(() => window.scrollY === 0 && document.querySelector('.reading-percent')?.textContent === '0%' && !document.querySelector('.back-to-top.is-floating'))
        assert.equal(await header.locator('.brand:focus').count(), 1)
        assert.equal(page.url(), before)
      }
      assert.equal(await picker.inputValue(), project.version, project.id)
      assert.equal(await page.locator('.detail-facts dd').first().innerText(), getStatusLabel(project.status, (_, en) => en))
      const gallery = page.locator('#project-media')
      const shots = project.screenshots || []
      const videos = projectVideos(project)
      assert.equal(await gallery.count(), Number(!!(shots.length || videos.length)))
      const strip = gallery.locator('.gallery-strip')
      const thumbs = strip.getByRole('button')
      const offset = videos.length
      const stageHeight = () => gallery.locator('.gallery-stage').evaluate(el => el.clientHeight)
      const height = shots.length || videos.length ? await stageHeight() : 0
      if (shots.length || videos.length > 1) {
        assert.ok(await strip.evaluate(el => el.scrollWidth <= el.clientWidth))
        assert.equal(await thumbs.count(), shots.length + offset)
        for (const [i, video] of videos.entries()) {
          const film = gallery.locator('video')
          const poster = new URL(video.poster || shots[0].src, base).href
          if (i === 0) {
            assert.equal(await film.getAttribute('preload'), 'none')
            assert.equal(await film.evaluate(el => el.poster), poster)
            if (width === 390) {
              await film.dispatchEvent('play')
              assert.equal(await film.getAttribute('poster'), null)
            }
          }
          await thumbs.nth(i).press('Enter')
          assert.equal(await thumbs.nth(i).getAttribute('aria-pressed'), 'true')
          assert.equal(await strip.locator('[aria-pressed=true]').count(), 1)
          assert.ok(await film.isVisible())
          assert.equal(await thumbs.nth(i).locator('img').evaluate(img => img.src), poster)
          assert.equal(await film.getAttribute('poster'), null)
          assert.equal(await film.evaluate(el => el.currentTime), 0)
          assert.equal(await film.evaluate(el => el.src), new URL(video.src, base).href)
          assert.ok(await film.evaluate(el => el.controls && el.playsInline && el.paused && !el.autoplay))
          assert.equal(await film.getAttribute('preload'), 'metadata')
          assert.equal(await film.getAttribute('aria-label'), await gallery.locator('figcaption').innerText())
          assert.equal(await stageHeight(), height)
        }
      }
      if (shots.length) {
        for (const [i, shot] of shots.entries()) {
          const thumb = thumbs.nth(i + offset)
          await thumb.click()
          assert.equal(await thumb.getAttribute('aria-pressed'), 'true')
          assert.equal(await stageHeight(), height)
          assert.equal(await strip.locator('[aria-pressed=true]').count(), 1)
          if (shot.src) {
            const src = await gallery.locator('.gallery-stage img').evaluate(async img => { await img.decode(); return img.currentSrc })
            assert.equal(src, new URL(shot.src, base).href)
          }
        }
        if (videos.length) assert.ok(await gallery.locator('video').isHidden())
        const zoom = gallery.locator('.gallery-stage button')
        await zoom.click()
        const viewer = gallery.getByRole('dialog')
        await viewer.waitFor()
        if (shots.length > 1) {
          await page.keyboard.press('ArrowRight')
          assert.equal(await viewer.locator('img').getAttribute('src'), await thumbs.nth(offset).locator('img').getAttribute('src'))
          await viewer.getByRole('button', { name: 'Previous screenshot' }).click()
          assert.equal(await viewer.locator('img').getAttribute('src'), await thumbs.last().locator('img').getAttribute('src'))
        }
        await page.keyboard.press('Escape')
        await viewer.waitFor({ state: 'hidden' })
        assert.ok(await zoom.evaluate(el => el === document.activeElement))
        if (videos.length) {
          await thumbs.first().click()
          assert.ok(await gallery.locator('video').isVisible())
          assert.equal(await gallery.locator('video').getAttribute('preload'), 'metadata')
          assert.equal(await gallery.locator('video').evaluate(el => el.src), new URL(videos[0].src, base).href)
        }
      }
      if (project.webPatcher) {
        const guide = page.locator('.patch-guide')
        assert.equal(await guide.locator('video').count(), 0)
        await guide.locator('summary').click()
        const steps = guide.locator('button')
        const current = versions.find(item => item.version === project.version)
        for (const { patch } of current.variants || [current]) {
          assert.ok((await steps.nth(1).innerText()).includes(patch.size.toLocaleString('en-US')))
        }
        await steps.last().click()
        assert.equal(await steps.last().getAttribute('aria-current'), 'step')
        assert.equal(await page.locator('.patcher-step .primary').isDisabled(), true)
        await guide.locator('summary').click()
        await guide.locator('video').waitFor({ state: 'detached' })
      }
      assert.deepEqual(await picker.locator('option').evaluateAll(options => options.map(option => option.value).sort()),
        versions.map(v => v.version).sort(), project.id)
      if (versions.length > 1) await picker.selectOption(versions.at(-1).version)
      await picker.selectOption(project.version)
      const checkShare = async lang => {
        const trigger = page.locator('.share-trigger')
        const label = lang === 'ko' ? '프로젝트 공유' : 'Share project'
        const share = page.getByRole('dialog', { name: label, exact: true })
        const url = new URL('?lang=' + lang + '#/project/' + project.id, base).href
        const title = await page.locator('main h1').textContent()
        await trigger.press('Enter')
        await share.waitFor()
        assert.equal(await share.locator('input').inputValue(), url)
        assert.equal(await share.locator('.share-subject').textContent(), title)
        assert.ok(await share.evaluate(el => el.scrollWidth <= el.clientWidth))
        const mail = new URL(await share.locator('a[href^="mailto:"]').getAttribute('href'))
        const post = new URL(await share.locator('a[target="_blank"]').getAttribute('href'))
        assert.deepEqual([mail.searchParams.get('subject'), mail.searchParams.get('body')], [title, url])
        assert.deepEqual([post.searchParams.get('text'), post.searchParams.get('url')], [title, url])
        await page.keyboard.press('Escape')
        await share.waitFor({ state: 'hidden' })
        assert.ok(await trigger.evaluate(el => el === document.activeElement))
      }
      const checkReading = async lang => {
        const links = page.locator('#project-reading .journal-picks a')
        const ids = reading.topics[project.id]?.[lang]?.slice(0, 3) || []
        const cards = await links.evaluateAll(nodes => nodes.map(a => [a.href, a.querySelector('strong').textContent,
          a.querySelector('time').dateTime, a.clientWidth >= a.scrollWidth && a.offsetHeight >= 44]))
        assert.deepEqual(cards, ids.map(id => [`https://gimoxagros.tistory.com/${id}?lang=${lang}`,
          reading.posts[id].title, reading.posts[id].date, true]), project.id + ' reading links')
      }
      await checkReading('en')
      await checkShare('en')
      await page.locator('.language-select').selectOption('ko')
      assert.equal(await picker.inputValue(), project.version)
      await checkTrail('현재 위치', '홈', '프로젝트 목록')
      await checkReading('ko')
      await checkShare('ko')
      if (project === projects[0]) {
        const pin = page.locator('.page-bookmark')
        await pin.click()
        assert.equal(await pin.getAttribute('aria-pressed'), 'true')
        await shelfButton.click()
        await shelf.locator('.shelf-tabs button').last().click()
        await shelf.locator('.shelf-pin').click()
        await page.keyboard.press('Escape')
        assert.equal(await pin.getAttribute('aria-pressed'), 'false')
        const settings = page.getByRole('button', { name: '읽기 설정' })
        await settings.click()
        const size = page.getByRole('radiogroup', { name: '본문 글자 크기' })
        const font = () => page.locator('.lead-description').evaluate(p => parseFloat(getComputedStyle(p).fontSize))
        const initial = await font()
        await size.getByRole('radio', { name: '기본' }).press('ArrowRight')
        assert.ok(await font() > initial)
        await size.getByRole('radio', { name: '더 크게' }).check()
        assert.ok(await font() >= initial + 4)
        const measure = () => page.locator('.lead-description').evaluate(p => ({
          width: p.getBoundingClientRect().width,
          leading: parseFloat(getComputedStyle(p).lineHeight),
        }))
        const enlarged = await measure()
        await page.getByRole('radiogroup', { name: '줄 간격' }).getByRole('radio', { name: '넓게' }).check()
        await page.getByRole('radiogroup', { name: '본문 너비' }).getByRole('radio', { name: '좁게' }).check()
        await page.getByRole('button', { name: '완료', exact: true }).click()
        const adjusted = await measure()
        assert.ok(adjusted.width < enlarged.width && adjusted.leading > enlarged.leading)
        await settings.click()
        await page.getByRole('button', { name: '기본값 복원' }).click()
        assert.equal(await page.locator('.reading-panel [value=default]:checked').count(), 3)
        assert.equal(await font(), initial)
        await settings.press('Escape')
        assert.equal(await settings.getAttribute('aria-expanded'), 'false')
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), project.id + ' overflow')
      if (project === projects[0]) {
        await trail.getByRole('link', { name: '프로젝트 목록' }).press('Enter')
        await page.locator('#projects').waitFor()
        assert.equal(new URL(page.url()).hash, '#projects')
        await page.goBack()
        await trail.getByRole('link', { name: '홈' }).click()
        await page.locator('#top').waitFor()
        assert.equal(new URL(page.url()).hash, '#top')
      }
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width + 'px: KO/EN release histories and selectors passed for ' + projects.length + ' projects')
  }
} finally {
  await browser?.close()
  await server?.close()
}
