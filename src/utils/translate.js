// Match exact source text so an updated release never shows an outdated translation.
export function translate(value, english) {
  if (typeof value === 'string') return Object.hasOwn(english, value) ? english[value] : value
  if (Array.isArray(value)) return value.map(item => translate(item, english))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translate(item, english)]))
  }
  return value
}
