import { initVisBug } from './core/visbug-adapter.js'
import { getDomPath, findByDomPath } from './utils/dom-path.js'
import { loadState, saveState } from './utils/storage.js'
import { writeStyles } from './core/style-writer.js'
import { UndoStack } from './utils/undo-stack.js'

const ROOT_ID = 'vibebug-root'
const PAGE_STYLE_ID = 'vibebug-page-style'
const undoStack = new UndoStack()

let visbug = null
let selectedElement = null
let state = {
  mode: 'select',
  records: {},
  comments: []
}
let root = null
let shadow = null

init().catch(error => {
  console.error('[VibeBug] failed to initialize', error)
})

async function init() {
  root = document.getElementById(ROOT_ID)
  if (root) {
    toggle()
    return
  }

  visbug = await initVisBug()
  state = {
    ...state,
    ...(await loadState() || {})
  }

  injectPageStyles()
  mount()
  render()

  document.addEventListener('click', handlePageClick, true)
  window.addEventListener('vibebug:toggle', toggle)
}

function mount() {
  root = document.createElement('div')
  root.id = ROOT_ID
  root.style.position = 'fixed'
  root.style.top = '0'
  root.style.right = '0'
  root.style.zIndex = '2147483647'

  shadow = root.attachShadow
    ? root.attachShadow({ mode: 'open' })
    : root

  document.documentElement.appendChild(root)
}

function toggle() {
  const host = document.getElementById(ROOT_ID)
  if (host) {
    host.hidden = !host.hidden
  }
}

function handlePageClick(event) {
  if (!root || root.hidden || state.mode !== 'select') return
  if (event.composedPath().includes(root)) return

  const element = event.target
  if (!(element instanceof HTMLElement)) return

  event.preventDefault()
  event.stopPropagation()
  selectElement(element)
}

function selectElement(element) {
  selectedElement?.removeAttribute('data-vibebug-selected')
  selectedElement = element
  visbug.select(element)
  selectedElement.setAttribute('data-vibebug-selected', 'true')

  const path = getDomPath(element)
  state.records[path] = {
    elementPath: path,
    tagName: element.tagName.toLowerCase(),
    text: getElementText(element),
    style: element.getAttribute('style') || ''
  }

  persist()
  render()
}

