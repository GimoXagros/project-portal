import { sortUpdates } from '../../utils/dates'
import englishNotes from '../releaseNotes.en.json'

const modules = import.meta.glob('./*.json', { eager: true })
const changelogs = Object.values(modules).map(({ default: log }) => ({ ...log, entries: sortUpdates(log.entries) }))
const changelogByProject = new Map(changelogs.map(log => [log.projectId, log]))
const englishNames = {
  'gba-narikiri2-kor': 'Tales of the World: Narikiri Dungeon 2',
  'gba-narikiri3-kor': 'Tales of the World: Narikiri Dungeon 3',
  'gba-dbs1.5-porting': 'Digimon Tamers: Battle Spirit Ver. 1.5',
}

export function getProjectChangelog(projectId, language = 'ko') {
  const log = changelogByProject.get(projectId) || { projectId, displayName: projectId, entries: [] }
  if (language !== 'en') return log
  return {
    ...log,
    displayName: englishNames[projectId] || log.displayName,
    entries: log.entries.map(entry => ({
      ...entry,
      ...englishNotes[entry.id],
      sourceLabel: entry.sourceLabel ? 'View archived release record' : undefined,
    })),
  }
}

export function getLatestProjectUpdate(projectId, language) {
  return getProjectChangelog(projectId, language).entries[0] || null
}

export function getAllLatestUpdates(language = 'ko') {
  return changelogs
    .map(({ projectId }) => {
      const log = getProjectChangelog(projectId, language)
      const latest = log.entries[0]
      return latest ? { ...latest, projectId, projectTitle: log.displayName } : null
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date) || a.projectTitle.localeCompare(b.projectTitle, language))
}

export { changelogs }
