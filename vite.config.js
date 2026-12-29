import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { translate } from './src/utils/translate.js'
import { releasePageSize, sortUpdates } from './src/utils/dates.js'

// Public titles only. The two sites load this index on the first search.
function finderIndex() {
  const read = name => JSON.parse(readFileSync(resolve('src/data', name), 'utf8'))
  const names = read('content.en.json')
  const english = read('releaseNotes.en.json')
  const projects = read('projects.json').map(({ id, title, version, tags, platform }) => ({
    id, ko: title, en: translate(title, names), version,
    keywords: [...new Set([...tags, ...translate(tags, names), ...platform])].join(' '),
  }))
  const updates = readdirSync('src/data/changelogs').filter(file => file.endsWith('.json')).flatMap(file => {
    const log = read('changelogs/' + file)
    return sortUpdates(log.entries).map(({ id, version, date, title }, index) => ({
      project: log.projectId, version, date, ko: title, en: english[id]?.title || title,
      page: Math.floor(index / releasePageSize) + 1,
    }))
  }).sort((a, b) => b.date.localeCompare(a.date))
  const { topics, posts } = read('reading.json')
  const notes = Object.entries(posts).reverse().map(([id, { title, date }]) => {
    const topic = Object.values(topics).find(item => item.en.includes(+id) || item.ko.includes(+id))
    return { id, title, date, lang: topic.en.includes(+id) ? 'en' : 'ko',
      projects: projects.filter(p => topics[p.id]?.articles.includes(+id)).map(p => p.id) }
  })
  return JSON.stringify({ projects, updates, notes })
}

// Keep search and the latest update on the home page without shipping the archives.
const catalog = {
  name: 'portal-catalog',
  // Tistory reads the same editorial picks as the project detail page.
  configureServer(server) {
    server.middlewares.use('/journal/finder.json', (_, response) => {
      response.setHeader('Content-Type', 'application/json')
      response.end(finderIndex())
    })
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'journal/finder.json', source: finderIndex() })
    this.emitFile({ type: 'asset', fileName: 'journal/shelf.js', source: readFileSync('src/utils/readingShelf.js') })
    this.emitFile({ type: 'asset', fileName: 'journal/reading.json', source: readFileSync('src/data/reading.json') })
  },
  resolveId(id) {
    if (id === 'virtual:catalog') return '\0virtual:catalog'
  },
  load(id) {
    if (id !== '\0virtual:catalog') return
    const read = (name) => {
      const path = resolve('src/data', name)
      this.addWatchFile(path)
      return JSON.parse(readFileSync(path, 'utf8'))
    }
    const fields = [
      'id', 'title', 'titleOriginal', 'subtitle', 'description', 'platform', 'tags',
      'type', 'status', 'version', 'featured', 'branding', 'lastUpdated', 'repository', 'reportRepository',
    ]
    const projects = read('projects.json').map(project => {
      const card = Object.fromEntries(fields.map(key => [key, project[key]]))
      if (project.prerelease) card.prerelease = { version: project.prerelease.version }
      return card
    })
    const translations = read('releaseNotes.en.json')
    const latest = []
    for (const file of readdirSync('src/data/changelogs').filter(name => name.endsWith('.json'))) {
      const log = read(`changelogs/${file}`)
      const entry = sortUpdates(log.entries)[0]
      if (!entry) continue
      const { id, date, version, status, title, summary, devNoteUrl, devNoteEnUrl, gameplayNotes } = entry
      const english = translations[id]
      latest.push({
        projectId: log.projectId, projectTitle: log.displayName,
        id, date, version, status, title, summary, devNoteUrl, devNoteEnUrl, gameplayNotes,
        english: english && { title: english.title, summary: english.summary },
      })
    }
    const catalog = { projects, site: read('site.json'), faq: read('faq.json') }
    const englishCatalog = translate(catalog, read('content.en.json'))
    return `
      export const catalog = ${JSON.stringify(catalog)}
      export const englishCatalog = ${JSON.stringify(englishCatalog)}
      export const latest = ${JSON.stringify(latest)}
    `
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), catalog],
})
