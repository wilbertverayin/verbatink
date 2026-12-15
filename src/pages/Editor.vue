<template>
  <q-layout view="hHh lpR fFr">
    <q-header class="vb-header">
      <q-toolbar class="vb-toolbar">
        <img class="vb-logo" src="statics/icons/favicon.svg" alt="" width="32" height="32">
        <q-toolbar-title class="vb-wordmark">
          <span :class="{ 'gt-xs': hasText }">Verbatink</span>
        </q-toolbar-title>
        <q-btn
          v-if="hasText"
          flat
          round
          icon="delete_outline"
          aria-label="Clear page"
          title="Clear page"
          @click="clearPage"
        />
        <q-btn
          v-if="hasText"
          flat
          no-caps
          icon="note_add"
          aria-label="New note"
          @click="newNote"
        >
          <span class="gt-xs q-ml-sm">New</span>
        </q-btn>
        <q-btn
          v-if="hasText"
          flat
          no-caps
          icon="bookmark_border"
          :aria-label="noteId ? 'Update note' : 'Save note'"
          @click="save"
        >
          <span class="gt-xs q-ml-sm">{{ noteId ? 'Update' : 'Save' }}</span>
        </q-btn>
        <q-btn
          flat
          no-caps
          icon="library_books"
          :aria-label="`Saved notes (${notes.length})`"
          @click="notesOpen = !notesOpen"
        >
          <span class="gt-xs q-ml-sm">Notes</span>
          <q-badge v-if="notes.length" class="vb-count" :label="notes.length" />
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="notesOpen"
      side="right"
      show-if-above
      :width="340"
      :breakpoint="1023"
      content-class="vb-drawer"
    >
      <div class="vb-notes">
        <div class="vb-notes__head">
          <h2 class="vb-notes__title">Saved notes</h2>
          <q-btn class="lt-md" flat round dense icon="close" aria-label="Close notes" @click="notesOpen = false" />
        </div>
        <q-input
          v-if="notes.length"
          v-model="query"
          dense
          outlined
          clearable
          placeholder="Search notes"
          aria-label="Search notes"
          class="vb-search"
        >
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
        <ul v-if="filteredNotes.length" class="vb-notes__list">
          <li
            v-for="note in filteredNotes"
            :key="note.uid"
            class="vb-note"
            :class="{ 'is-open': note.uid === noteId }"
          >
            <button type="button" class="vb-note__open" @click="openNote(note)">
              <span class="vb-note__text">{{ note.text }}</span>
              <span class="vb-note__date">{{ formatDate(note.saveDate) }}</span>
            </button>
            <div class="vb-note__actions">
              <q-btn flat round class="vb-icon-btn" icon="content_copy" aria-label="Copy note" @click="copy(note.text)" />
              <q-btn flat round class="vb-icon-btn" icon="delete_outline" aria-label="Delete note" @click="removeNote(note)" />
            </div>
          </li>
        </ul>
        <p v-else-if="notes.length" class="vb-notes__empty">No notes match "{{ query }}".</p>
        <p v-else class="vb-notes__empty">Nothing saved yet. Tap Save and the page shows up here.</p>
        <p class="vb-notes__foot">Notes are kept in this browser only.</p>
      </div>
    </q-drawer>

    <q-page-container>
      <q-page class="vb-page">
        <div class="vb-column">
          <section v-if="isEmpty" class="vb-empty">
            <h1 class="vb-empty__title">Tap the mic and start talking.</h1>
            <p class="vb-empty__body">Each pause starts a new block. Tap a block to fix a word, then copy the whole page in one go.</p>
            <p v-if="!speechSupported" class="vb-empty__warn">Dictation needs Chrome or Edge. You can still type here and hear it read aloud.</p>
            <q-btn flat no-caps icon="edit" label="Type instead" class="vb-link-btn" @click="addBlock" />
          </section>

          <template v-else>
            <ol class="vb-blocks">
              <li
                v-for="(block, index) in blocks"
                :key="block.id"
                class="vb-block"
                :class="{ 'is-fresh': block.fresh, 'is-speaking': speakingId === block.id }"
              >
                <textarea
                  v-model="block.text"
                  v-autosize
                  class="vb-block__text"
                  rows="1"
                  :aria-label="`Block ${index + 1}`"
                />
                <div class="vb-block__actions">
                  <q-btn
                    flat
                    round
                    class="vb-icon-btn"
                    :icon="speakingId === block.id ? 'stop' : 'volume_up'"
                    :aria-label="speakingId === block.id ? 'Stop reading' : 'Read block aloud'"
                    @click="toggleRead(block.id, block.text)"
                  />
                  <q-btn flat round class="vb-icon-btn" icon="close" aria-label="Remove block" @click="removeBlock(index)" />
                </div>
              </li>
              <li v-if="listening" class="vb-block vb-block--live" aria-live="polite">
                <p class="vb-block__wet">{{ interim || 'Listening…' }}</p>
              </li>
            </ol>
            <q-btn v-if="!listening" flat no-caps icon="add" label="Add a block" class="vb-link-btn vb-add" @click="addBlock" />
          </template>
        </div>
      </q-page>
    </q-page-container>

    <q-footer class="vb-dock" :value="!typingOnTouch">
      <div class="vb-dock__inner">
        <q-btn
          flat
          no-caps
          stack
          class="vb-dock__side"
          :icon="speakingId === 'all' ? 'stop' : 'volume_up'"
          :label="speakingId === 'all' ? 'Stop' : 'Read aloud'"
          :disable="!hasText || !ttsSupported"
          @click="toggleRead('all', text)"
        />
        <q-btn
          round
          unelevated
          class="vb-mic"
          :class="{ 'is-listening': listening }"
          :icon="listening ? 'stop' : 'mic'"
          size="lg"
          :aria-label="listening ? 'Stop dictation' : 'Start dictation'"
          :aria-pressed="String(listening)"
          :disable="!speechSupported"
          @click="toggleDictation"
        />
        <q-btn
          flat
          no-caps
          stack
          class="vb-dock__side"
          icon="content_copy"
          label="Copy all"
          :disable="!hasText"
          @click="copy(text)"
        />
      </div>
      <p class="vb-dock__status" aria-live="polite">{{ status }}</p>
    </q-footer>
  </q-layout>
