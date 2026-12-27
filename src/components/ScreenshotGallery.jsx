import { useLanguage } from '../hooks/useLanguage'
import { ChevronLeft, ChevronRight, Maximize2, Play, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { assetUrl } from '../utils/projectMeta'

function Preview({ screenshot }) {
  return screenshot.src ? <img src={assetUrl(screenshot.src)} alt={screenshot.alt} loading="lazy" decoding="async" /> : <div className={`screenshot-placeholder tone-${screenshot.tone || 'slate'}`} role="img" aria-label={screenshot.alt}><span>LAYOUT PREVIEW</span><strong>{screenshot.label || 'DEMO SCREEN'}</strong><small>NO COPYRIGHTED GAME IMAGE</small></div>
}

export default function ScreenshotGallery({ screenshots = [], video }) {
  const { t } = useLanguage()
  const [index, setIndex] = useState(video ? -1 : 0)
  const player = useRef(null)
  const viewer = useRef(null)
  const shot = screenshots[index]
  if (!shot && !video) return null

  const poster = video?.poster || screenshots[0]?.src
  const step = delta => setIndex(i => (i + delta + screenshots.length) % screenshots.length)
  const counter = shot && <span className="gallery-count">{index + 1} / {screenshots.length}</span>

  return <section className="detail-section" id="project-media" aria-labelledby="gallery-title">
    <div className="detail-section-title"><span>GALLERY</span><h2 id="gallery-title">{t('화면 자료', 'Media')}</h2></div>
    <figure className="gallery">
      <div className="gallery-stage">
        {video && <video ref={player} hidden={!!shot} controls playsInline preload="none" poster={assetUrl(poster)} aria-label={video.caption} src={assetUrl(video.src)} />}
        {shot && <button type="button" onClick={() => viewer.current.showModal()} aria-label={t(`${shot.alt} 확대`, `Enlarge: ${shot.alt}`)}>
          <Preview screenshot={shot} /><Maximize2 className="expand-icon" size={19} />
        </button>}
      </div>
      {!!screenshots.length && <div className="gallery-strip" role="group" aria-labelledby="gallery-title">
        {video && <button type="button" aria-pressed={!shot} onClick={() => setIndex(-1)} aria-label={t('영상 보기', 'Show video')}>
          {poster && <img src={assetUrl(poster)} alt="" loading="lazy" />}
          <Play size={28} fill="currentColor" aria-hidden="true" />
        </button>}
        {screenshots.map((item, i) => <button type="button" key={item.src || i} aria-pressed={index === i}
          aria-label={item.alt} onClick={() => { player.current?.pause(); setIndex(i) }}>
          {item.src ? <Preview screenshot={item} /> : i + 1}
        </button>)}
      </div>}
      <figcaption aria-live="polite" aria-atomic="true">{counter || <Play size={16} aria-hidden="true" />}{shot ? shot.label || shot.alt : video.caption}</figcaption>
    </figure>
    {shot && <dialog className="lightbox" ref={viewer} aria-label={t('스크린샷 확대 보기', 'Screenshot viewer')}
      onClick={event => { if (event.target === event.currentTarget) viewer.current.close() }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') step(-1)
        if (event.key === 'ArrowRight') step(1)
      }}>
      <button className="lightbox-close" type="button" onClick={() => viewer.current.close()} aria-label={t('확대 보기 닫기', 'Close screenshot')}><X size={22} /></button>
      <Preview screenshot={shot} />
      <div className="lightbox-controls">
        {screenshots.length > 1 && <button type="button" onClick={() => step(-1)} aria-label={t('이전 사진', 'Previous screenshot')}><ChevronLeft /></button>}
        <p aria-live="polite" aria-atomic="true">{counter}{shot.alt}</p>
        {screenshots.length > 1 && <button type="button" onClick={() => step(1)} aria-label={t('다음 사진', 'Next screenshot')}><ChevronRight /></button>}
      </div>
    </dialog>}
  </section>
}
