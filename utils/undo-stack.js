export class UndoStack {
  constructor(limit = 50) {
    this.limit = limit
    this.items = []
    this.redoItems = []
  }

  push(entry) {
    this.items.push(entry)
    this.redoItems = []

    if (this.items.length > this.limit) {
      this.items.shift()
    }
  }

  undo() {
    const entry = this.items.pop()
    if (!entry) return false

    entry.undo()
    this.redoItems.push(entry)
    return true
  }

  redo() {
    const entry = this.redoItems.pop()
    if (!entry) return false

    entry.redo()
    this.items.push(entry)
    return true
  }
}
