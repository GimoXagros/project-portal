import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { translate } from './src/utils/translate.js'
import { sortUpdates } from './src/utils/dates.js'

// Keep search and the latest update on the home page without shipping the archives.
const catalog = {
  name: 'portal-catalog',
  // Tistory reads the same editorial picks as the project detail page.
  generateBundle() {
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
