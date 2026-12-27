import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Download, ExternalLink, FileCheck2, LoaderCircle, ShieldCheck, Upload } from 'lucide-react'
import { loadPatchEngine } from '../utils/patchEngine'
import { assetUrl } from '../utils/projectMeta'
import { formatByteSize, sha256Hex } from '../utils/fileIntegrity'

function patchError(ko, en) {
  return Object.assign(new Error(ko), { en })
}

const initialState = { kind: 'idle', message: '검증할 원본 ROM을 선택하세요.', en: 'Choose the original ROM to verify.' }

function PatchGuide({ selected, variants }) {
  const { t } = useLanguage()
  const player = useRef(null)
  const [open, setOpen] = useState(false)
  const [chapter, setChapter] = useState(0)
  const sizes = key => {
    const values = variants.map(variant => formatByteSize(variant[key].size))
    if (new Set(values).size === 1) return values[0]
    return variants.map((variant, i) => <span key={variant.source.sha256}>{variant.source.label} · {values[i]}</span>)
  }
  const steps = [
    [t('원본 확인', 'Check the original'), sizes('source'),
      t('ROM 크기와 SHA-256을 대조해 지원하는 원본인지 확인해요.', 'Your browser checks the ROM size and SHA-256 against the supported originals.')],
    [t('BPS 적용', 'Apply the BPS patch'), sizes('patch'),
      t('원본에 맞는 패치를 검증하고 브라우저 안에서 새 파일을 만들어요.', 'The browser verifies the matching patch and builds a new file locally.')],
    [t('결과 저장', 'Save the result'), formatByteSize(selected.output.size),
      t('결과 파일의 크기와 SHA-256이 일치하면 따로 저장할 수 있어요.', 'Save the new file separately once its size and SHA-256 match.')],
  ]

  return <details className="patch-guide" onToggle={event => {
    setOpen(event.currentTarget.open)
    setChapter(0)
  }}>
    <summary>{t('원본 ROM은 그대로 남나요? · 12초 안내', 'Will my original ROM change? · 12-second guide')}</summary>
    {open && <div className="guide-body">
      <video ref={player} src={assetUrl('assets/patch-guide.mp4')} controls muted playsInline preload="metadata"
        width="540" height="960" aria-label={t('원본에서 새 파일을 만드는 과정 · 무음', 'How a separate file is made · Silent animation')}
        onTimeUpdate={event => setChapter(Math.min(2, Math.floor(event.currentTarget.currentTime / 4)))} />
      <div>
        <p>{t('원본은 바뀌지 않아요. 단계를 누르면 해당 장면으로 이동해요.', 'Your original stays intact. Choose a step to see it in the video.')}</p>
        {steps.map(([title, size, text], index) => <button key={index} type="button"
          aria-current={chapter === index ? 'step' : undefined}
          onClick={() => { player.current.currentTime = index * 4 + 1; setChapter(index) }}>
          <strong>0{index + 1} · {title}</strong>
          <small>{size}</small>
          <span>{text}</span>
        </button>)}
      </div>
    </div>}
  </details>
}

