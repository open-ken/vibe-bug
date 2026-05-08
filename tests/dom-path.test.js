import test from 'node:test'
import assert from 'node:assert/strict'
import { getDomPath } from '../utils/dom-path.js'

function element(tagName, attrs = {}, parentElement = null) {
  return {
    nodeType: 1,
    tagName: tagName.toUpperCase(),
    id: attrs.id || '',
    classList: attrs.classList || [],
    parentElement,
    children: []
  }
}

test('getDomPath returns an id selector when the element has an id', () => {
  const el = element('button', { id: 'save' })

  assert.equal(getDomPath(el), '#save')
})

test('getDomPath includes nth-of-type when siblings share a tag', () => {
  const root = element('main')
  const first = element('section', {}, root)
  const second = element('section', { classList: ['hero'] }, root)
  root.children = [first, second]

  assert.equal(getDomPath(second), 'main > section.hero:nth-of-type(2)')
})
