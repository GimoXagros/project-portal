import { execFileSync } from 'node:child_process'

function translate(lines, pair) {
  const output = execFileSync(process.env.PORTAL_PYTHON || 'python', ['scripts/translate-release.py'], {
    env: { ...process.env, GITHUB_TOKEN: '', GH_TOKEN: '', PYTHONUTF8: '1' },
    input: JSON.stringify({ pair, lines }), encoding: 'utf8', timeout: 180000,
  })
  const result = JSON.parse(output)
  if (result.length !== lines.length || result.some(s => !s.trim() || s.length > 600 ||
      (pair === 'en_ko' ? !/[가-힣]/.test(s) : !/[A-Za-z]/.test(s)))) throw new Error('Incomplete translation')
  return result
}

function excerpts(body) {
  const groups = { ko: [], en: [] }
  let section
  for (const raw of body.replace(/\r/g, '').replace(/```[\s\S]*?```/g, '').split('\n')) {
    const text = raw.replace(/^\s*[#>\s*-]+/, '').replace(/[*`]/g, '').trim()
    if (/^(한국어|korean|ko|english|en)$/i.test(text)) {
      section = /^(english|en)$/i.test(text) ? 'en' : 'ko'
      continue
    }
    if (text.length < 16 || /^#|https?:|sha[- ]?256|[a-f0-9]{24}|[<>|]|!\[|\.zip\b/i.test(text) || raw.startsWith('#')) continue
    const lang = /[가-힣]/.test(text) ? 'ko' : 'en'
    if (section && lang !== section) continue
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      if (sentence.length >= 14 && sentence.length <= 260 && groups[lang].length < 3) groups[lang].push(sentence)
    }
  }
  return groups
}

export function releaseCopy(release, run = translate) {
  const tag = release.tag_name
  const text = excerpts(release.body || '')
  const title = release.prerelease ? [tag + ' 프리릴리스', tag + ' pre-release'] : [tag + ' 정식판', tag + ' stable release']
  const both = text.ko.length && text.en.length && /^(?:#+\s*)?(?:English|EN|한국어|Korean|KO)\s*$/im.test(release.body)
  const translated = text.ko.length ? 'en' : 'ko'
  const original = translated === 'en' ? 'ko' : 'en'
  if (!text[original].length) {
    const files = release.assets.filter(a => /\.(zip|nds|bps)$/i.test(a.name)).map(a => a.name)
    text.ko = [files.length ? '공개 파일은 ' + files.join(', ') + '입니다.' : 'GitHub에 소스 코드가 공개됐습니다.']
    text.en = [files.length ? 'Published files include ' + files.join(', ') + '.' : 'Source code is available on GitHub.']
  } else if (!both) {
    text[translated] = run(text[original], original + '_' + translated)
    if (translated === 'en') text.en = text.en.map(line => line.replace(/\bground tiles\b/gi, 'background tiles'))
    text[translated][0] += translated === 'ko' ? ' (자동 번역)' : ' (Machine translation)'
  }
  const length = Math.min(text.ko.length, text.en.length)
  const make = (language, index) => ({
    title: title[index], summary: text[language][0], changes: text[language].slice(1, length),
  })
  return { ko: make('ko', 0), en: make('en', 1) }
}
