const KEY = 'vibebug:mvp-state'

export async function loadState() {
  if (globalThis.chrome?.storage?.local) {
    const data = await chrome.storage.local.get(KEY)
    return data[KEY] || null
  }

  const raw = globalThis.localStorage?.getItem(KEY)
  return raw ? JSON.parse(raw) : null
}

export async function saveState(state) {
  const serializable = {
    mode: state.mode,
    records: state.records,
    comments: state.comments,
    ui: state.ui
  }

  if (globalThis.chrome?.storage?.local) {
    await chrome.storage.local.set({ [KEY]: serializable })
    return
  }

  globalThis.localStorage?.setItem(KEY, JSON.stringify(serializable))
}
