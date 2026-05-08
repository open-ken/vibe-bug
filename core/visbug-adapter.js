export async function initVisBug() {
  const vb = window.__visbug__ || window.visbug

  if (!vb) {
    return createNativeAdapter()
  }

  return {
    select: el => vb.selection?.select?.(el),
    hover: el => vb.selection?.hover?.(el),
    move: delta => vb.actions?.move?.(delta),
    measure: () => vb.tools?.rulers?.enable?.(),

    setStyle(el, style) {
      Object.entries(style).forEach(([k, v]) => {
        el.style[k] = v
      })
    },

    getSelected() {
      return vb.selection?.selected || null
    }
  }
}

function createNativeAdapter() {
  let selected = null

  return {
    select(el) {
      selected?.removeAttribute?.('data-vibebug-selected')
      selected = el
      selected?.setAttribute?.('data-vibebug-selected', 'true')
    },
    hover() {},
    move() {},
    measure() {},
    setStyle(el, style) {
      Object.entries(style).forEach(([k, v]) => {
        el.style[k] = v
      })
    },
    getSelected() {
      return selected
    }
  }
}
