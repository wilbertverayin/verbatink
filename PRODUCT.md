# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone on a phone or laptop who would rather talk than type: they dictate a thought, a message or a draft, glance over the words, then copy them into another app (a chat, an email, a doc). Secondary use: pasting or typing text and hearing it read aloud.

## Product Purpose

Verbatink turns speech into text word for word and reads text aloud, in the browser, free, with no account. Success is a person going from opening the page to copied text in a few seconds, without learning anything.

## Positioning

No sign-up, no server: dictation and read-aloud use the browser's own speech engines, and notes stay in the browser's local storage.

## Operating Context

Opened from a bookmark or the installed PWA, often on a phone held in one hand, often mid-task in another app. Sessions are short. Copy to clipboard is the usual exit.

## Capabilities and Constraints

- Speech to text through the Web Speech API (`SpeechRecognition`, Chrome and Edge; not available in every browser). Language is fixed to en-US.
- Text to speech through `speechSynthesis`.
- Notes are saved in localStorage under the key `SCRIBESPEAK_NOTES`; keep that key so existing notes survive.
- Stack: Quasar v1 (Vue 2) SPA, served from GitHub Pages at https://wilbertverayin.com/verbatink/ with relative asset paths.
- Web only. The Cordova code stays in the repo but is not designed or tested for.

## Brand Commitments

- Name: Verbatink. Logo: the microphone-pen mark in `src/statics/icons/favicon.svg` (logo 87, chosen over many rounds; do not reopen).
- Colors already committed in the manifest and logo: teal `#2BB3A3`, cream `#F5F1E8`, cream ink on the teal tile.
- Voice: plain and short ("Speak and it writes, word for word. Type and it reads aloud.").

## Evidence on Hand

No testimonials, usage numbers or press. Do not invent any.

## Product Principles

1. The text is the product: the words on screen get the space, controls stay out of the way.
2. One obvious action at a time: dictate, then copy.
3. Never lose words: drafts survive a reload, deletes can be undone.
4. Say plainly when the browser cannot do something.
