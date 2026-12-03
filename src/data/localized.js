import projects from './projects.json'
import site from './site.json'
import faq from './faq.json'
import english from './content.en.json'

// Match exact source text so an updated release never shows an outdated translation.
function translate(value) {
  if (typeof value === 'string') return Object.hasOwn(english, value) ? english[value] : value
  if (Array.isArray(value)) return value.map(translate)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translate(item)]))
  }
  return value
}

const englishProjects = translate(projects)
const englishSite = translate(site)
const englishFaq = translate(faq)

export const getLocalizedProjects = (language) => language === 'en' ? englishProjects : projects
export const getLocalizedSite = (language) => language === 'en' ? englishSite : site
export const getLocalizedFaq = (language) => language === 'en' ? englishFaq : faq
