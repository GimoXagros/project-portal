import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validateData } from '../validate-data.mjs'
const projects = JSON.parse(readFileSync(new URL('../../src/data/projects.json',import.meta.url),'utf8'))
test('each gallery clip needs a local file, a poster and a selection label', () => {
  const data = structuredClone(projects)
  const [intro, battle] = data.find(p => p.id === 'gba-narikiri3-kor').videos
  intro.src = 'assets/missing.mp4'
  battle.poster = 'assets/missing.png'
  battle.label = ''
  const errors = validateData(data).errors.join('\n')
  assert.match(errors, /missing\.mp4/)
  assert.match(errors, /missing\.png/)
  assert.match(errors, /videos\[1\]\.label/)
})
test('duplicate validator normalizes only exact cross-field sentences',()=>{
  const data = structuredClone(projects)
  data[0].features.push('  Exact   Sentence.  ')
  data[0].scope.push('exact sentence')
  const errors = validateData(data).errors
  assert.ok(errors.some(e=>e.includes('[gameyob]') && e.includes('features') && e.includes('scope') && e.includes('exact sentence')))
  data[0].scope.pop()
  data[0].scope.push('exact sentence with a unique fact')
  data[0].features.push('exact sentence')
  assert.deepEqual(validateData(data).errors,[])
})
