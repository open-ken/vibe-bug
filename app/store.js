export function createStore(initialState = {}) {
  return {
    state: {
      mode: 'design',
      selected: null,
      records: {},
      comments: [],
      ui: {
        panelPinned: false,
        panelSide: 'right',
        overviewOpen: true,
        commentsOpen: false
      },
      ...initialState
    },

    listeners: [],

    set(partial) {
      this.state = { ...this.state, ...partial }
      this.emit()
    },

    updateRecord(id, data) {
      this.state = {
        ...this.state,
        records: {
          ...this.state.records,
          [id]: {
            ...this.state.records[id],
            ...data
          }
        }
      }
      this.emit()
    },

    addComment(comment) {
      this.state = {
        ...this.state,
        comments: [...this.state.comments, comment]
      }
      this.emit()
    },

    subscribe(fn) {
      this.listeners.push(fn)
      return () => {
        this.listeners = this.listeners.filter(listener => listener !== fn)
      }
    },

    emit() {
      this.listeners.forEach(fn => fn(this.state))
    }
  }
}

export const store = createStore()
