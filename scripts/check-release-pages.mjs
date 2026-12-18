import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { sortUpdates } from '../src/utils/dates.js'

const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)))
const projects = read('projects')
const english = read('releaseNotes.en')
const live = process.argv.includes('--live')
const server = live ? null : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = live ? 'https://gimoxagros.github.io/project-portal/' : server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // Keep the checks isolated from GitHub issues, video embeds and analytics.
    await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort())
    for (const project of projects) {
      const entries = sortUpdates(read('changelogs/' + project.id).entries)
      await page.goto(base + '?lang=ko#/updates/' + project.id, { waitUntil: 'domcontentloaded' })
      for (const lang of ['ko', 'en']) {
        await page.locator('.language-select').selectOption(lang)
        const expected = entries.map(e => [e.version, ...(lang === 'ko' ? [e.title, e.summary] : [english[e.id].title, english[e.id].summary])])
        await page.waitForFunction(rows => {
          const articles = document.querySelectorAll('.selected-update-project .project-update-timeline > li > article')
          return rows.length === articles.length && rows.every((row, i) =>
            ['code', 'h3', 'p'].every((selector, j) => articles[i].querySelector(selector)?.textContent === row[j]))
        }, expected, { timeout: 10000 }).catch(() => { throw new Error('Release history mismatch: ' + [project.id, lang, width].join(' ')) })
      }
      await page.locator('.updates-hero .button.ghost').click()
      const picker = page.locator(project.webPatcher ? '#patch-version' : '#download-version')
      const versions = project.webPatcher?.versions || project.downloadVersions
      await picker.waitFor({ state: 'visible' })
      assert.equal(await picker.inputValue(), project.version, project.id)
      assert.deepEqual(await picker.locator('option').evaluateAll(options => options.map(option => option.value).sort()),
        versions.map(v => v.version).sort(), project.id)
      if (versions.length > 1) await picker.selectOption(versions.at(-1).version)
      await picker.selectOption(project.version)
      await page.locator('.language-select').selectOption('ko')
      assert.equal(await picker.inputValue(), project.version)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), project.id + ' overflow')
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width + 'px: KO/EN release histories and selectors passed for ' + projects.length + ' projects')
  }
} finally {
  await browser?.close()
  await server?.close()
}
