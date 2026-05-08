import test from 'node:test'
import assert from 'node:assert/strict'
import { VIBEBUG_TAGS } from '../app/tags.js'

test('VibeBug custom element tags are namespaced and versioned', () => {
  assert.equal(VIBEBUG_TAGS.app, 'vibebug-mvp-app')
  Object.values(VIBEBUG_TAGS).forEach(tag => {
    assert.match(tag, /^vibebug-mvp-/)
  })
})
