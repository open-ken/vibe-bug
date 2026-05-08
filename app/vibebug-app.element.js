import { store } from './store.js'
import { getDomPath } from '../utils/dom-path.js'
import { loadState, saveState } from '../utils/storage.js'
import '../modules/toolbar/top-toolbar.element.js'
import '../modules/style-panel/style-panel.element.js'
import '../modules/overview/page-overview-panel.element.js'
import '../modules/comment/comment-panel.element.js'
import { defineCustomElement } from '../utils/custom-elements.js'
import { VIBEBUG_TAGS } from './tags.js'

class VibeBugApp extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.handlePageClick = this.handlePageClick.bind(this)
    this.handleSelectElement = this.handleSelectElement.bind(this)
    this.handleToggle = this.handleToggle.bind(this)
  }

  async setVisBug(vb) {
    this.visbug = vb

    const saved = await loadState()
    if (saved) {
      store.set(saved)
    }

    this.init()
  }

  init() {
    this.render()
    this.injectPageStyles()

    document.addEventListener('click', this.handlePageClick, true)
    window.addEventListener('vibebug:select-element', this.handleSelectElement)
    window.addEventListener('vibebug:toggle', this.handleToggle)
    store.subscribe(state => saveState(state))
  }

  handlePageClick(event) {
    if (!['design', 'comment'].includes(store.state.mode)) return
    if (event.composedPath().includes(this)) return

    const el = event.target
    if (!(el instanceof HTMLElement)) return

    event.preventDefault()
    event.stopPropagation()

    this.selectElement(el)
  }

  handleSelectElement(event) {
    this.selectElement(event.detail.element)
  }

  handleToggle() {
    this.hidden = !this.hidden
  }

  selectElement(el) {
    if (!(el instanceof HTMLElement)) return

    this.visbug.select(el)

    const id = getDomPath(el)
    store.set({ selected: el })
    store.updateRecord(id, {
      elementPath: id,
      tagName: el.tagName.toLowerCase(),
      text: el.innerText || el.textContent || ''
    })
  }

  injectPageStyles() {
    if (document.getElementById('vibebug-page-style')) return

    const style = document.createElement('style')
    style.id = 'vibebug-page-style'
    style.textContent = `
      [data-vibebug-selected="true"] {
        outline: 2px solid #25b99a !important;
        outline-offset: 2px !important;
      }
    `
    document.head.appendChild(style)
  }

  render() {
    const styleUrl = getRuntimeUrl('styles/global.css')

    this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="${styleUrl}">
      <section class="vibebug-shell" aria-label="VibeBug">
        <${VIBEBUG_TAGS.toolbar}></${VIBEBUG_TAGS.toolbar}>
        <div class="vibebug-panels">
          <${VIBEBUG_TAGS.stylePanel}></${VIBEBUG_TAGS.stylePanel}>
          <${VIBEBUG_TAGS.overviewPanel}></${VIBEBUG_TAGS.overviewPanel}>
          <${VIBEBUG_TAGS.commentPanel}></${VIBEBUG_TAGS.commentPanel}>
        </div>
      </section>
    `
  }
}

defineCustomElement(VIBEBUG_TAGS.app, VibeBugApp)

function getRuntimeUrl(path) {
  return globalThis.chrome?.runtime?.getURL
    ? chrome.runtime.getURL(path)
    : path
}
