# Chapter 4 local memory album

Local hosting was approved on 17 November 2026. Chapter 4 now opens the album
after Aai & Baba's envelope animation and before their existing video. The
video can be opened immediately. Family/Friends videos, the final gift, earlier
chapters and the original saved-progress key are unchanged.

## Hosting assessment

All figures below are decimal MB (1 MB = 1,000,000 bytes).

| Item | Bytes | MB |
|---|---:|---:|
| Original 62 photographs | 10,334,047 | 10.33 |
| Optimized deployed copies | 7,604,143 | 7.60 |
| Existing tracked working files, before this task | 6,900,365 | 6.90 |
| Existing Git metadata/history, before this task | 43,884,755 | 43.88 |
| Existing static build, before photos | 6,376,392 | 6.38 |
| Estimated build with unoptimized photos | 16,710,439 | 16.71 |
| Final `dist/client/` build | 14,024,141 | 14.02 |

The 26.4% photo reduction uses 60 WebP copies at quality 82; two already-efficient
JPEGs remain byte-identical because conversion was larger. No image was upscaled
or cropped. The largest file is U10_Family_Animal_Encounter_Outdoors.jpeg,
532,932 bytes; U11_Archit_Outdoor_Selfie_With_Friend.jpeg is 530,613 bytes. They
were the largest originals and remain the largest deployed files. These are
reasonable per-photo payloads, but are not loaded on the opening page.

GitHub Pages allows published sites up to 1 GB and documents a soft 100 GB/month
bandwidth limit. The final site uses about 1.4% of the size allowance. This small
personal album is suitable for Pages. Photos on the published site are public.
Official limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

`vite.config.ts` retains `/archits-birthday-treasure/` in Pages mode. The existing
workflow still builds with `npm run build:pages` and publishes `dist/client/`.
No workflow, framework, routing or deployment configuration changes were needed.
Photo URLs use `import.meta.env.BASE_URL`; no Google Drive/Cloudinary requests,
backend, base64 image strings or extra dependencies are involved.

## Files and photo preparation

- Exact original downloads, including their folder hierarchy, are preserved in
  ignored `source-memories/`, outside public/src and deployment. Copies were
  hash-verified before originals were removed from public. Back up that local
  folder independently; Git intentionally does not include it.
- `public/memories/` contains exactly the 62 deployable copies in two clean
  category folders. No original download-folder duplicates are deployed.
- `src/game/memoryAlbumData.json` preserves every original filename, ID, title,
  caption and order from the supplied kit. It records deployed paths/dimensions
  and original/applied orientation separately. Unknown events receive a neutral
  caption instead of invented details.
- `scripts/prepare-memory-album.py` reproducibly prepares copies with the already
  available Pillow package. Run `python3 scripts/prepare-memory-album.py` from
  this checkout when originals change; a normal Pages build does not need Pillow.
- Supplied rotation hints were visually reviewed. Eleven stale/missing hints have
  explicit overrides in the preparation script. Only hosted copies are rotated;
  no original photograph, text, border or face has been altered/cropped.

## Behaviour and persistence

`MemoryAlbum` renders one contained lazy image and preloads only its previous/
next neighbour. Each photo appears once in the 62-entry sequence. Previous/next,
arrow keys, touch swipe and five section jumps are available. A failed image
has a friendly retry state and does not block navigation or the video.

Chapter 4 saves `screen: album` and `albumIndex` independently of watched videos.
Legacy saves default the index to zero and keep their earned watched flags and
video positions. Restart Chapter 4 clears its album/video state only. Refresh
never auto-plays the optional M22 clip or an existing video screen. Only the
existing birthday-video PLAYING → ENDED flow records watched completion; browsing
photos or ending the optional M22 clip cannot unlock the ending.

## Verification

- 32 focused album/Chapter 4/saved-progress tests passed; TypeScript passed.
- `npm run build:pages` passed. All 62 built images were decoded, matched to
  catalog dimensions, and checked byte-for-byte against public copies.
- An isolated Chrome profile loaded every photo via the static Pages base path;
  no missing local resources or browser exceptions. No photos were fetched on
  the envelope screen; opening the first memory requested only it and its next
  neighbour. The image uses object-fit: contain, retaining full framing.
- No desktop page scroll at 1366×768, 1440×900 or 1920×1080 at default zoom.
  390×844 and 360×800 allow vertical scrolling without horizontal overflow.
- Browser checks passed for section jumps, keys, swipe, refresh/resume, video
  entry/back and both other envelope routes. Parents' playback continued after
  the album. Playback was checked programmatically, not by listening.
- Unit checks cover independent ended-video flags, the optional clip exclusion,
  restart, old saves and preserved earlier progress. No full adventure QA rerun.

Local standalone album: http://127.0.0.1:8086/
Main local game: http://127.0.0.1:8080/
Static Pages-path preview: http://127.0.0.1:8087/archits-birthday-treasure/

