export function createStylePatch(element, nextStyles) {
  const before = {}
  const after = {}

  Object.entries(nextStyles).forEach(([property, value]) => {
    before[property] = element.style[property] || ''
    after[property] = value
  })

  return {
    element,
    before,
    after
  }
}

export function applyStylePatch(element, styles) {
  Object.entries(styles).forEach(([property, value]) => {
    element.style[property] = value
  })
}

export function writeStyles(element, nextStyles, undoStack) {
  if (!element) return null

  const patch = createStylePatch(element, nextStyles)
  applyStylePatch(element, patch.after)

  if (undoStack) {
    undoStack.push({
      undo: () => applyStylePatch(element, patch.before),
      redo: () => applyStylePatch(element, patch.after)
    })
  }

  return patch
}
