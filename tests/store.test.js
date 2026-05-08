import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../app/store.js'

test('store updates records immutably enough to notify subscribers', () => {
  const store = createStore()
  let emitted = null

  store.subscribe(state => {
    emitted = state
  })

  store.updateRecord('main > h1', { text: 'Hello' })

  assert.equal(store.state.records['main > h1'].text, 'Hello')
  assert.equal(emitted.records['main > h1'].text, 'Hello')
})
