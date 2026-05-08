export function defineCustomElement(name, constructor, registry = globalThis.customElements) {
  if (!registry || registry.get(name)) {
    return false
  }

  registry.define(name, constructor)
  return true
}