No commit, push or deployment was performed.

Focused experience review: the Parc Asterix collage (U08, memory 27) was found
sideways and its hosted copy was corrected by 90° CCW. The original is untouched.
All 62 final copies were visually reviewed; title/caption/order mapping remains
identical to the supplied manifest. Album revisit and refresh were rechecked.

## Aai's storytelling revision — draft for Nancy's review

- The album is narrated directly by Aai to her son, with Baba part of the family
  story. All 62 English captions and warmer page headings are configured in
  src/game/memoryAlbumCopy.json. Uncertain locations/years remain qualified.
- The original manifest and memoryAlbumData.json remain unchanged as the factual
  source/mapping. Copy overrides are merged at runtime, so photo preparation
  cannot erase the new narration. MEMORY_ALBUM_CAPTION_REVIEW.md pairs each
  caption with Aai's source note or identifies it as visual-only.
- Cream handwritten notes, an Aai signature and a compact Find a page disclosure
  replace the impersonal presentation. All original images, ordering, full
  framing, lazy/adjacent loading and video completion rules remain unchanged.
- The album ends at photograph 62. There is no separate wife's note or placeholder.
  Only Previous and Next appear on photos 1–61. On photo 62, the existing
  parents-video action replaces Next; Previous returns to photo 61. Keyboard
  arrows and swipes stay within the photographs and never start the video.
- Legacy albumIndex 62 restores the final photograph (index 61), without changing
  watched videos or completion. Album navigation never earns watched flags.

Latest text-only cleanup: all 62 captions are shorter and conversational, while
retaining Aai's factual details and uncertainty. The title is now
"Aai & Baba's Family Album ❤️". Per-photo signatures, visible memory counters,
stage introductions/subtitles and filler are removed. Photos, design, ordering,
Find a page navigation, saved progress and existing videos are preserved. The review document contains the latest captions.

## Integrated Chapter 4 review

Run with Node 22.12+:
```sh
node node_modules/vite/bin/vite.js --config prototypes/chapter-four-memory-album/integrated.config.mjs
```
Open http://127.0.0.1:8088/integrated.html and select Aai & Baba.
This runs the actual Game component on a separate development origin, with
Chapters 1–3 completed only in that review origin's storage. Chapter 4 starts
unwatched, persists normally there, and uses the original envelopes and videos.
It never changes the normal website's progress or production unlock rules.

## Current masonry gallery

Aai & Baba's envelope now opens a scrolling masonry gallery: 3 desktop columns,
2 tablet columns and 1 on narrow phones (2 from 520px). All 62 photos retain
source/DOM order, original proportions and their existing local URLs. Native
lazy loading fetches nearby photographs; originals and approved copy are unchanged.
Only the 31 eventConfirmed source records are eligible for captions; the second
M23 farewell and M26 airport portraits omit duplicated event captions, leaving
29 displayed approved notes. Other photographs are image-only. The earlier
sequential-page/always-visible-video descriptions above are historical.

Click a photograph for the accessible enlarged view; Close/Escape restores focus
and gallery position. Keyboard arrows, Previous/Next and swipe browse enlarged
photos. The M22 childhood video is playable at its existing location. The parents'
birthday-video button is after the final gallery item. Both videos return normally.
`albumScroll` persists internal desktop scroll / mobile page position independently
of video completion; legacy sequential saves anchor their selected photograph.

## Childhood-video lightbox

The M22 tile now opens its original RyV7dOD0bqw childhood video in a modal over
the mounted gallery. Click-initiated autoplay is attempted with sound; if browser
policy blocks it, use the native YouTube play control. The popup contains only
the native player and a 44px Close button. Close/Escape stops/destroys playback
and restores focus without changing gallery scroll or birthday watched flags.
The existing parents birthday video remains a separate end-of-gallery action;
its playback/replay/recovery interface is unchanged.

## Production cleanup

Standalone review HTML, Vite configs and dev-only unlock entries have been removed.
Use the main game for local review. The tests in src/test/memory-album.test.tsx
render MemoryAlbum directly; source manifests, Aai's notes and image preparation
remain intact. Earlier preview URLs/commands above are historical, not routes.

## Handover kit retirement — 19 November 2026

The temporary `Archit_Chapter4_Drive_Sharing_Confirmed_Codex_Kit` folder is removed.
Its full source manifest is preserved byte-for-byte at
`scripts/data/memory-album-source.json`, including all 62 original filenames,
ordering, source captions and Aai's verbatim descriptions. The preparation script
and provenance regression test use that permanent location. Approved displayed
captions remain in `src/game/memoryAlbumCopy.json`; production mappings remain in
`src/game/memoryAlbumData.json`. Historical handover instructions are retained in
`docs/memory-album-handover.md`; the redundant CSV was checked against every JSON
row before removal. No runtime or Pages build imports this source manifest.
