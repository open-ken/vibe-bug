import { store } from '../../app/store.js'
import { getDomPath } from '../../utils/dom-path.js'
import { defineCustomElement } from '../../utils/custom-elements.js'
import { VIBEBUG_TAGS } from '../../app/tags.js'

class CommentPanel extends HTMLElement {
  connectedCallback() {
    store.subscribe(() => this.render())
    this.render()
  }

  render() {
    const comments = store.state.comments

    this.innerHTML = `
      <div class="panel">
        <h2>Comments</h2>
        <textarea id="input" placeholder="Leave a note on the selected element"></textarea>
        <button id="add">Add</button>
        <div class="comments">
          ${comments.map(comment => `
            <article class="comment">
              <p>${escapeHtml(comment.text)}</p>
              <small>${escapeHtml(comment.path)}</small>
            </article>
          `).join('')}
        </div>
      </div>
    `

    this.querySelector('#add').onclick = () => {
      const text = this.querySelector('#input').value.trim()
      const el = store.state.selected
      if (!text || !el) return

      store.addComment({
        id: Date.now(),
        text,
        path: getDomPath(el)
      })
    }
  }
}

defineCustomElement(VIBEBUG_TAGS.commentPanel, CommentPanel)

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
