import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const contentScript = readFileSync(new URL('../content-script.js', import.meta.url), 'utf8')

test('MVP content entry does not depend on Custom Elements APIs', () => {
  assert.equal(contentScript.includes('customElements'), false)
  assert.equal(contentScript.includes('whenDefined'), false)
  assert.equal(contentScript.includes('defineCustomElement'), false)
})