</template>

<script>
import { copyToClipboard, date } from 'quasar'
import { loadNotes, saveNote, deleteNote, loadDraft, saveDraft } from '../notes'

let blockCount = 0
const makeBlock = (text = '', fresh = false) => ({ id: `b${Date.now().toString(36)}${blockCount++}`, text, fresh })
const joinBlocks = (blocks) => blocks.map(block => block.text.trim()).filter(Boolean).join('\n\n')
const splitText = (text) => text.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const fitHeight = (el) => {
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

export default {
  name: 'Editor',
  directives: {
    autosize: { inserted: fitHeight, componentUpdated: fitHeight }
  },
  data () {
    const draft = loadDraft()
    return {
      blocks: draft.blocks.map(text => makeBlock(text)),
      noteId: draft.noteId,
      notes: loadNotes(),
      notesOpen: false,
      query: '',
      listening: false,
      interim: '',
      dictationSession: 0,
      speakingId: null,
      typingOnTouch: false,
      speechSupported: this.$speechToText.supported,
      ttsSupported: this.$speech.supported
    }
  },
  computed: {
    text () {
      return joinBlocks(this.blocks)
    },
    hasText () {
      return this.text.length > 0
    },
    isEmpty () {
      return !this.blocks.length && !this.listening
    },
    isDirty () {
      const current = this.notes.find(note => note.uid === this.noteId)
      return this.hasText && (!current || current.text !== this.text)
    },
    filteredNotes () {
      const query = (this.query || '').trim().toLowerCase()
      return query ? this.notes.filter(note => note.text.toLowerCase().includes(query)) : this.notes
    },
    status () {
      if (this.listening) return 'Listening. Pause to start a new block.'
      if (!this.speechSupported) return 'Dictation is not available in this browser.'
      return ''
    }
  },
  watch: {
    blocks: { deep: true, handler: 'persistDraft' },
    noteId: 'persistDraft'
  },
  mounted () {
    document.addEventListener('focusin', this.trackTyping)
    document.addEventListener('focusout', this.trackTyping)
  },
  beforeDestroy () {
    document.removeEventListener('focusin', this.trackTyping)
    document.removeEventListener('focusout', this.trackTyping)
    this.$speechToText.stop()
    this.$speech.stop()
  },
  methods: {
    trackTyping () {
      setTimeout(() => {
        const field = document.activeElement
        this.typingOnTouch = this.$q.platform.has.touch && Boolean(field) && ['TEXTAREA', 'INPUT'].includes(field.tagName)
      })
    },
    persistDraft () {
      saveDraft({ blocks: this.blocks.map(block => block.text), noteId: this.noteId })
    },
    toggleDictation () {
      if (this.listening) {
        this.$speechToText.stop()
        return
      }
      this.stopReading()
      this.interim = ''
      this.listening = true
      // Results from a cancelled session must not land on the page that replaced it.
      const session = ++this.dictationSession
      const current = () => session === this.dictationSession
      this.$speechToText.start({
        onInterim: (text) => { if (current()) this.interim = text },
        onFinal: (text) => {
          if (!current()) return
          this.interim = ''
          if (text) this.pushBlock(text)
        },
        onEnd: () => {
          if (!current()) return
          if (this.interim) this.pushBlock(this.interim)
          this.interim = ''
          this.listening = false
        },
        onError: (error) => {
          if (!current()) return
          this.listening = false
          this.$notify.error(error.message)
        }
      })
    },
    cancelDictation () {
      if (!this.listening) return
      this.dictationSession++
      this.interim = ''
      this.listening = false
      this.$speechToText.abort()
    },
    pushBlock (text) {
      const block = makeBlock(capitalize(text), true)
      this.blocks.push(block)
      setTimeout(() => { block.fresh = false }, 900)
      this.$nextTick(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }))
    },
    addBlock () {
      this.blocks.push(makeBlock())
      this.$nextTick(() => {
        const fields = this.$el.querySelectorAll('.vb-block__text')
        fields[fields.length - 1].focus()
      })
    },
    removeBlock (index) {
      const list = this.blocks
      const previousId = index > 0 ? list[index - 1].id : null
      const [removed] = list.splice(index, 1)
      this.$notify.undo('Block removed', () => {
        // Skip if the page was replaced (new note, cleared, other note opened) since the removal.
        if (this.blocks !== list || list.includes(removed)) return
        const previousIndex = previousId ? list.findIndex(block => block.id === previousId) : -1
        const at = previousIndex >= 0 ? previousIndex + 1 : Math.min(index, list.length)
        list.splice(at, 0, removed)
      })
    },
    confirm (title, message, okLabel) {
      return new Promise((resolve) => {
        this.$q.dialog({
          title,
          message,
          class: 'vb-dialog',
          cancel: { flat: true, noCaps: true, label: 'Cancel', color: 'accent' },
          ok: { unelevated: true, noCaps: true, label: okLabel, color: 'negative' }
        })
          .onOk(() => resolve(true))
          .onCancel(() => resolve(false))
      })
    },
    resetPage () {
      this.cancelDictation()
      this.stopReading()
      this.blocks = []
      this.noteId = null
    },
    async clearPage () {
      const confirmed = await this.confirm('Clear this page?', 'Everything on this page will be removed. Saved notes are not affected.', 'Clear page')
      if (!confirmed) return
      this.resetPage()
      this.$notify.success('Page cleared')
    },
    storeNote () {
      const note = saveNote({ id: this.noteId, text: this.text })
      this.noteId = note.uid
      this.notes = loadNotes()
    },
    save () {
      this.storeNote()
      this.$notify.success('Saved to notes')
    },
    newNote () {
      const saved = this.isDirty
      if (saved) this.storeNote()
      this.resetPage()
      this.$notify.success(saved ? 'Saved. Started a new note' : 'Started a new note')
    },
    openNote (note) {
      if (this.$q.screen.lt.md) this.notesOpen = false
      if (note.uid === this.noteId) return
      // Save unsaved work first, as New does: an undo toast alone loses it once the toast times out.
      const saved = this.isDirty
      if (saved) this.storeNote()
      this.cancelDictation()
      this.stopReading()
      this.blocks = splitText(note.text).map(text => makeBlock(text))
      this.noteId = note.uid
      if (saved) this.$notify.success('Saved your page. Opened the note')
    },
    async removeNote (note) {
      const preview = note.text.length > 60 ? `${note.text.slice(0, 60)}…` : note.text
      const confirmed = await this.confirm('Delete this note?', `"${preview}" will be deleted from this browser.`, 'Delete')
      if (!confirmed) return
      deleteNote(note.uid)
      this.notes = loadNotes()
      if (this.noteId === note.uid) this.noteId = null
      this.$notify.success('Note deleted')
    },
    copy (text) {
      copyToClipboard(text)
        .then(() => this.$notify.success('Copied'))
        .catch(() => this.$notify.error('Copy failed. Select the text and copy it by hand.'))
    },
    toggleRead (id, text) {
      if (this.speakingId === id) {
        this.stopReading()
        return
      }
      if (!text.trim()) return
      this.speakingId = id
      this.$speech.speak(text)
        .catch(error => this.$notify.error(error.message))
        .then(() => {
          if (this.speakingId === id) this.speakingId = null
        })
    },
    stopReading () {
      this.$speech.stop()
      this.speakingId = null
    },
    formatDate (value) {
      return date.formatDate(new Date(value), 'MMM D, YYYY, h:mm A')
    }
  }
}
</script>
