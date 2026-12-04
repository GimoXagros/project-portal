import assert from 'node:assert/strict'
import test from 'node:test'
import { preferredLanguage } from '../../src/hooks/useLanguage.js'

test('a shared language link overrides the saved language for this visit', (t) => {
  const location = { search: '?lang=en' }
  t.after(() => {
    delete globalThis.window
    delete globalThis.localStorage
  })
  globalThis.window = { location }
  globalThis.localStorage = { getItem: () => 'ko' }
  assert.equal(preferredLanguage(), 'en')
  for (const query of ['', '?lang=unknown']) {
    location.search = query
    assert.equal(preferredLanguage(), 'ko')
  }
})