export default function BrowserPatcher({ project }) {
  const { t } = useLanguage()
  const config = project?.webPatcher || project?.prerelease?.webPatcher
  const sourceBuffer = useRef(null)
  const outputUrl = useRef('')
  const operationId = useRef(0)
  const fileInput = useRef(null)
  const [selectedVersion, setSelectedVersion] = useState(config?.defaultVersion || config?.versions?.[0]?.version || '')
  const [state, setState] = useState(initialState)
  const [sourceInfo, setSourceInfo] = useState(null)
  const [result, setResult] = useState(null)
  const selected = config?.versions?.find((item) => item.version === selectedVersion)

  useEffect(() => () => {
    operationId.current++
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current)
  }, [])

  if (!config || !selected) return null

  const variants = selected.variants || [selected]

  const resetOutput = () => {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current)
    outputUrl.current = ''
    setResult(null)
  }

  const changeVersion = (event) => {
    const version = event.target.value
    ++operationId.current
    sourceBuffer.current = null
    setSourceInfo(null)
    resetOutput()
    if (fileInput.current) fileInput.current.value = ''
    setSelectedVersion(version)
    setState({ kind: 'idle', message: `${version}용으로 검증할 원본 ROM을 선택하세요.`, en: `Choose the original ROM for ${version}.` })
  }

  const selectSource = async (event) => {
    const operation = ++operationId.current
    const file = event.target.files?.[0]
    sourceBuffer.current = null
    setSourceInfo(null)
    resetOutput()
    if (!file) return setState(initialState)

    setState({ kind: 'working', message: '원본 ROM의 크기와 SHA-256을 확인하고 있습니다.', en: 'Checking the ROM size and SHA-256.' })
    try {
      const candidates = variants.filter(({ source }) => source.size === file.size)
      if (!candidates.length) {
        const sizes = [...new Set(variants.map(({ source }) => formatByteSize(source.size)))].join(' / ')
        throw patchError(`파일 크기가 다릅니다. 필요한 크기: ${sizes}`, `Wrong file size. Expected ${sizes}.`)
      }
      const buffer = await file.arrayBuffer()
      const digest = await sha256Hex(buffer)
      if (operation !== operationId.current) return
      const variant = candidates.find(({ source }) => source.sha256 === digest)
      if (!variant) throw patchError('SHA-256이 지원 원본과 일치하지 않습니다. 다른 수정본에는 적용할 수 없습니다.', 'The SHA-256 does not match the supported original. Choose an unmodified ROM.')
      sourceBuffer.current = buffer
      setSourceInfo({ name: file.name, sha256: digest, patch: variant.patch })
      setState({ kind: 'ready', message: '지원 원본 확인 완료. 이제 브라우저에서 패치를 적용할 수 있습니다.', en: 'Original ROM verified. You can now apply the patch.' })
    } catch (error) {
      if (operation !== operationId.current) return
      setState({ kind: 'error', message: error.message || '원본 ROM 검증에 실패했습니다.', en: error.en || 'Could not verify the original ROM.' })
    }
  }

  const applyPatch = async () => {
    if (!sourceBuffer.current || !sourceInfo || state.kind === 'working') return
    const operation = ++operationId.current
    const inputBuffer = sourceBuffer.current
    resetOutput()
    setState({ kind: 'working', message: 'BPS 패치를 확인하고 브라우저 메모리에서 적용하고 있습니다.', en: 'Verifying and applying the BPS patch in your browser.' })
    try {
      const response = await fetch(assetUrl(sourceInfo.patch.path), { cache: 'no-cache' })
      if (!response.ok) throw patchError(`패치 파일을 불러오지 못했습니다. HTTP ${response.status}`, `Could not download the patch (HTTP ${response.status}).`)
      const patchBuffer = await response.arrayBuffer()
      if (patchBuffer.byteLength !== sourceInfo.patch.size) throw patchError('내장 패치 파일의 크기가 등록 정보와 다릅니다.', 'The bundled patch has an unexpected file size.')
      if (await sha256Hex(patchBuffer) !== sourceInfo.patch.sha256) throw patchError('내장 패치 파일의 SHA-256 검증에 실패했습니다.', 'The bundled patch failed SHA-256 verification.')

      const engine = await loadPatchEngine()
      if (operation !== operationId.current) return
      if (engine?.version !== config.engineVersion) throw patchError('RomPatcher.js 엔진을 불러오지 못했거나 버전이 다릅니다.', 'The RomPatcher.js engine is missing or its version does not match.')
      const output = engine.applyBps(inputBuffer, patchBuffer)
      if (output.byteLength !== selected.output.size) throw patchError('패치 결과의 크기가 예상과 다릅니다.', 'The patched file has an unexpected size.')
      const outputSha256 = await sha256Hex(output)
      if (operation !== operationId.current) return
      if (outputSha256 !== selected.output.sha256) throw patchError('패치 결과의 SHA-256 검증에 실패했습니다. 결과 파일은 제공하지 않습니다.', 'The output failed SHA-256 verification and cannot be saved.')

      outputUrl.current = URL.createObjectURL(new Blob([output], { type: 'application/octet-stream' }))
      setResult({ url: outputUrl.current, sha256: outputSha256 })
      setState({ kind: 'done', message: '패치와 결과 검증이 완료되었습니다. 아래 버튼으로 저장하세요.', en: 'Patch applied and output verified. You can now save the file.' })
    } catch (error) {
      if (operation !== operationId.current) return
      setState({ kind: 'error', message: error.message || '패치 적용에 실패했습니다.', en: error.en || 'Could not apply the patch.' })
    }
  }

  return <section className="detail-section browser-patcher" id="browser-patcher" aria-labelledby="browser-patcher-title">
    <div className="detail-section-title"><h2 id="browser-patcher-title">{t('브라우저에서 바로 패치', 'Patch in your browser')}</h2></div>
    <div className="patcher-privacy"><ShieldCheck size={22} /><p><strong>{t('ROM은 업로드되지 않습니다.', 'Your ROM stays on your device.')}</strong> {t('선택한 파일의 검증과 BPS 적용은 이 브라우저 안에서만 처리됩니다.', 'Your browser verifies the file and applies the BPS patch locally.')}</p></div>
    <div className="patcher-version">
      <label htmlFor="patch-version"><span>{t('패치 버전', 'Patch version')}</span><select id="patch-version" value={selectedVersion} onChange={changeVersion}>{config.versions.map((item) => <option key={item.version} value={item.version}>{item.version}{item.prerelease ? t(' (프리릴리즈)', ' (pre-release)') : ''}{item.version === config.defaultVersion ? t(' (최신)', ' (latest)') : ''}</option>)}</select></label>
      <div><strong>{selected.title}</strong><p>{selected.summary}</p><a href={selected.releaseUrl} target="_blank" rel="noreferrer">{selected.version} {t('릴리스 정보', 'release notes')} <ExternalLink size={14} /></a></div>
    </div>
    <PatchGuide selected={selected} variants={sourceInfo ? variants.filter(v => v.source.sha256 === sourceInfo.sha256) : variants} />
    <div className="patcher-grid">
      <div className="patcher-step">
        <span className="patcher-step-number">01</span>
        <div><h3>{t('지원 원본 선택', 'Choose the original ROM')}</h3>{variants.map(({ source }) => <p key={source.sha256}>{source.label} · {formatByteSize(source.size)}</p>)}</div>
        <label className="button ghost patcher-file"><Upload size={17} /> {t('ROM 선택', 'Choose ROM')}<input ref={fileInput} type="file" accept=".gba,.bin,application/octet-stream" onChange={selectSource} /></label>
      </div>
      <div className="patcher-step">
        <span className="patcher-step-number">02</span>
        <div><h3>{t(`${config.format} 적용`, `Apply ${config.format}`)}</h3><p>{config.engine} {config.engineVersion} · {t('패치도 적용 전에 검증', 'Patch verified before use')}</p></div>
        <button className="button primary" type="button" onClick={applyPatch} disabled={!sourceInfo || state.kind === 'working'}>{state.kind === 'working' ? <LoaderCircle className="patcher-spinner" size={17} /> : <FileCheck2 size={17} />} {t('패치 적용', 'Apply patch')}</button>
      </div>
      <div className="patcher-step">
        <span className="patcher-step-number">03</span>
        <div><h3>{t('결과 검증·저장', 'Verify and save')}</h3><p>{selected.output.filename} · {formatByteSize(selected.output.size)}</p></div>
        {result ? <a className="button preview" href={result.url} download={selected.output.filename}><Download size={17} /> {t('결과 저장', 'Save patched file')}</a> : <span className="patcher-pending">{t('검증 후 활성화', 'Available after verification')}</span>}
      </div>
    </div>
    <div className={`patcher-status ${state.kind}`} role="status" aria-live="polite">{state.kind === 'done' && <CheckCircle2 size={18} />}<span>{t(state.message, state.en)}</span></div>
    {sourceInfo && <dl className="patcher-file-info"><div><dt>{t('선택 파일', 'Selected file')}</dt><dd>{sourceInfo.name}</dd></div>{variants.length > 1 && <div><dt>{t('확인된 원본', 'Verified original')}</dt><dd>{variants.find(({ source }) => source.sha256 === sourceInfo.sha256)?.source.label}</dd></div>}<div><dt>{t('원본 SHA-256', 'Original SHA-256')}</dt><dd><code>{sourceInfo.sha256}</code></dd></div></dl>}
    {result && <dl className="patcher-file-info result"><div><dt>{t('결과 SHA-256', 'Output SHA-256')}</dt><dd><code>{result.sha256}</code></dd></div></dl>}
    <p className="patcher-legal">{t('합법적으로 확보한 선택 버전의 정확한 지원 원본만 사용하세요. 선택한 패치를 다른 수정본에 중복 적용하지 마세요.', 'Use a legally obtained original that matches the selected version. Do not apply the patch to a modified ROM.')} <a href="https://github.com/marcrobledo/RomPatcher.js" target="_blank" rel="noreferrer">RomPatcher.js</a> v3.2.1 {t('기반(MIT).', '(MIT license).')}</p>
  </section>
}
