import { useLanguage } from '../hooks/useLanguage'
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

const fields = [
  ['Original SHA-256', 'originalHash'],
  ['Patch SHA-256', 'patchHash'],
  ['Patched SHA-256', 'patchedHash'],
]

export default function HashInfo({ project }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState('')
  const hashes = [
    ...fields.filter(([, key]) => project[key]).map(([label, key]) => ({ label, value: project[key], key })),
    ...(project.hashes || []).map((hash, index) => ({ ...hash, key: `custom-${index}` })),
  ]
  if (!hashes.length) return null

  const copy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      window.setTimeout(() => setCopied(''), 1500)
    } catch {
      setCopied('')
    }
  }

  return <section className="detail-section" id="integrity" aria-labelledby="hash-title"><details>
    <summary id="hash-title">{t('파일 무결성 세부 정보', 'File checksums')}</summary>
    <dl className="hash-list">{hashes.map(({ label, value, key }) => <div key={key}><dt>{label}</dt><dd><code>{value}</code><button type="button" onClick={() => copy(label, value)} aria-label={`${label} ${t('복사', 'copy')}`}>{copied === label ? <Check size={17} /> : <Copy size={17} />}<span>{copied === label ? t('복사됨', 'Copied') : t('복사', 'Copy')}</span></button></dd></div>)}</dl>
  </details></section>
}
