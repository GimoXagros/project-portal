const typeLabels = {
  all: ['전체', 'All'],
  'korean-patch': ['한국어 패치', 'Korean patches'],
  emulator: ['에뮬레이터', 'Emulators'],
  port: ['포팅', 'Ports'],
  tool: ['도구', 'Tools'],
  translation: ['번역', 'Translations'],
  utility: ['호환 계층', 'Compatibility layers'],
  other: ['기타', 'Other'],
}

const statusLabels = {
  released: ['정식 배포', 'Released'],
  beta: ['시험 배포', 'Pre-release'],
  'work-in-progress': ['개발 중', 'In development'],
  archived: ['보관됨', 'Archived'],
  planned: ['준비 중', 'Planned'],
}

export function getTypeLabel(type, t) {
  return t(...(Object.hasOwn(typeLabels, type) ? typeLabels[type] : typeLabels.other))
}

export function getStatusLabel(status, t) {
  return Object.hasOwn(statusLabels, status) ? t(...statusLabels[status]) : status
}

export const filterTypes = ['all', 'korean-patch', 'emulator', 'utility', 'port', 'tool', 'translation', 'other']

export function getProjectSearchText(project) {
  return [
    project.title,
    project.titleOriginal,
    project.subtitle,
    project.description,
    ...(project.platform || []),
    ...(project.tags || []),
  ].filter(Boolean).join(' ').toLocaleLowerCase('ko')
}

export function hasReleaseDownload(release) {
  if (!release || release.downloadEnabled === false) return false
  if (release.downloadUrl) return true
  return (release.downloads || []).some((item) => item.url || (item.parts || []).some((part) => part.url))
}

export function hasDownload(project) {
  if (project?.webPatcher?.versions?.length || project?.prerelease?.webPatcher?.versions?.length) return true
  return hasReleaseDownload(project) || hasReleaseDownload(project?.prerelease)
}

export function isPrereleaseChannel(release) {
  return release?.releasePolicy === 'latest-prerelease' || release?.releasePolicy === 'pinned-prerelease'
}

export function projectVideos({ video, videos }) {
  return videos ?? (video ? [video] : [])
}

export function assetUrl(path) {
  if (!path || /^(https?:|data:|blob:)/i.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`
}

export function projectBrandStyle(project) {
  const branding = project?.branding || {}
  return {
    '--project-accent': branding.accent || '#cf5634',
    '--project-soft': branding.accentSoft || '#f1d6c9',
    '--project-dark': branding.accentDark || '#ee7955',
  }
}

export const compareProjects = (a, b) =>
  Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (b.lastUpdated || '').localeCompare(a.lastUpdated || '')
