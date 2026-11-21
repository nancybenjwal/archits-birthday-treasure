# Production cleanup review

## Final release review — 21 November 2026

This review preserves the approved design and the uncommitted final Family video
update. Earlier sections below record the previous cleanup, not outstanding work.

- Final source IDs: Aai `MmWZ1G-Arcw`, Baba `FgvYIDfX1VU`, Family `RYGh4h-xORQ`,
  Friends `9KG-6R02wUQ`; childhood clip `RyV7dOD0bqw` is unchanged. The old
  `mvxDH32p0Vw` test ID is absent from production imports and bundles.
- No additional bulk deletion was necessary. Archived prototype documentation,
  source manifests, original handwritten documents and regression fixtures remain
  intentionally retained. Temporary UI previews and unused Aai reading copies were
  already retired. No preview pages ship in the static output.
- One semantic lint fix changes an unreassigned test variable from `let` to `const`
  in `src/test/chapter-integration.test.tsx`; no application behavior changes.
- Strict TypeScript passes. Application tests: 164/164; the affected integration
  file passes 13/13 again. The retained Node engine suite passes 5/5 and exhaustive
  verification covers 1,474,560 configurations per board, one winner and 12 minimum
  edits for each of the three boards.
- Clean `npm run build:pages` passes. Published `dist/client` contains `index.html`
  and 18,969,128 bytes total. All 62 unique photo files match their source hashes;
  every public asset is present unchanged. No original photo/audio folders,
  solver, parent preview or development restart UI is deployed.
- Production browser checks at `/archits-birthday-treasure/` use isolated storage.
  The actual welcome, Chapter 1 clues/chest/phrase/ending, Chapter 2 two-chance
  puzzle and refreshed handoff, Chapter 3 melody/diya/replay, and Chapter 4 album
  and final gift flow pass through real controls. The physical treasure hunt uses
  its known configured answer; physical chocolates/chits cannot be inspected.
- All five real YouTube players play unmuted, pause/resume, end, and are destroyed
  on Close. End events were tested by seeking near the end, not by watching each
  full recording. Audio state was observed automatically, not listened to.
  Background music pauses/restores and saved parent/section watching is independent.
- Chapter 4 layouts and original document proportions pass at 1920×1080,
  1366×768, 390×844 and 844×390. Desktop landing/gallery fit the viewport;
  mobile scrolls naturally with no horizontal overflow.
- Full lint still fails on 2,499 existing formatting errors and 17 warnings.
  With only the formatting rule disabled, lint has zero errors and 17 warnings.
  Avoid a broad formatting or effect-lifecycle rewrite for this release.
- Console/network smoke checks found no application exceptions, console errors,
  React warnings or missing local resources. Two nonblocking YouTube iframe
  permission warnings remain (`web-share` and allow/allowfullscreen precedence).
- GitHub Pages configuration is unchanged: main pushes deploy `dist/client`.
  Generated builds and source originals remain ignored; no obvious credential
  signatures or unexpected large Git-eligible files were found. The two existing
  assets above 1 MiB are the required piano OGG and crew illustration.
- Browser reset checks confirm Chapter 1 cancel/accept, Chapter 2 restart,
  development-only Chapter 4 restart from the gift screen, and entire-adventure
  reset preserve the intended other-chapter/audio state. All five video categories
  also pass mobile playback/Close checks, including landscape playback.
- Approved release follow-up: the entire-adventure confirmation now says
  "All four chapters will reset". The focused confirmation regression checks
  this wording; reset behavior and audio/progress logic remain unchanged.

No commit, push, merge, rebase or deployment was performed in this review.

No commit, push, merge or deployment was performed. Existing uncommitted paired-route,
gallery and fullscreen-video work was preserved; the Git diff includes those earlier
approved changes as well as this cleanup.

## Removed

- Retired runnable apps, HTML, CSS, servers and obsolete demo tests under
  `prototypes/goomba-sangeet-dwaar`, `prototypes/pikachu-return-route`,
  `prototypes/pikachu-chit-ka-jawaab`, `prototypes/pikachu-paired-route`, and
  `prototypes/chapter-four-memory-album`. Their documentation remains.
- Retired `src/game/reply` movement engine and declarations, after confirming
  production imports use `src/game/paired`. A captured legacy v2 session now
  exercises migration without depending on the obsolete engine.
- `public/images/pikachu.png`, a byte-identical duplicate of the retained
  imported `src/assets/pikachu-courier.png`.
- Obsolete inline-video Replay/presentation branches, unused inline-frame CSS,
  an unused album caption alias and two obsolete chat-viewer copy keys.

