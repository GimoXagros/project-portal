import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const data = new URL('../../src/data/', import.meta.url)
const json = name => JSON.parse(readFileSync(new URL(name, data), 'utf8'))

test('all Korean catalog text has an English translation', () => {
  const translations = json('content.en.json')
  function verify(value) {
    if (typeof value === 'string' && /[가-힣]/.test(value)) {
      assert.ok(translations[value]?.trim(), value)
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(verify)
    }
  }
  for (const file of ['site.json', 'projects.json', 'faq.json']) verify(json(file))
})

test('English release notes cover each entry and detailed change', () => {
  const notes = json('releaseNotes.en.json')
  for (const file of readdirSync(new URL('changelogs/', data)).filter(name => name.endsWith('.json'))) {
    for (const entry of json('changelogs/' + file).entries) {
      const translated = notes[entry.id]
      assert.ok(translated?.title && translated?.summary, entry.id)
      assert.equal(translated.changes.length, entry.changes.length, entry.id)
      assert.ok(translated.changes.every(line => typeof line === 'string' && line.trim()), entry.id)
    }
  }
})
