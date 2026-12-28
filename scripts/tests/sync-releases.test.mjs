import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { updateProject } from '../sync-releases.mjs'
import { releaseCopy } from '../release-copy.mjs'
import { patchInfo, verifiedAsset } from '../release-assets.mjs'

const json = path => JSON.parse(readFileSync('src/data/' + path + '.json', 'utf8'))
const project = () => json('projects').find(p => p.id === 'gameyob')
const release = (version, day, prerelease = false) => ({
  tag_name: version, published_at: '2027-01-' + day + 'T01:00:00Z', prerelease,
  html_url: project().repository + '/releases/tag/' + version,
  body: 'Fixes the sound timing on DS.\n## 한국어\nDS에서 소리 재생 타이밍을 고쳤습니다.', assets: [{ name: 'release.zip' }],
})
const context = () => ({
  english: {}, strings: {}, files: new Map(),
  packages: async (p, r) => r.assets.map(a => ({ label: a.name, filename: a.name, size: '10 bytes',
    sha256: 'a'.repeat(64), url: p.repository + '/releases/download/' + r.tag_name + '/' + a.name })),
})

test('a daily batch fills gaps, preserves existing links and keeps the stable default for a newer preview', async () => {
  const p = project(), ctx = context()
  const log = json('changelogs/gameyob').entries
  const original = structuredClone(log)
  const releases = [release('v3-rc', '05', true), release('v2', '04'), release('v1', '03')]
  assert.ok(await updateProject(p, log, releases, 'v2', ctx))
  assert.deepEqual(log.slice(3), original)
  assert.equal(log[0].status, 'prerelease')
  assert.equal(p.version, 'v2')
  assert.equal(p.downloadVersions[0].releasePolicy, 'pinned-prerelease')
  assert.equal(ctx.english[log[0].id].summary, 'Fixes the sound timing on DS.')
  assert.match(log[0].summary, /고쳤습니다/)
  assert.equal(await updateProject(p, log, releases, 'v2', ctx), false)
  const promoted = { ...releases[0], prerelease: false }
  await updateProject(p, log, [promoted], promoted.tag_name, ctx)
  assert.equal(p.version, promoted.tag_name)
  assert.equal(log.filter(e => e.version === promoted.tag_name).length, 1)
  assert.equal(p.downloadVersions[0].releasePolicy, 'pinned')
})

test('source-only release preserves the last verified download and a later binary restores tracking', async () => {
  const p = project(), entries = [], ctx = context(), previous = p.version
  await updateProject(p, entries, [{ ...release('v2', '04'), assets: [] }], 'v2', ctx)
  assert.equal(p.version, previous)
  assert.equal(p.releasePolicy, 'pinned')
  assert.equal(entries[0].sourceOnly, true)
  await updateProject(p, entries, [release('v3', '05')], 'v3', ctx)
  assert.equal(p.version, 'v3')
  assert.equal(p.releasePolicy, 'latest-stable')
})

test('single-language notes are translated once and language and source are identified', () => {
  for (const [source, pair] of [['Fixed the flickering background.', 'en_ko'], ['배경 타일이 깜박이던 문제를 고쳤습니다.', 'ko_en']]) {
    const notes = releaseCopy({ body: source, tag_name: 'v2' }, (lines, direction) => {
      assert.equal(direction, pair)
      assert.deepEqual(lines, [source])
      return [direction === 'en_ko' ? '화면을 수정했습니다.' : 'Fixed the display.']
    })
    assert.equal(notes[pair.slice(0, 2)].summary, source)
    assert.match(notes[pair.slice(3)].summary, /자동 번역|Machine translation/)
  }
})

test('invalid tags, unexpected asset destinations and corrupted patches are rejected', async () => {
  await assert.rejects(updateProject(project(), [], [release('../escape', '05')], 'v2', context()), /invalid release tag/)
  await assert.rejects(verifiedAsset(project(), release('v2', '05'), { name: 'a.zip', browser_download_url: 'https://example.org/a.zip' }), /invalid release asset/)
  const patch = json('projects').find(p => p.id === 'gba-narikiri2-kor').webPatcher.versions[0]
  const bytes = readFileSync('public/' + patch.patch.path)
  assert.equal(patchInfo(bytes).target, patch.output.size)
  bytes[9] ^= 1
  assert.throws(() => patchInfo(bytes), /checksum/)
})

test('adding releases preserves the order of retired and public entries on the same date', async () => {
  const p = project()
  const old = p.version
  const entries = [{ version: 'old-rc', date: '2026-01-01' }, { version: p.version, date: '2026-01-01' }]
  await updateProject(p, entries, [release('v3', '05'), release('v2', '05'), release(p.version, '01')], 'v3', context())
  assert.deepEqual(entries.map(e => e.version), ['v3', 'v2', 'old-rc', old])
})

test('Narikiri 2 retains archived preview notes without restoring retired patch choices', async () => {
  const p = json('projects').find(p => p.id === 'gba-narikiri2-kor')
  const entries = json('changelogs/' + p.id).entries
  const retired = entries.filter(e => /^v1\.1[a-g]$/.test(e.version))
  const stable = entries.find(e => e.version === 'v1.2')
  for (const entry of retired) {
    assert.equal(entry.status, 'prerelease')
    assert.equal(entry.releaseUrl, p.repository + '/blob/main/docs/V12_PACKAGE.md#' + entry.version.replace('.', ''))
    assert.ok(stable.changes.some(line => line.startsWith(entry.version)))
  }
  const previews = [...new Set(retired.map(e => e.version))].map(tag_name => ({
    tag_name, prerelease: true, published_at: '2026-12-23', html_url: p.repository + '/releases/tag/' + tag_name,
  }))
  assert.equal(previews.length, 7)
  assert.equal(await updateProject(p, entries, previews, p.version, context()), false)
  assert.ok(p.webPatcher.versions.every(v => !/^v1\.1[a-g]$/.test(v.version)))
})

test('promotion of the last preview switches the primary channel to stable', async () => {
  const p = project(), entries = [], ctx = context()
  p.releasePolicy = 'latest-prerelease'
  const preview = release('v1', '04', true)
  await updateProject(p, entries, [preview], null, ctx)
  const stable = { ...preview, prerelease: false }
  await updateProject(p, entries, [stable], stable.tag_name, ctx)
  assert.equal(p.releasePolicy, 'latest-stable')
  assert.equal(p.version, stable.tag_name)
  assert.equal(entries.length, 1)
  assert.equal(entries[0].status, 'release')
})
