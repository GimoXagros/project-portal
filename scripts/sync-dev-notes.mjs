import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { get } from 'node:https'
import { text } from 'node:stream/consumers'
import { setTimeout as wait } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const blog = 'https://gimoxagros.tistory.com'

// Tistory exposes the post category and translation tags as RSS <category> elements.
export function readPosts(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
  if (!items.length || !xml.includes('</rss>')) throw new Error('Incomplete Tistory feed')
  const posts = []
  for (const [, item] of items) {
    const id = item.match(/<link>https:\/\/gimoxagros\.tistory\.com\/([1-9]\d*)<\/link>/)?.[1]
    const categories = [...item.matchAll(/<category>([^<]+)<\/category>/g)].map(m => m[1])
    if (!id || categories[0] !== '개발 기록') continue
    const tags = categories.filter(tag => tag.startsWith('en-of-'))
    const original = tags[0]?.match(/^en-of-([1-9]\d*)$/)?.[1]
    if (tags.length && (!original || tags.length !== 1 || original === id)) continue
    const title = item.match(/<title>(.*?)<\/title>/)?.[1] || ''
    const body = (item.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '').replaceAll('&quot;', '"')
    const releases = new Set([...body.matchAll(/\bhref=["'](https:\/\/github\.com\/GimoXagros\/[\w.-]+\/releases\/tag\/[\w.-]+)\/?(?:[?#][^"']*)?["']/gi)].map(m => m[1]))
    posts.push({ url: blog + '/' + id, original: original && blog + '/' + original, title, releases })
  }
  return posts
}

export function syncNotes(entries, posts) {
  const originals = posts.filter(p => !p.original && /[가-힣]/.test(p.title) && p.releases.size === 1)
  for (const entry of entries) {
    if (!entry.devNoteUrl && !entry.devNoteEnUrl) {
      const candidates = originals.filter(p => p.releases.has(entry.releaseUrl))
      if (candidates.length !== 1 || entries.filter(e => e.releaseUrl === entry.releaseUrl).length !== 1) continue
      if (entries.some(e => e.devNoteUrl === candidates[0].url || e.devNoteEnUrl === candidates[0].url)) continue
      entry.devNoteUrl = candidates[0].url
    }
    if (!entry.devNoteUrl || entry.devNoteEnUrl) continue
    // An older original can already be in the changelog even after it leaves the feed.
    const translations = posts.filter(p => p.original === entry.devNoteUrl)
    if (translations.length !== 1) continue
    const en = translations[0]
    if (entry.releaseUrl && en.releases.size && !en.releases.has(entry.releaseUrl)) continue
    if (entries.some(e => e.devNoteUrl === en.url)) continue
    entry.devNoteEnUrl = en.url
  }
}

function requestFeed() {
  // Use one deadline for connection and body instead of fetch's separate 10s connect limit.
  return new Promise((resolve, reject) => {
    get(blog + '/rss', { signal: AbortSignal.timeout(25_000) }, resolve).on('error', reject)
  })
}

export async function fetchPosts(request = requestFeed, sleep = wait) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await request()
      const status = response.statusCode
      if (status === 200) return readPosts(await text(response))
      response.destroy()
      throw Object.assign(new Error('Tistory RSS HTTP ' + status), { status })
    } catch (error) {
      const transient = ['ABORT_ERR', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN', 'ECONNREFUSED', 'ERR_STREAM_PREMATURE_CLOSE'].includes(error.code)
        || error.status === 408 || error.status >= 500
      if (!transient || attempt >= 3) throw error
      console.warn(`Tistory RSS attempt ${attempt}/3 failed (${error.code || error.status}), retrying`)
      await sleep(attempt * 2000)
    }
  }
}

async function main() {
  const posts = await fetchPosts()
  console.log('Public development posts in feed:', posts.length)
  const dir = new URL('../src/data/changelogs/', import.meta.url)
  const logs = readdirSync(dir).filter(name => name.endsWith('.json')).map(name => {
    const file = new URL(name, dir)
    const data = JSON.parse(readFileSync(file, 'utf8'))
    return { file, data, before: JSON.stringify(data) }
  })
  const notesFile = new URL('../relatedNotes.json', dir)
  const notes = JSON.parse(readFileSync(notesFile, 'utf8'))
  const beforeNotes = JSON.stringify(notes)
  syncNotes([...logs.flatMap(log => log.data.entries), ...Object.values(notes).flat()], posts)
  if (JSON.stringify(notes) !== beforeNotes) {
    console.log('Updated related development notes')
    writeFileSync(notesFile, JSON.stringify(notes, null, 2) + '\n')
  }
  for (const { file, data, before } of logs) {
    if (JSON.stringify(data) === before) continue
    console.log('Updated', data.projectId)
    writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
