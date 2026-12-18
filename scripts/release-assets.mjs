import { createHash } from 'node:crypto'
import { crc32 } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { expectedAssetUrl } from './release-utils.mjs'

export async function verifiedAsset(project, release, asset) {
  const { name, size, digest, browser_download_url: url } = asset
  const record = { repository: project.repository, version: release.tag_name, releaseUrl: release.html_url }
  if (!/^[\w.-]+$/.test(name) || name.includes('..') || url !== expectedAssetUrl(record, name) ||
      !Number.isSafeInteger(size) || size <= 0 || size > 100_000_000 || !/^sha256:[0-9a-f]{64}$/i.test(digest)) {
    throw new Error('Missing digest or invalid release asset for ' + project.id)
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) })
  if (!response.ok) throw new Error('Asset fetch failed: ' + response.status)
  const data = Buffer.from(await response.arrayBuffer())
  const sha256 = createHash('sha256').update(data).digest('hex')
  if (size !== data.length || digest.toLowerCase() !== 'sha256:' + sha256) throw new Error('Asset checksum mismatch')
  return { data, item: { filename: name, url, size, sha256 } }
}

// BPS headers and checksums can be verified on a hosted runner without a ROM.
export function patchInfo(bytes) {
  const end = bytes.length - 12
  if (end < 7 || bytes.toString('ascii', 0, 4) !== 'BPS1' ||
      crc32(bytes.subarray(0, -4)) !== bytes.readUInt32LE(end + 8)) throw new Error('Invalid BPS checksum')
  let pos = 4
  function number() {
    let value = 0
    for (let unit = 1; pos < end && unit <= 2 ** 42; unit *= 128) {
      const byte = bytes[pos++]
      value += (byte & 127) * unit
      if (byte >= 128) return value
      value += 128 * unit
    }
    throw new Error('Invalid BPS integer')
  }
  const source = number(), target = number(), metadata = number()
  pos += metadata
  let written = 0, sourceOffset = 0, targetOffset = 0
  while (pos < end) {
    const action = number(), length = Math.floor(action / 4) + 1, mode = action % 4
    if (mode === 0 && written + length > source) throw new Error('BPS source overflow')
    if (mode === 1) pos += length
    if (mode >= 2) {
      const delta = number()
      const offset = (mode === 2 ? sourceOffset : targetOffset) + (delta % 2 ? -1 : 1) * Math.floor(delta / 2)
      if (offset < 0 || (mode === 2 ? offset + length > source : offset >= written)) throw new Error('Invalid BPS copy')
      if (mode === 2) sourceOffset = offset + length
      else targetOffset = offset + length
    }
    written += length
  }
  if (pos !== end || written !== target || !source || !target) throw new Error('Invalid BPS output length')
  return { source, target, sourceCRC: bytes.readUInt32LE(end), targetCRC: bytes.readUInt32LE(end + 4) }
}

export async function patchVersion(project, release, files) {
  const current = project.webPatcher.versions.find(v => v.version === project.webPatcher.defaultVersion)
  const bases = (current.variants || [current]).map(v => ({
    source: v.source, info: patchInfo(readFileSync('public/' + v.patch.path)),
  }))
  const patches = release.assets.filter(a => /\.bps$/i.test(a.name))
  if (patches.length !== bases.length) throw new Error(project.id + ': expected all regional patches')
  const hashes = new Set(Array.from((release.body || '').matchAll(/(?:결과|출력|patched|output|target)[^\n]{0,35}?sha[- ]?256[\W_]{0,14}([a-f0-9]{64})\b/gi), match => match[1].toLowerCase()))
  const manifest = release.assets.find(a => /manifest\.json$/i.test(a.name))
  if (manifest) {
    const meta = JSON.parse((await verifiedAsset(project, release, manifest)).data.toString('utf8'))
    for (const hash of [meta.candidate_sha256, meta.target_sha256, meta.output_sha256]) {
      if (hash) hashes.add(hash.toLowerCase())
    }
  }
  const [sha256] = hashes
  if (hashes.size !== 1 || !/^[0-9a-f]{64}$/.test(sha256)) throw new Error(project.id + ': missing or conflicting output SHA-256')
  let crc
  const variants = []
  for (const asset of patches) {
    const { item, data } = await verifiedAsset(project, release, asset)
    const info = patchInfo(data)
    const i = bases.findIndex(b => b.source.size === info.source && b.info.sourceCRC === info.sourceCRC)
    if (i < 0 || info.target !== current.output.size || (crc !== undefined && crc !== info.targetCRC)) {
      throw new Error(project.id + ': patch source or output changed unexpectedly')
    }
    crc = info.targetCRC
    const path = ['patches', project.id, release.tag_name, item.filename].join('/')
    files.set('public/' + path, data)
    variants.push({ source: bases.splice(i, 1)[0].source, patch: { ...item, path } })
  }
  const output = { filename: project.id + '-' + release.tag_name + '.gba', size: current.output.size, sha256 }
  return { ...(variants.length === 1 ? variants[0] : { variants }), output }
}
