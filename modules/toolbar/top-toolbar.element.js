import { store } from '../../app/store.js'
import { defineCustomElement } from '../../utils/custom-elements.js'
import { VIBEBUG_TAGS } from '../../app/tags.js'

class VibeToolbar extends HTMLElement {
  connectedCallback() {
    store.subscribe(() => this.render())
    this.render()
  }

  render() {
    this.innerHTML = `
      <div class="toolbar">
        <strong>VibeBug</strong>
        ${this.btn('design', 'Select')}
        ${this.btn('comment', 'Comment')}
        ${this.btn('overview')}
        <button data-action="undo" title="Undo">Undo</button>
        <button data-action="redo" title="Redo">Redo</button>
      </div>
    `

    this.querySelectorAll('button[data-mode]').forEach(btn => {
      btn.onclick = () => {
        store.set({ mode: btn.dataset.mode })
      }
    })

    this.querySelector('[data-action="undo"]').onclick = () => {
      window.dispatchEvent(new CustomEvent('vibebug:undo'))
    }

    this.querySelector('[data-action="redo"]').onclick = () => {
      window.dispatchEvent(new CustomEvent('vibebug:redo'))
    }
  }

  btn(mode, label = mode) {
    const active = store.state.mode === mode ? 'active' : ''
    return `<button class="${active}" data-mode="${mode}">${label}</button>`
  }
}

defineCustomElement(VIBEBUG_TAGS.toolbar, VibeToolbar)
