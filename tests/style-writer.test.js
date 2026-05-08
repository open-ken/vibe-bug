import test from 'node:test'
import assert from 'node:assert/strict'
import { applyStylePatch, createStylePatch } from '../core/style-writer.js'

test('createStylePatch captures previous inline style values', () => {
  const el = { style: { width: '120px', opacity: '1' } }

  const patch = createStylePatch(el, { width: '240px', opacity: '0.5' })

  assert.deepEqual(patch.before, { width: '120px', opacity: '1' })
  assert.deepEqual(patch.after, { width: '240px', opacity: '0.5' })
})

test('applyStylePatch writes style values onto an element', () => {
  const el = { style: {} }

  applyStylePatch(el, { color: 'red', width: '200px' })

  assert.deepEqual(el.style, { color: 'red', width: '200px' })
})
