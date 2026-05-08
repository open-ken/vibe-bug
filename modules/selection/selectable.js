import { store } from '../../app/store.js'
import { getDomPath } from '../../utils/dom-path.js'

export function bindSelection(visbug) {
  document.addEventListener('click', e => {
    const el = e.target

    visbug.select(el)

    const id = getDomPath(el)

    store.set({
      selected: el
    })

    store.updateRecord(id, {
      elementPath: id,
      text: el.innerText
    })
  })
}
