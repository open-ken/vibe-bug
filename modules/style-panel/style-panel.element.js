import { store } from '../../app/store.js'
import { writeStyles } from '../../core/style-writer.js'
import { getDomPath } from '../../utils/dom-path.js'
import { UndoStack } from '../../utils/undo-stack.js'
import { defineCustomElement } from '../../utils/custom-elements.js'
import { VIBEBUG_TAGS } from '../../app/tags.js'

const undoStack = new UndoStack()

class StylePanel extends HTMLElement {
  connectedCallback() {
    store.subscribe(() => this.render())
    this.render()

    window.addEventListener('vibebug:undo', () => undoStack.undo())
    window.addEventListener('vibebug:redo', () => undoStack.redo())
  }

  render() {
    const el = store.state.selected
    if (!el) {
      this.innerHTML = `<div class="panel empty">Select an element</div>`
      return
    }

    const computed = getComputedStyle(el)

    this.innerHTML = `
      <div class="panel">
        <h2>Style</h2>
        <label>Text <input id="text" value="${escapeAttr(el.innerText || el.textContent || '')}" /></label>
        <label>Width <input id="width" type="number" min="0" value="${el.offsetWidth}" /></label>
        <label>Opacity <input id="opacity" type="range" min="0" max="100" value="${Math.round(Number(computed.opacity) * 100)}" /></label>
        <label>Text color <input id="color" type="color" value="${rgbToHex(computed.color)}" /></label>
        <label>Background <input id="backgroundColor" type="color" value="${rgbToHex(computed.backgroundColor)}" /></label>
      </div>
    `

    this.bind(el)
  }

  bind(el) {
    this.querySelector('#text').oninput = e => {
      el.innerText = e.target.value
      this.record(el)
    }

    this.querySelector('#width').oninput = e => {
      this.write(el, { width: `${e.target.value}px` })
    }

    this.querySelector('#opacity').oninput = e => {
      this.write(el, { opacity: String(e.target.value / 100) })
    }

    this.querySelector('#color').oninput = e => {
      this.write(el, { color: e.target.value })
    }

    this.querySelector('#backgroundColor').oninput = e => {
      this.write(el, { backgroundColor: e.target.value })
    }
  }

  write(el, styles) {
    writeStyles(el, styles, undoStack)
    this.record(el)
  }

  record(el) {
    const id = getDomPath(el)
    store.updateRecord(id, {
      elementPath: id,
      tagName: el.tagName.toLowerCase(),
      text: el.innerText || el.textContent || '',
      style: el.getAttribute('style') || ''
    })
  }
}

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
}

function rgbToHex(value) {
  const match = value.match(/\d+/g)
  if (!match || match.length < 3) return '#ffffff'

  return `#${match
    .slice(0, 3)
    .map(part => Number(part).toString(16).padStart(2, '0'))
    .join('')}`
}

defineCustomElement(VIBEBUG_TAGS.stylePanel, StylePanel)
