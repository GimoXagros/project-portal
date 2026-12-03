import { useLanguage } from '../hooks/useLanguage'
import { Archive, Code2, ShieldCheck } from 'lucide-react'
import SectionHeading from './SectionHeading'

export default function About({ site }) {
  const { t } = useLanguage()
  const principles = [
    { icon: Archive, title: t('개인 프로젝트 아카이브', 'About the archive'), text: t('한국어화 패치, 에뮬레이터·호환 계층과 AI 작업 도구의 설치·사용 정보와 변경 기록을 정리합니다.', 'Browse installation guides and release notes for Korean patches, emulators, compatibility layers, and AI tools.') },
    { icon: Code2, title: t('프로젝트별 사용 방법', 'Getting started'), text: t('한글 패치는 웹 패처로 적용하고, 에뮬레이터·호환 계층은 배포 버전을 선택해 받으며, AI 작업 도구는 저장소에서 설치합니다.', 'Apply Korean patches in your browser, choose an emulator or compatibility layer to download, or install AI tools from the repository.') },
    { icon: ShieldCheck, title: t('확인 가능한 출처', 'Sources and credits'), text: t('각 프로젝트의 원본 제작자와 추가 작업자를 구분하고, 릴리스 기록과 라이선스를 함께 안내합니다.', 'Project pages credit the original creators and subsequent contributors and link to release notes and licenses.') },
  ]
  return <section className="about-section section-pad" id="about" aria-labelledby="about-title">
    <SectionHeading index="03" eyebrow="ABOUT" title={t('이용 안내와 배포 원칙', 'Using the archive')} />
    <div className="principle-grid">{principles.map(({ icon: Icon, title, text }, index) => <article key={title}><span>{String(index + 1).padStart(2, '0')}</span><Icon size={25} /><h3>{title}</h3><p>{text}</p></article>)}</div>
    <div className="legal-panel"><div><span>LEGAL & DISTRIBUTION POLICY</span><h3>{t('배포 원칙', 'Distribution policy')}</h3></div><ul>{site.legal.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div>
  </section>
}
