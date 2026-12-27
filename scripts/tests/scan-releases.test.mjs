import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projectReleases, publicReleases } from '../verify-releases.mjs'
import { differences } from '../scan-releases.mjs'

const asset = { name: 'build.zip', size: 9, browser_download_url: 'https://example.org/build.zip', digest: 'sha256:' + 'a'.repeat(64) }
const release = { tag_name: 'v2', html_url: 'https://example.org/v2', published_at: '2026-01-02T00:00:00Z', draft: false, prerelease: false, assets: [asset] }
const record = { version: 'v2', releaseDate: '2026-01-02', releaseUrl: release.html_url,
  downloads: [{ filename: asset.name, url: asset.browser_download_url, size: '9 bytes', sha256: 'a'.repeat(64) }] }
const project = { id: 'example', version: 'v2', downloadVersions: [record] }
const notes = [{ id: 'second', version: 'v2', releaseUrl: release.html_url, changes: ['수정'] }]
const english = { second: { title: 'Update', summary: 'Changes', changes: ['Fix'] } }
const scan = (releases, overrides = {}, latest = 'v2') => differences({ ...project, ...overrides }, notes, english, releases, latest).map(i => i.reason)

test('unchanged releases are quiet, but missing translations and replaced assets are detected', () => {
  assert.deepEqual(scan([release]), [])
  assert.equal(differences(project, notes, {}, [release], 'v2')[0].reason, 'english')
  assert.deepEqual(scan([{ ...release, assets: [{ ...asset, digest: 'sha256:' + 'b'.repeat(64) }] }]), ['asset: build.zip'])
  assert.deepEqual(scan([]), ['missing-upstream'])
})

test('backfills, source-only records and prereleases are found even when latest is unchanged', () => {
  const older = { ...release, tag_name: 'v1', assets: [] }
  const next = { ...release, tag_name: 'v3', prerelease: true }
  assert.deepEqual(scan([next, release, older]), ['new-release', 'downloads', 'new-release'])
  assert.deepEqual(scan([release, { ...next, prerelease: false }], {}, 'v3'), ['latest-stable', 'new-release', 'downloads'])
  assert.ok(scan([next, release], { releasePolicy: 'latest-prerelease' }).includes('latest-prerelease'))
  assert.ok(scan([{ ...release, prerelease: true }]).includes('release-link-or-channel'))
})

test('patches require web patcher records, never direct downloads', () => {
  const patch = { webPatcher: { versions: [] } }
  assert.deepEqual(scan([release], patch), ['web-patch'])
  patch.webPatcher.versions.push({ ...record, variants: [{ patch: { ...record.downloads[0], size: 9 } }] })
  assert.deepEqual(scan([release], patch), [])
})

test('paging ignores drafts and rejects partial scans, repeated tags and malformed lists', async () => {
  const page = Array.from({ length: 100 }, (_, i) => ({ ...release, tag_name: 'old-' + i, draft: i === 0 }))
  const list = await publicReleases('url', async url => url.endsWith('&page=2') ? [release] : page)
  assert.equal(list.length, 100)
  assert.equal(list.at(-1).tag_name, 'v2')
  await assert.rejects(publicReleases('url', async () => page), /repeated/)
  await assert.rejects(publicReleases('url', async () => ({})), /Invalid/)
  await assert.rejects(publicReleases('url', async url => {
    if (url.endsWith('&page=2')) throw new Error('rate limit')
    return page
  }), /rate limit/)
})

test('repository status uses all public releases independently of version selection', async () => {
  const repo = { repository: 'https://github.com/owner/repo' }
  const preview = { ...release, tag_name: 'v3', prerelease: true }
  const snapshot = (rows, archived = false, selection = {}) => projectReleases({ ...repo, ...selection }, async url => {
    if (url.endsWith('/repo')) return { archived }
    if (url.endsWith('/latest')) {
      assert.ok(rows.includes(release))
      return release
    }
    return rows
  })
  assert.equal((await snapshot([{ ...release, draft: true }])).status, 'work-in-progress')
  assert.equal((await snapshot([preview])).status, 'beta')
  assert.equal((await snapshot([preview, release])).status, 'released')
  assert.equal((await snapshot([preview, release], false, { releasePolicy: 'latest-prerelease' })).status, 'released')
  assert.equal((await snapshot([release], true)).status, 'archived')
  assert.equal((await snapshot([release])).status, 'released')
  await assert.rejects(snapshot([], null), /invalid repository metadata/)
})
