import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'))

test('manifest exposes a toolbar action that can inject VibeBug', () => {
  assert.equal(manifest.action.default_title, 'Toggle VibeBug')
  assert.equal(manifest.background.service_worker, 'background/service-worker.js')
  assert.ok(manifest.permissions.includes('scripting'))
  assert.ok(manifest.permissions.includes('activeTab'))
})

test('manifest starts VibeBug from the toolbar action only', () => {
  assert.equal('content_scripts' in manifest, false)
})
