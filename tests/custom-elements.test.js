import test from 'node:test'
import assert from 'node:assert/strict'
import { defineCustomElement } from '../utils/custom-elements.js'

test('defineCustomElement skips names that are already registered', () => {
  const calls = []
  const registry = {
    get: name => (name === 'vibe-toolbar' ? class ExistingElement {} : undefined),
    define: (name, constructor) => calls.push({ name, constructor })
  }

  const didDefine = defineCustomElement('vibe-toolbar', class VibeToolbar {}, registry)

  assert.equal(didDefine, false)
  assert.deepEqual(calls, [])
})
