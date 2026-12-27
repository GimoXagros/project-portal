import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { releaseIdentity } from './release-utils.mjs'
import { fetchRelease, projectReleases } from './verify-releases.mjs'
import { patchVersion, verifiedAsset } from './release-assets.mjs'
import { releaseCopy } from './release-copy.mjs'

const read = name => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const metadata = r => ({ version: r.tag_name, releaseDate: r.published_at.slice(0, 10), releaseUrl: r.html_url })
const pin = '사용자가 선택할 수 있는 공개 릴리스 기록'
const sourcePin = 'Latest release has no selectable assets'

async function downloads(project, release) {
  const result = []
  for (const asset of release.assets) {
    if (!/\.(zip|nds)$/i.test(asset.name)) continue
    const { item } = await verifiedAsset(project, release, asset)
    const label = /\.nds$/i.test(item.filename) ? (/dsi/i.test(item.filename) ? 'Nintendo DSi' : 'Nintendo DS') : item.filename
    result.push({ label, ...item, size: item.size + ' bytes' })
  }
  if (!result.length && release.assets.length) throw new Error(project.id + ': unsupported package format')
  return result
}

export async function updateProject(project, entries, releases, latest, context) {
  const { english, strings, files, rehearse, copy = releaseCopy, packages = downloads } = context
  const patcher = project.webPatcher
  const versions = patcher?.versions || project.downloadVersions
  const isPinned = project.releasePolicy?.startsWith('pinned') && project.pinReason !== sourcePin
  const primaryPreview = project.releasePolicy === 'latest-prerelease'
  const preview = primaryPreview ? releases.find(r => r.prerelease) : null
  const switchToStable = primaryPreview && !preview && Boolean(latest)
  if (switchToStable) project.releasePolicy = 'latest-stable'
  const preferred = preview?.tag_name ?? latest
  const before = project.version
  let changed = switchToStable
  // Insert older backfills first. Stable sorting preserves manually ordered same-day history,
  // including entries whose original GitHub Release has since been retired.
  for (const r of [...releases].reverse()) {
    const fields = metadata(r)
    const tag = fields.version
    const existing = entries.find(e => e.version === tag)
    const status = r.prerelease ? 'prerelease' : 'release'
    const promote = existing?.status === 'prerelease' && !r.prerelease && existing.releaseUrl === r.html_url
    if (existing && !promote && !(rehearse && tag === before)) continue
    releaseIdentity({ repository: project.repository, ...fields })
    if (tag.includes('..')) throw new Error('Unsafe tag')
    const id = existing?.id || project.id + '-' + tag.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    if (!existing && Object.hasOwn(english, id)) throw new Error('Duplicate release id: ' + id)
    const { ko, en } = copy(r)
    const entry = { id, version: tag, date: fields.releaseDate, ...ko, releaseUrl: r.html_url, status }
    if (!patcher && !r.assets.length) entry.sourceOnly = true
    if (existing) Object.assign(existing, entry)
    else entries.unshift(entry)
    english[id] = en
    const record = { ...fields, summary: ko.summary }
    if (patcher) {
      Object.assign(record, { title: ko.title, prerelease: r.prerelease }, await patchVersion(project, r, files))
      strings[ko.title] = en.title
    } else {
      const assets = await packages(project, r)
      if (assets.length) Object.assign(record, { releasePolicy: r.prerelease ? 'pinned-prerelease' : 'pinned', pinReason: pin, downloads: assets })
    }
    if (patcher || record.downloads) {
      strings[ko.summary] = en.summary
      const index = versions.findIndex(v => v.version === tag)
      if (index >= 0) versions.splice(index, 1)
      versions.unshift(record)
    }
    console.log(project.id, tag, status)
    changed = true
  }

  if (!changed && (isPinned || preferred === before || project.pinReason === sourcePin && !versions.some(v => v.version === preferred))) return false
  versions.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  entries.sort((a, b) => b.date.localeCompare(a.date))
  project.lastUpdated = entries[0].date
  const current = versions.find(v => v.version === preferred)
  if (!isPinned && !current) {
    if (patcher || !releases.some(r => r.tag_name === preferred && !r.assets.length)) throw new Error('Missing primary release')
    project.releasePolicy = 'pinned'
    project.pinReason = sourcePin
  } else if (!isPinned && (before !== preferred || rehearse || switchToStable || project.pinReason === sourcePin)) {
    if (project.pinReason === sourcePin) {
      delete project.pinReason
      project.releasePolicy = 'latest-stable'
    }
    Object.assign(project, metadata(releases.find(r => r.tag_name === preferred)))
    if (project.titleOriginal?.includes(before)) project.titleOriginal = project.titleOriginal.replace(before, preferred)
    if (project.id === 'gbarunner3') project.titleOriginal = 'GBARunner3 Custom ' + preferred.replace(/^custom-/, '') + ' (Stable)'
    if (patcher) {
      patcher.defaultVersion = preferred
      if (!project.hashes?.some(h => h.value === current.output.sha256)) {
        const label = preferred + ' 결과 SHA-256'
        strings[label] = preferred + ' output SHA-256'
        project.hashes = [...(project.hashes || []), { label, value: current.output.sha256 }]
      }
    } else {
      project.downloads = current.downloads
      project.downloadUrl = ''
      if (project.id === 'gbarunner3') project.hashes = []
    }
  }
  return true
}

async function main() {
  const projects = read('projects'), strings = read('content.en'), english = read('releaseNotes.en')
  const files = new Map()
  const rehearse = process.argv.includes('--rehearse')
  if (rehearse && process.env.REHEARSE !== 'true') throw new Error('Use the isolated workflow rehearsal')
  const stage = (name, value) => files.set('src/data/' + name + '.json', JSON.stringify(value, null, 2) + '\n')
  const get = url => fetchRelease(url, process.env.GITHUB_TOKEN)
  const updated = new Set()
  for (const project of projects) {
    const { releases, latest, status } = await projectReleases(project, get)
    if (project.status !== status) {
      console.log(project.id, project.status, '->', status)
      project.status = status
      updated.add(project.id)
    }
    if (!releases.length) continue
    releases.sort((a, b) => b.published_at.localeCompare(a.published_at))
    const key = 'changelogs/' + project.id
    const log = read(key)
    if (await updateProject(project, log.entries, releases, latest, { english, strings, files, rehearse })) {
      stage(key, log)
      updated.add(project.id)
    }
  }
  console.log('Updated projects:', updated.size)
  if (!updated.size) return
  stage('projects', projects)
  stage('releaseNotes.en', english)
  stage('content.en', strings)
  for (const [path, contents] of files) {
    if (path.startsWith('public/') && existsSync(path) && !readFileSync(path).equals(contents)) throw new Error('Patch replacement requires review')
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, contents)
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main()
