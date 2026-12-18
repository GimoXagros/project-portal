import notes from '../data/relatedNotes.json'
import { useLanguage } from '../hooks/useLanguage'
import DevNoteLink from './DevNoteLink'

export default function RelatedNotes({ group }) {
  const { t } = useLanguage()
  const items = notes[group]
  if (!items?.length) return null
  if (group === 'portal') {
    const [note] = items
    return <DevNoteLink entry={note} koLabel={note.ko} enLabel={note.en} className="button ghost" />
  }
  return <section className="related-notes">
    {group === 'general'
      ? <h2>{t('포털과 개발 과정', 'Portal and development practices')}</h2>
      : <h4>{t('관련 개발 기록', 'Related development notes')}</h4>}
    <ul>{items.map(note => <li key={note.devNoteUrl}>
      <DevNoteLink entry={note} koLabel={note.ko} enLabel={note.en} />
    </li>)}</ul>
  </section>
}