function render() {
  const styleUrl = getRuntimeUrl('styles/global.css')
  const records = Object.values(state.records)

  shadow.innerHTML = `
    <link rel="stylesheet" href="${styleUrl}">
    <section class="vibebug-shell" aria-label="VibeBug">
      <div class="toolbar">
        <strong>VibeBug</strong>
        <button class="${state.mode === 'select' ? 'active' : ''}" data-action="select">Select</button>
        <button data-action="undo">Undo</button>
        <button data-action="redo">Redo</button>
        <button data-action="hide">Hide</button>
      </div>
      <div class="vibebug-panels">
        ${renderStylePanel()}
        <div class="panel">
          <h2>Overview</h2>
          ${records.map(record => `
            <div class="item">
              <span title="${escapeAttr(record.elementPath)}">${escapeHtml(record.tagName || record.elementPath)}</span>
              <button data-locate="${escapeAttr(record.elementPath)}">Locate</button>
            </div>
          `).join('') || '<p class="empty">No edits yet</p>'}
        </div>
        <div class="panel">
          <h2>Comments</h2>
          <textarea id="vibebug-comment" placeholder="Leave a note on the selected element"></textarea>
          <button data-action="add-comment">Add</button>
          <div class="comments">
            ${state.comments.map(comment => `
              <article class="comment">
                <p>${escapeHtml(comment.text)}</p>
                <small>${escapeHtml(comment.path)}</small>
              </article>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `

  bindUi()
}

function renderStylePanel() {
  if (!selectedElement) {
    return '<div class="panel empty">Select an element on the page</div>'
  }

  const computed = getComputedStyle(selectedElement)

  return `
    <div class="panel">
      <h2>Style</h2>
      <label>Text <input id="vibebug-text" value="${escapeAttr(getElementText(selectedElement))}"></label>
      <label>Width <input id="vibebug-width" type="number" min="0" value="${selectedElement.offsetWidth}"></label>
      <label>Opacity <input id="vibebug-opacity" type="range" min="0" max="100" value="${Math.round(Number(computed.opacity) * 100)}"></label>
      <label>Text color <input id="vibebug-color" type="color" value="${rgbToHex(computed.color)}"></label>
      <label>Background <input id="vibebug-background" type="color" value="${rgbToHex(computed.backgroundColor)}"></label>
    </div>
  `
}

function bindUi() {
  shadow.querySelector('[data-action="select"]')?.addEventListener('click', () => {
    state.mode = 'select'
    render()
  })

  shadow.querySelector('[data-action="undo"]')?.addEventListener('click', () => {
    undoStack.undo()
    recordSelectedElement()
    render()
  })

  shadow.querySelector('[data-action="redo"]')?.addEventListener('click', () => {
    undoStack.redo()
    recordSelectedElement()
    render()
  })

  shadow.querySelector('[data-action="hide"]')?.addEventListener('click', toggle)

  shadow.querySelector('[data-action="add-comment"]')?.addEventListener('click', () => {
    const input = shadow.getElementById('vibebug-comment')
    const text = input?.value.trim()
    if (!text || !selectedElement) return

    state.comments.push({
      id: Date.now(),
      text,
      path: getDomPath(selectedElement)
    })
    persist()
    render()
  })

  shadow.querySelectorAll('[data-locate]').forEach(button => {
    button.addEventListener('click', () => {
      const element = findByDomPath(button.dataset.locate)
      if (!element) return

      element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
      selectElement(element)
    })
  })

  bindSelectedInputs()
}

function bindSelectedInputs() {
  if (!selectedElement) return

  shadow.getElementById('vibebug-text')?.addEventListener('input', event => {
    selectedElement.innerText = event.target.value
    recordSelectedElement()
  })

  shadow.getElementById('vibebug-width')?.addEventListener('input', event => {
    writeSelectedStyles({ width: `${event.target.value}px` })
  })

  shadow.getElementById('vibebug-opacity')?.addEventListener('input', event => {
    writeSelectedStyles({ opacity: String(event.target.value / 100) })
  })

  shadow.getElementById('vibebug-color')?.addEventListener('input', event => {
    writeSelectedStyles({ color: event.target.value })
  })

  shadow.getElementById('vibebug-background')?.addEventListener('input', event => {
    writeSelectedStyles({ backgroundColor: event.target.value })
  })
}

function writeSelectedStyles(styles) {
  if (!selectedElement) return

  writeStyles(selectedElement, styles, undoStack)
  recordSelectedElement()
}

function recordSelectedElement() {
  if (!selectedElement) return

  const path = getDomPath(selectedElement)
  state.records[path] = {
    elementPath: path,
    tagName: selectedElement.tagName.toLowerCase(),
    text: getElementText(selectedElement),
    style: selectedElement.getAttribute('style') || ''
  }
  persist()
}

function persist() {
  saveState(state)
}

function injectPageStyles() {
  if (document.getElementById(PAGE_STYLE_ID)) return

  const style = document.createElement('style')
  style.id = PAGE_STYLE_ID
  style.textContent = `
    [data-vibebug-selected="true"] {
      outline: 2px solid #25b99a !important;
      outline-offset: 2px !important;
    }
  `
  ;(document.head || document.documentElement).appendChild(style)
}

function getElementText(element) {
  return element.innerText || element.textContent || ''
}

function getRuntimeUrl(path) {
  return globalThis.chrome?.runtime?.getURL
    ? chrome.runtime.getURL(path)
    : path
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll('"', '&quot;')
}

function rgbToHex(value) {
  const match = value.match(/\d+/g)
  if (!match || match.length < 3) return '#ffffff'

  return `#${match
    .slice(0, 3)
    .map(part => Number(part).toString(16).padStart(2, '0'))
    .join('')}`
}