82 temporary/retired files were removed, including ignored preview caches;
32 were tracked files. Removed files were copied to the temporary local recovery
folder `/tmp/archit-production-cleanup-archive`, outside the repository.

## Retained and reorganised

- Exhaustive paired-route solver and useful five-test engine suite now live in
  `src/test/support` and `src/test/paired`, importing the actual production engine.
- Seven album regressions now render `MemoryAlbum` directly instead of a preview app.
- All project instructions, provenance, Aai's original descriptions and historical
  design/proof documents remain. README and AGENTS checkpoints identify archived demos.
- The original album kit and photo-preparation script remain for factual mapping
  and reproducible image generation. All 62 original photographs remain ignored
  under `source-memories`; all 62 deployed copies are unchanged.
- Optional recording support, supplied artwork/audio, Lovable-compatible UI tooling,
  framework configuration and lockfiles remain. No dependencies were removed where
  their tooling/Lovable purpose was uncertain.
- The Chapter 4 development restart remains in source because it is intentional
  reset functionality. Its control is absent from production output.

## Verification

- TypeScript: passed, including `--noUnusedLocals --noUnusedParameters`.
- Application tests: 153/153 passed with two workers and a 15-second timeout.
  The initial default parallel run had three timeout failures; no assertions or
  gameplay code were changed to obtain the controlled passing run.
- Final focused prologue tests: 7/7 passed after removing obsolete copy keys.
- Retained engine suite: 5/5 passed. Exhaustive verification checks 1,474,560
  canonical arrangements per paired board: exactly one winner each, 12 minimum edits.
- Clean `npm run build:pages`: passed. Published directory is `dist/client`;
  entry is `index.html`, with JavaScript, fonts, music and photographs.
- Static output: 14,074,957 bytes (13.4 MiB). All 62 deployed image hashes match
  their public sources and all 62 decoded successfully through HTTP at the Pages base.
- No standalone preview HTML, solver/proof pages, original photographs, development
  preview or Chapter 4 development restart control is included in the published output.
- Production browser checks used isolated storage at
  `/archits-birthday-treasure/`: Chapter 1 room/Voyage, Chapter 2 failed run and
  refresh persistence, and actual Chapter 3 melody/diya completion and unlocking passed.
  Test saves were used to reach chapters; this was focused regression checking,
  not a repeated fresh full-adventure playthrough.
- Gallery enlargement, returning to Messages, saved position and refresh passed
  at 1366×768 and 390×844. Desktop gallery had no page scrolling; neither width
  had horizontal overflow. No application exceptions in the final layout checks.
- Childhood, parents, Family and Friends YouTube players loaded their configured
  IDs, reported PLAYING, advanced beyond three seconds unmuted, filled the viewport
  and were destroyed on Close. This is automated playback observation, not listening
  to audio. Full video completion was not re-watched in this cleanup; ended-only
  watched tracking remains covered by regression tests and previous playback QA.
- Pages base and deployment workflow are unchanged. Main pushes automatically
  deploy; manual workflow dispatch remains supported. No workflow was triggered.
- `git diff --check` passed. No generated output, original photos/audio or obvious
  credential patterns were found among Git-eligible files. No dependency installation,
  broad formatting pass or unrelated lint cleanup was performed.

## Before authorising a push

The current working tree intentionally contains earlier approved integration work,
62 optimised photographs and this cleanup. Review them together before staging.
The photographs total 7,604,143 bytes; the largest is 532,932 bytes. Existing Git-eligible
files above 1 MB are `public/audio/emotional_piano.ogg` (3,852,336 bytes) and
`src/assets/crew-figures.png` (1,227,724 bytes), both retained production assets.
Originals and build outputs are excluded. No application blocker was reproduced.
Browser autoplay and YouTube availability still depend on the browser/service;
the manual Play/Retry recovery controls remain intact.

## Follow-up: temporary album handover kit retired

On 19 November 2026 the source manifest was moved unchanged to
`scripts/data/memory-album-source.json`, and the preparation script/provenance
regression test were updated. Aai's original descriptions are preserved there;
they were not present in the runtime album JSON. Historical instructions remain
in `docs/memory-album-handover.md`. Every CSV value matched the JSON, so the CSV
was redundant. The original four-file kit was backed up outside the repository
at `/tmp/archit-handover-kit-backup-2026-11-19`, then the root folder was removed.
This supersedes the earlier recommendation to retain the temporary kit folder.
No photos, approved captions, runtime behavior or deployment configuration changed.
