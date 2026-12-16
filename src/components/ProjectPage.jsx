import projects from '../data/projects.json'
import english from '../data/content.en.json'
import { translate } from '../utils/translate'
import { useLanguage } from '../hooks/useLanguage'
import ProjectDetail from './ProjectDetail'

export default function ProjectPage({ projectId, latest, ...actions }) {
  const { language } = useLanguage()
  const project = projects.find(item => item.id === projectId)
  return <ProjectDetail
    project={language === 'en' ? translate(project, english) : project}
    changelog={{ entries: latest ? [latest] : [] }}
    {...actions}
  />
}
