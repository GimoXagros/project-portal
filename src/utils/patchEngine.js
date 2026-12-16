// The unmodified classic scripts share globals. Never re-execute a loaded script on retry.
export const patcherScripts = [
  'modules/HashCalculator.js',
  'modules/BinFile.js',
  'modules/RomPatcher.format.bps.js',
  'adapter.js',
]

const pending = new Map()

export async function loadPatchEngine() {
  for (const file of patcherScripts) {
    if (!pending.has(file)) {
      const loaded = new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = `./vendor/rom-patcher-js/v3.2.1/${file}`
        script.onload = resolve
        script.onerror = () => {
          script.remove()
          pending.delete(file)
          reject(Object.assign(new Error('패치 엔진을 불러오지 못했습니다. 다시 시도하세요.'), {
            en: 'Could not load the patch engine. Please try again.',
          }))
        }
        document.head.append(script)
      })
      pending.set(file, loaded)
    }
    await pending.get(file)
  }
  return window.NarikiriRomPatcher
}
