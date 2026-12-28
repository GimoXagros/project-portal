import { useRef, useState } from 'react'
import { ArrowUpRight, Check, Link2, Mail, Share2, X } from 'lucide-react'
import { useLanguage } from '../hooks/useLanguage'

export default function ShareButton({ project }) {
  const { t, language } = useLanguage()
  const dialog = useRef(null)
  const field = useRef(null)
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('')
  const title = project.title
  const link = encodeURIComponent(url)
  const subject = encodeURIComponent(title)

  function open() {
    const address = new URL(import.meta.env.BASE_URL, window.location.href)
    address.searchParams.set('lang', language)
    address.hash = '/project/' + encodeURIComponent(project.id)
    setUrl(address.href)
    setStatus('')
    dialog.current.showModal()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      field.current?.select()
      setStatus('manual')
    }
  }

  async function share() {
    setStatus('')
    try {
      await navigator.share({ title, url })
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('unavailable')
    }
  }

  return <>
    <button type="button" className="button ghost share-trigger" aria-haspopup="dialog" onClick={open}>
      <Share2 size={18} aria-hidden="true" />{t('공유하기', 'Share')}
    </button>
    <dialog className="share-dialog" ref={dialog} aria-labelledby="share-title"
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div className="share-panel">
        <div className="share-heading">
          <strong id="share-title">{t('프로젝트 공유', 'Share project')}</strong>
          <button type="button" aria-label={t('닫기', 'Close')} onClick={() => dialog.current.close()}><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="share-subject">{title}</div>
        <div className="share-link">
          <input ref={field} readOnly aria-label={t('공유 링크', 'Share link')} value={url} onClick={e => e.currentTarget.select()} />
          <button type="button" onClick={copy}>
            {status === 'copied' ? <Check size={18} aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}
            {t('링크 복사', 'Copy link')}
          </button>
        </div>
        <div className="share-status" role="status">
          {status === 'copied' && t('링크를 복사했어요.', 'Link copied.')}
          {status === 'manual' && t('선택된 링크를 직접 복사해 주세요.', 'Copy the selected link manually.')}
          {status === 'unavailable' && t('공유 창을 열 수 없어요. 링크를 복사해 주세요.', 'Sharing is unavailable. Copy the link instead.')}
        </div>
        <div className="share-options">
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' &&
            <button type="button" onClick={share}><Share2 size={17} aria-hidden="true" />{t('앱 공유', 'Apps')}</button>}
          <a href={'mailto:?subject=' + subject + '&body=' + link}><Mail size={17} aria-hidden="true" />{t('이메일', 'Email')}</a>
          <a href={'https://twitter.com/intent/tweet?text=' + subject + '&url=' + link} target="_blank" rel="noopener noreferrer">X <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </dialog>
  </>
}
