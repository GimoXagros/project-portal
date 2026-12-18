import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { downloadItems, releasePolicy, repositoryParts } from './release-utils.mjs'
import { fetchRelease, publicReleases } from './verify-releases.mjs'

const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8'))

export function differences(project, entries, english, releases, latestStable) {
  const findings = []
  const policy = releasePolicy(project)
  const preview = releases.filter(r => r.prerelease).sort((a, b) => b.published_at.localeCompare(a.published_at))[0]
  const versions = project.webPatcher?.versions || project.downloadVersions || []
  const report = (version, reason) => findings.push({ project: project.id, version, reason })
  if (policy === 'latest-stable' && project.version !== latestStable) report(latestStable, 'latest-stable')
  const target = policy === 'latest-prerelease' ? project : project.prerelease
  if (target?.releasePolicy === 'latest-prerelease' && target.version !== preview?.tag_name) {
    report(preview?.tag_name || target.version, 'latest-prerelease')
  }

  for (const r of releases) {
    const tag = r.tag_name
    const notes = entries.filter(e => e.version === tag)
    // Retained source-only save tool. This is not a game patch.
    const archived = project.id === 'gba-narikiri2-kor' && tag === 'v0.5'
    const note = notes.find(e => archived || (e.releaseUrl === r.html_url && (e.status === 'prerelease') === r.prerelease))
    if (!note) report(tag, notes.length ? 'release-link-or-channel' : 'new-release')
    else {
      const en = english[note.id]
      if (!en?.title?.trim() || !en.summary?.trim() || en.changes?.length !== note.changes.length ||
          en.changes.some(line => !line.trim())) report(tag, 'english')
    }
    if (archived) continue
    const record = versions.find(v => v.version === tag)
    if (!record) {
      if (project.webPatcher || r.assets.length) report(tag, project.webPatcher ? 'web-patch' : 'downloads')
      continue
    }
    if (record.releaseDate !== r.published_at.slice(0, 10) || record.releaseUrl !== r.html_url ||
        Boolean(record.prerelease || record.releasePolicy === 'pinned-prerelease') !== r.prerelease) report(tag, 'version-metadata')
    const files = project.webPatcher ? (record.variants || [record]).map(v => v.patch) : downloadItems(record)
    for (const file of files) {
      const asset = r.assets.find(a => a.name === file.filename)
      if (!asset || asset.browser_download_url !== file.url || asset.size !== Number.parseInt(file.size, 10) ||
          (asset.digest && asset.digest.toLowerCase() !== 'sha256:' + file.sha256.toLowerCase())) report(tag, 'asset: ' + file.filename)
    }
  }
  for (const record of versions) {
    if (!releases.some(r => r.tag_name === record.version)) report(record.version, 'missing-upstream')
  }
  return findings
}

async function main() {
  const projects = read('projects')
  const english = read('releaseNotes.en')
  const get = url => fetchRelease(url, process.env.GITHUB_TOKEN)
  const findings = []
  let count = 0
  for (const project of projects) {
    const { owner, repo } = repositoryParts(project.repository)
    const root = 'https://api.github.com/repos/' + owner + '/' + repo + '/releases'
    const releases = await publicReleases(root, get)
    const latest = releasePolicy(project) === 'latest-stable' ? (await get(root + '/latest')).tag_name : null
    if (releasePolicy(project) === 'latest-stable' && !releases.some(r => !r.prerelease && r.tag_name === latest)) {
      throw new Error(project.id + ': inconsistent latest stable release')
    }
    count += releases.length
    findings.push(...differences(project, read('changelogs/' + project.id).entries, english, releases, latest))
  }
  console.log(JSON.stringify({ projects: projects.length, releases: count, findings }, null, 2))
  if (findings.length) process.exitCode = 2
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
