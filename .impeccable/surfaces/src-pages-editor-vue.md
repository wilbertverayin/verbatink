---
version: 1
slug: "src-pages-editor-vue"
primary_target: "src/pages/Editor.vue"
related_targets: []
---

# Surface: editor (src/pages/Editor.vue)

Scope: the single Verbatink screen: dictation blocks, read-aloud, copy, saved notes panel. Mode: Operate. Audience and job: PRODUCT.md (quick dictation, then copy elsewhere). Constraints: Quasar v1, web only, localStorage key SCRIBESPEAK_NOTES kept, relative asset paths.

## Direction contract

- **THESIS:** Dictation as a stack of spoken takes: every pause ends a block you can fix, hear or drop. Refuses the category default of one giant textarea with a row of colored buttons.
- **OWN-WORLD:** Deep teal shell (#14403A) carrying the teal-tile logo, cream ground (#F5F1E8), blocks on warm paper (#FFFDF8) with hairline borders, ink text (#0F2A27), brand teal (#2BB3A3) reserved for the mic and live listening. One system sans. Signature move: wet ink. Words still being heard show in teal italic inside the live block and settle into ink when the browser finalizes them.
- **STORY:** The visitor sees an empty page that tells them to tap the mic, speaks, watches blocks stack up, fixes a word in place, taps Copy all and leaves. Save keeps the stack as a note in the side panel.
- **FIRST VIEWPORT:** Teal header: logo, name, Notes button with count. Cream page: centered column (max 42rem) of blocks, or the teaching empty state. Docked bottom bar: Read aloud left, large round teal mic center, Copy all right. Save and Clear live in the header once blocks exist.
- **FORM:** Speech blocks, dealt structure 6 of 7 (thread of blocks with composer dock). seed: none (unavailable)
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Language stays en-US; a language picker is out of scope.
