import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readPosts, syncNotes } from '../sync-dev-notes.mjs'

const blog = 'https://gimoxagros.tistory.com'
const releaseUrl = 'https://github.com/GimoXagros/GameYob/releases/tag/v0.5.14'
const post = (id, tags = [], links = [releaseUrl], category = '개발 기록') => `<item>
  <title>${tags.length ? 'Development notes' : '개발 기록'}</title><link>${blog}/${id}</link>
  <description>${links.map(link => `&lt;a href=&quot;${link}&quot;&gt;`).join('')}</description>
  ${[category, ...tags].map(tag => `<category>${tag}</category>`).join('')}
</item>`
const feed = (...items) => readPosts('<rss><channel>' + items.join('') + '</channel></rss>')

test('matches exact releases, handles delayed translations and survives repeated sync', () => {
  const entries = [{ releaseUrl }, { releaseUrl: releaseUrl + '0' }]
  syncNotes(entries, feed(post(62)))
  assert.deepEqual(entries[0], { releaseUrl, devNoteUrl: blog + '/62' })
  const translations = feed(post(80, ['en-of-62']))
  syncNotes(entries, translations)
  syncNotes(entries, translations)
  assert.deepEqual(entries, [{ releaseUrl, devNoteUrl: blog + '/62', devNoteEnUrl: blog + '/80' }, { releaseUrl: releaseUrl + '0' }])
})

test('ignores unrelated, unsafe or ambiguous posts and keeps manually assigned links', () => {
  for (const posts of [
    feed(post(62), post(64)), feed(post(62, [], [releaseUrl, releaseUrl + '0'])),
    feed(post(62, [], [releaseUrl], '공지')), feed(post(62).replace(blog, 'https://example.org')),
    feed(post(63, ['en-of-62'])), feed(post(63, ['en-of-62', 'en-of-42'])),
  ]) {
    const entry = { releaseUrl }
    syncNotes([entry], posts)
    assert.deepEqual(entry, { releaseUrl })
  }
  const old = { releaseUrl, devNoteUrl: blog + '/5', devNoteEnUrl: blog + '/9' }
  const entry = { ...old }
  syncNotes([entry], feed(post(62), post(63, ['en-of-5'])))
  assert.deepEqual(entry, old)
  assert.throws(() => readPosts('<html>error</html>'), /Incomplete/)
})

test('rejects duplicate translations, conflicting versions and duplicate releases', () => {
  const entry = { releaseUrl, devNoteUrl: blog + '/62' }
  syncNotes([entry], feed(post(63, ['en-of-62']), post(64, ['en-of-62'])))
  syncNotes([entry], feed(post(65, ['en-of-62'], [releaseUrl + '0'])))
  assert.equal(entry.devNoteEnUrl, undefined)
  const entries = [{ releaseUrl }, { releaseUrl }]
  syncNotes(entries, feed(post(62)))
  assert.ok(entries.every(e => !e.devNoteUrl))
})

test('a tagged translation can arrive after a standalone article has left the feed', () => {
  const article = { devNoteUrl: blog + '/19' }
  const release = { releaseUrl }
  syncNotes([release, article], feed(post(81, ['en-of-19'])))
  assert.equal(article.devNoteEnUrl, blog + '/81')
  assert.deepEqual(release, { releaseUrl })
})
