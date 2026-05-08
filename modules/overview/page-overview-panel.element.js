import { store } from '../../app/store.js'
import { findByDomPath } from '../../utils/dom-path.js'
import { defineCustomElement } from '../../utils/custom-elements.js'
import { VIBEBUG_TAGS } from '../../app/tags.js'

class OverviewPanel extends HTMLElement {
  connectedCallback() {
    store.subscribe(() => this.render())
    this.render()
  }

  render() {
    const records = Object.values(store.state.records)

    this.innerHTML = `
      <div class="panel">
        <h2>Overview</h2>
        ${records.map(r => `
          <div class="item">
            <span title="${escapeAttr(r.elementPath)}">${escapeHtml(r.tagName || r.elementPath)}</span>
            <button data-id="${r.elementPath}">Locate</button>
          </div>
        `).join('') || '<p class="empty">No edits yet</p>'}
      </div>
    `

    this.querySelectorAll('button[data-id]').forEach(button => {
      button.onclick = () => {
        const el = findByDomPath(button.dataset.id)
        if (!el) return

        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
        store.set({ mode: 'design' })
        window.dispatchEvent(new CustomEvent('vibebug:select-element', {
          detail: { element: el }
        }))
      }
    })
  }
}

defineCustomElement(VIBEBUG_TAGS.overviewPanel, OverviewPanel)

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll('"', '&quot;')
}
