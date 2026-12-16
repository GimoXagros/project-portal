import { catalog, englishCatalog, latest } from 'virtual:catalog'

const home = language => language === 'en' ? englishCatalog : catalog

export const getLocalizedProjects = language => home(language).projects
export const getLocalizedSite = language => home(language).site
export const getLocalizedFaq = language => home(language).faq

export function getLatestUpdates(language) {
  const cards = getLocalizedProjects(language)
  return latest.map(entry => {
    if (language !== 'en') return entry
    const card = cards.find(project => project.id === entry.projectId)
    return { ...entry, ...entry.english, projectTitle: card?.title || entry.projectTitle }
  }).sort((a, b) => b.date.localeCompare(a.date) || a.projectTitle.localeCompare(b.projectTitle, language))
}
