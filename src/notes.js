import { LocalStorage, uid } from 'quasar'

const NOTES_KEY = 'SCRIBESPEAK_NOTES'
const DRAFT_KEY = 'VERBATINK_DRAFT'

const readAll = () => LocalStorage.getItem(NOTES_KEY) || {}

export const loadNotes = () => Object.values(readAll())
  .sort((a, b) => new Date(b.saveDate) - new Date(a.saveDate))

export function saveNote ({ id, text }) {
  const all = readAll()
  const noteId = id || uid()
  all[noteId] = { uid: noteId, text, saveDate: new Date() }
  LocalStorage.set(NOTES_KEY, all)
  return all[noteId]
}

export function deleteNote (id) {
  const all = readAll()
  const removed = all[id]
  delete all[id]
  LocalStorage.set(NOTES_KEY, all)
  return removed
}

export function restoreNote (note) {
  const all = readAll()
  all[note.uid] = note
  LocalStorage.set(NOTES_KEY, all)
}

export const loadDraft = () => LocalStorage.getItem(DRAFT_KEY) || { blocks: [], noteId: null }

export const saveDraft = (draft) => LocalStorage.set(DRAFT_KEY, draft)
