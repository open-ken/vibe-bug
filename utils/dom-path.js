export function getDomPath(element) {
  if (!element || element.nodeType !== 1) {
    return ''
  }

  if (element.id) {
    return `#${cssEscape(element.id)}`
  }

  const parts = []
  let current = element

  while (current && current.nodeType === 1 && current.tagName) {
    if (current.id) {
      parts.unshift(`#${cssEscape(current.id)}`)
      break
    }

    parts.unshift(getElementSelector(current))
    current = current.parentElement
  }

  return parts.join(' > ')
}

export function findByDomPath(path, root = document) {
  if (!path) return null

  try {
    return root.querySelector(path)
  } catch {
    return null
  }
}

function getElementSelector(element) {
  const tag = element.tagName.toLowerCase()
  const className = Array.from(element.classList || [])
    .filter(Boolean)
    .slice(0, 2)
    .map(name => `.${cssEscape(name)}`)
    .join('')

  const index = getNthOfType(element)
  const nth = index > 1 ? `:nth-of-type(${index})` : ''

  return `${tag}${className}${nth}`
}

function getNthOfType(element) {
  if (!element.parentElement) return 1

  return Array.from(element.parentElement.children || [])
    .filter(child => child.tagName === element.tagName)
    .indexOf(element) + 1
}

function cssEscape(value) {
  if (globalThis.CSS?.escape) {
    return globalThis.CSS.escape(value)
  }

  return String(value).replace(/[^a-zA-Z0-9_-]/g, char => `\\${char}`)
}
