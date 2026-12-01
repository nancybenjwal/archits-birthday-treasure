<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project purpose
A private birthday adventure for Archit, created by his wife
Nancy. Their nicknames are Pumba (Archit) and Goomba (Nancy).
His birthday is 6 December. He enjoys One Piece, Luffy,
games, and challenging problem-solving.

## Creative direction
- Make the adventure personal to their relationship and 1BHK home.
- Use Nancy's approved affectionate, cheeky Hinglish voice for story text.
  Prefer baby and Pumba; use Bubu, Gappa and Badudaa sparingly. Keep notebook
  evidence and puzzle constraints precise. Do not invent additional memories.
- Preserve the existing Lovable artwork and visual style unless
  Nancy explicitly requests design changes.
- Their customised LEGO figures came from a spontaneous visit
  to the Leicester Square LEGO store during a Halloween outing.
- Archit’s figure has a laptop and yellow duck.
- Nancy’s figure has a red mug, flower, and white cat.
- Do not invent personal memories. Ask Nancy for missing details.
- Puzzles should reward reasoning, include all necessary evidence,
  and have progressive optional hints.

## Current checkpoint
- New players see a first-chat prologue before the existing birthday intro:
  Nancy and Archit's first chat was 27 August 2025, after Anshika shared his
  number. They began as friends and are now husband and wife. Use only these
  supplied facts and Nancy's approved copy; no invented relationship events.
- Approved prologue: “27 August 2025 — humara pehla hello”; heading
  “Ek ‘hello’ se… hum tak. 💙”; a separate, emphasised “Hello Archit, Nancy
  this side.” followed by three separate approved paragraphs about the formal
  introduction, future nicknames/marriage, and looking back on his birthday.
  Viewer button: “Humari pehli chat padhein 💌”. Continue: “Chalo baby,
  wahin se shuru karein 💙”. Exact copy lives in src/game/content.ts.
- No prologue spoilers: do not mention LEGO, chocolates, the TV drawer, secret
  phrase, puzzles or later rewards. The birthday-letter/waking-beside-Nancy
  connection is reserved for the finale; never add it to the opening.
- public/images/first-chat.jpeg is the unchanged supplied screenshot. A compact
  scrapbook preview opens a scrollable full-image viewer with zoom controls,
  native pinch zoom, an original-image link, keyboard access and Close.
- prologueComplete is saved in the existing progress record. Legacy saves
  without this field keep their existing intro/game position; restart clears
  it and replays the prologue. Music still begins only at mission start/resume,
  never in the prologue or image viewer. No finale callback is implemented.
- Chapter 1 contains a four-symbol logic puzzle.
- Solution: flower, duck, mug, cat.
- Personal dialogue and saved progress are implemented. Browser text-to-speech
  and its visible controls have been removed. Optional personal-recording
  controls appear only when a recording is configured, and require a click.
- Background music is configured as /audio/emotional_piano.ogg, with a fresh default
  volume of 15%, modest metadata preloading, pause, mute and volume controls.
  Mission start or Resume adventure requires a click; refresh never autoplays.
  Music preferences are saved separately from chapter progress and sound
  effects remain independently controllable. One player survives game stages.
- Music pauses in hidden tabs and resumes on return only if it was previously
  playing, remains unmuted and has nonzero volume.
- Chapter 1 uses Emotional Piano (OGG unchanged). Boss Battle 10 Metal is
  reserved for a future harder challenge and is never played or preloaded in
  Chapter 1. Both sources are listed as CC0; see AUDIO_SOURCES.md. No visible
  music credits are required.
- The battle WAV is in ignored source-audio/, outside public/src. FFmpeg is
  unavailable; conversion to public/audio/battle.mp3 at 128 kbps is unfinished.
  No conversion tools were installed. The original remains preserved locally.
- Failed music playback offers a click-to-retry button without blocking play.
  The game cancels any old browser speech on mount and never starts new speech.
- Chapter 1 ending is sequential: scrapbook memory and map-fragment reward →
  drawer/chocolate love note → back-at-the-desk secret phrase → teasing
  question → selected response → completion. Only the active stage is shown.
  The drawer-confirmation button is the player's confirmation, not detection.
  Nancy prepares chocolates and an instruction note in one of the six TV
  drawers, with the secret-phrase chit in a different drawer. Do not show the
  physical note or accepted phrase on screen. Drawer confirmation reads
  “Chocolate aur chit mil gayi 💙”; the phrase screen refers to the other drawer.
  The secret answer stays in content config and is never shown or narrated.
- rewardStage saves memory/drawer/phrase progress. Existing phraseAccepted,
  teaseAnswer and chapterComplete flags define earned access for legacy saves.
  A solved chest without later progress opens at memory. Restart clears all
  chapter stages; the map fragment is awarded only once when the lock opens.
- viewedScreen saves the screen being reread separately from earned progress.
  Back links cover intro/prologue, room/intro and all reward stages; memory
  returns to the room. Saved views are restricted to already earned stages.
  Refresh restores the viewed screen; saves without it retain their old position.
  Back never clears earned progress; restart is the explicit reset action.
  lastRewardScreen remembers the reward being reread when closing/returning to
  the room, so reopening the chest resumes that view rather than forcing replay.
- A revisited accepted phrase shows its accepted status and Continue, with no
  input or answer disclosure. The teasing question marks the last choice and
  permits another choice, saving its matching response without clearing completion.
  Music continues across rereading; screenshot Close only closes that viewer.
- Future-only content: futureMemories.yourCare uses Nancy's supplied cropped
  public/images/your-care.jpeg, dated 25 May 2026. Intended for Chapter 4 after
  its puzzle reward and before the friends-and-family finale. It is not rendered
  or preloaded in Chapter 1; no Chapter 4 or finale is unlocked/implemented.
  Keep it separate from first-chat, LEGO and final birthday-letter memories.
  See FUTURE_MEMORIES.md; later reuse the existing image viewer/scrapbook style.
- Stage changes reset the panel scroll and focus the new heading. The close
  button remains outside the scrolling content; music continues across stages.
- Desktop layout reserves header/control/inventory height and fits the 16:10
  scene to the remaining width and height. Phones, tablets and short windows
  use natural vertical scrolling with labelled object buttons beneath the room.
  Touch controls are at least 44px. Dialogues scroll internally, retain Close,
  support Tab/Escape focus navigation and adapt to the visual viewport/keyboard.
- Progress remains localStorage in the current browser on the current device;
  there is no cross-device progress syncing.
- The intro, figure dialogue, lock feedback, memory, drawer handoff, phrase
  feedback, teasing responses and completion use Nancy's approved Hinglish.
  Dedication, memory and drawer copy remain separate configuration fields.
  Teasing option IDs remain 0, 1 and 2 for existing saves; every option is valid.
- No real LEGO-outing photo is present. success.memoryPhoto is optional and
  unset until Nancy supplies one; the reward layout has not been redesigned.
- Nancy previously verified narration playback, stopping on screen
  changes/dialogue close, and progress persistence before the audio change.
- The game can continue in memory when browser storage is unavailable;
  unsupported sound effects do not block exploration.
- Chapter 2 now integrates the playtested “Chit ka jawaab” two-letter puzzle.
  Gulmohar Gali, Chaand Wali Gali and Patang Wali Gali use six editable tiles
  (four corners, two straights), fixed roads and two visible letter-routing
  junctions. Departure arrows are printed at the destinations; where a
  destination has two entrances, the printed arrow defines its departure.
  All 15,360 configurations per map are solver-tested: three outbound routes,
  exactly one round-trip winner, at least three edited route tiles before any
  first delivery, and traps at least as long as the winning outbound route.
  Winning replies visit additional cells instead of simply reversing the route.
  Each fresh start requires exactly eight tile-edit actions (quarter-turn or
  swap), up from six. Both rotation and swapping are necessary; all 15,360
  states are covered by breadth-first edit-distance verification. Selection,
  trace viewing and Run do not count as edits. Do not weaken this proof to a
  count of misplaced tiles. Geometry, controls and the enlarged board are unchanged.
  Retuning the start never replaces a valid saved arrangement or handoff.
  New attempts use -v2 map IDs. legacyBoards preserves old saved arrangements,
  chances, traces and paused handoffs; only an explicit retry after exhaustion
  changes an old attempt to the harder deck. Completed rewards stay earned.
- Main game and prototype share src/game/reply/{boards,engine,session}.mjs;
  declarations/types support the React UI. Do not fork their movement logic.
  The original single-delivery route engine is retired. No switches/gates or
  physical searches remain in Chapter 2; Chapter 1's puzzle stays unchanged.
- Two chances cover each whole round trip. Failure spends one; Stop/Close of
  moving runs and editing/hints/traces are free. Pumba's handoff locks the same
  arrangement until reply, failure or Stop; refresh preserves that pause.
  Exhaustion hides controls/badge and shows “Dono chances khatam, Pumba. 💛”
  plus “Phir khelein? ⚡”. It silently deals the next map, once each per shuffled
  cycle with no immediate cycle-boundary repeat. Never reveal the shuffle in
  player copy. Final traces stay in collapsed “Aakhri raasta dekhein”.
- routeVersion 2 stores a serialized delivery session inside existing chapterTwo
  progress under the unchanged game storage key. It preserves chances, map/order,
  arrangements and traces. A moving run reloads stopped for free. Legacy earned
  solved/complete flags and fragment rewards are preserved; unfinished old code
  or single-delivery saves receive the new puzzle without resetting Chapter 1.
- Only the reply's connected arrival at Goomba wins. Hide puzzle controls and
  remaining chances immediately and show “Dono chithiyan pahunch gayi 💌” on
  the existing opened handwritten letter, followed by the original note, aside,
  “Tumhari Goomba 💙” signature and unique Map fragment II reward. Existing
  completion → map → Voyage navigation remains. Chapter 3 unlocks after Chapter 2; the finale stays locked.
- Nancy's src/assets/pikachu-courier.png remains unchanged, rendered with its
  transparent padding framed in CSS, pixelated edges and no tap interception.
  Main music remains one shared player. Rules/help/hints/history are optional,
  keyboard accessible and compact; mobile dialogs scroll vertically as needed.
- Restarts are explicitly confirmed: Chapter 1 resets only its own progress
  and temporarily relocks retained Chapter 2 progress; Chapter 2 resets only
  its own progress; the secondary entire-adventure action resets both.
  All preserve sound/music preferences; cancellation changes nothing.
- Saved progress is validated field by field under the existing storage key.
  Legacy saves remain supported; invalid fields recover independently and
  unavailable storage allows in-memory play. Reset factories use fresh arrays.
- Both Chapter 2 Back and Voyage's Chapter 1 entry return to the room.
  Voyage always shows the map, with a current-chapter desk-return action.
  Chapter 2 success leads to completion, whose map button opens Voyage with
  only one dialog visible. Chapter switches retain the single music player.
- Unvisited desk clues and the unsolved monitor have discovery highlights,
  respecting reduced motion. Route tile selection indicates editing only.
  The locked finale shows only “Ek surprise abhi baaki hai… 🔒💙”, without
  sender names or media. Chapter 3 is now available after Chapter 2; the finale remains unavailable.
- Treat the current code as authoritative; update this checkpoint
  when functionality changes.

## Implementation rules
- Keep story text, clues, and media references easy to replace.
- Support Nancy’s optional recorded audio without browser speech fallback.
  Recorded messages must be user initiated and stop when their screen closes.
- Keep one looping background-music player, prevent overlapping loops, save
  mute/volume preferences, and require a fresh start/resume click after reload.
  Keep music and sound effects separately controllable. Missing audio must
  never block gameplay. Use only supplied or appropriately licensed music.
- Keep original audio in ignored source-audio/; deploy compressed playback
  assets only. Preserve full duration and creator attribution on conversion.
- Preserve existing saved progress when extending the game.
- Physical clues require Nancy’s preparation; never claim the app
  can detect them.
- Family videos must be genuine supplied recordings.
- Run relevant tests and the production build after code changes.
- Do not commit, push, or publish unless Nancy requests it.

- Chapter 2 desk header has one gold title below “Chapter 2 · Chit ka jawaab”, aligned with the scene. Notebook, Hints, Voyage and Sound form its compact control group. Sound contains the existing music controls/audio recovery and independent effects toggle; opening it preserves playback and Escape restores trigger focus. The secondary desk Resume action reopens an unfinished puzzle or personal note and is hidden after chapter completion. Chapter 1 remains reachable through Voyage.

## Chapter 3 integration checkpoint
- Feature branch: feature/chapter-three-sangeet-dwaar. Main Chapter 3 is “Goomba ka Sangeet Dwaar”, available in Voyage after Chapter 2 completion or its already-earned Map fragment II. Legacy saves default only the new chapter fields; the original storage key and earlier progress remain unchanged.
- Both the standalone prototype and main game share src/game/sangeet/{engine,lamps}.mjs. The first puzzle retains the verified four clues (including diya before chand), five-symbol arrangement, original click-initiated synthesised melody and visual playback. The first puzzle hides its editing/hints on success; the approved invitation and “Dwaar ke andar chalein? 💙” explicitly reveal the diya puzzle.
- “Chaar taal, chhe diye” retains the fixed six-lamp start, four moves, free preview, Undo (including after exhaustion), fixed retry and English instructions. All 64 tap sets confirm one winning four-tap set; every order is accepted. Exhaustion removes only preview feedback/highlights and keeps the unlit dashed borders and keyboard focus. No solution is printed in the interface.
- Chapter 3 persists slots, unlocked door, hint count, stage and diya tap history. Validation replays the history instead of trusting saved lamp bits; refresh never autoplays a melody or cue. Success awards Map fragment III once, then uses Chapter complete → Apna map → Voyage, with completion saved. Earlier chapter restarts retain later earned progress but relock entry until the prerequisite is regained; entire-adventure restart clears all chapters.
- Chapter 3 uses the main Sound settings, with no independent standalone Sound on control. Synthesised melody respects main music mute/volume. Background music is paused while solving the silent diya challenge. A five-second excerpt of the supplied /audio/emotional_piano.ogg is played only on winning, when music is enabled, through the existing player; no extra Audio player or WAV preload is created. The battle WAV remains ignored/unconverted and unused. Missing/blocked sound never prevents play. The finale remains locked.
- Chapter 3 card navigation: “← Back to door” preserves the diya pattern/moves; “Restart diyas” is always beside Undo and replaces the exhausted retry action. “Play diyas again” on success/completion starts a fresh attempt directly. Earned diyasSolved, complete and unique Map fragment III survive replay and refresh independently of the viewed stage or current lamp history. The melody remains solved; no restart/replay adds a duplicate reward.
- The unlocked Chapter 3 door has “← Back to melody”. It recalls the saved solvedMelody arrangement; “Return to door” continues without changing the diya attempt. “Restart melody” clears only editable melody slots and its hints, leaving the earned door, saved solved arrangement, diya history, completion and fragment intact. Legacy unlocked saves derive solvedMelody from their winning slots. Refresh during an empty/unfinished melody replay preserves the door and earned rewards.
- Chapter 1 gameplay header is measured against the room artwork, with title left and Notebook/Hints dynamic counts, Voyage and shared Sound controls right. On phones the title is above a compact four-control row. The text Back link, chapter name and short instruction sit directly above the scene. Music mute/volume, independent effects and click-to-start/resume audio live in Sound; there is no permanent audio row. The secondary room Resume adventure action appears only for an unfinished lock arrangement or solved-but-unfinished reward flow and reopens that saved step without resetting progress. Completed Chapter 1 hides it. Header/dialog changes retain one shared music player.
- Chapter 1's compact parchment inventory aligns with the room artwork and uses a subtle brass border. Captain’s log has a local book SVG and reopens the existing log through the same deduplicating action; Map fragment I has a torn-map SVG and stays non-interactive until a real fragment view exists. Stored item IDs are unchanged. Restart Chapter 1 and Restart entire adventure are inside the far-right Options disclosure; existing confirmations/reset semantics are unchanged. Escape returns focus to Options, outside click dismisses it, and the popup stays within desktop/phone viewports.

## Welcome and Chapters 1–2 review checkpoint
- Welcome/first-chat now use the approved smart-baby paragraph, Ready Captain Pumba action, two memory paragraphs, original hello/screenshot, “Pehli chat dekh 💌” and “Chal baby, wahin se shuru karein 💙”. The shared pink dedication appears once. Read current content.ts for exact copy.
- Welcome and Chapters 1–2 use compact destination-labelled, titled back arrows. Chapter 1 reward-stage Back is top-left outside the scrolling body; Close stays top-right and returns to the room. The secret-phrase field has an accessible label only. The four keepsake choices/slots use local colour-specific SVGs (yellow duck, white cat, red mug, red flower) with accessible names/tooltips; stored symbols and the solution remain unchanged.
- All four clickable Chapter 1 objects and Chapter 2's left monitor/keyboard/duck/sticky note have steady small gold sparkles, full object hit areas, hover glow and keyboard focus outlines. Revisitable objects keep their sparkle. The right monitor is decorative and intentionally unmarked. No pulsing rectangles remain on these scenes.
- Chapter 2 removes the duplicate desk Resume action and all player-facing hint controls; saved hints data remains compatible and other chapters' hints are unchanged. The left monitor opens/resumes the existing saved puzzle or delivered note. Both footers use the same compact inventory/Options component; Chapter 2's Opening note and original confirmed restarts are inside Options.
- Chapter 2 uses three concise How to play instructions and visibly marks failed cells. Pumba's handoff hides rotate/swap/start controls but keeps Reply and free Stop; same-board lock, chances, traces and refresh persistence are unchanged. Success/desk heading is “Pumba, tera reply mil gaya 💌”; the opened letter keeps its personal paragraph, aside and signature and ends with the approved pending-kiss tease. Completion has Back to Goomba's note and Close to desk, no duplicate desk link. Its next-chapter message uses exactly the same availability state as Voyage. Reopening never duplicates the fragment.
- Chapter 3's implementation, music/diya puzzles, replay controls and saved progress were not changed by this pass; only its availability is read for the Chapter 2 completion/map display.
- First-chat flow: the memory card's main action and clickable screenshot thumbnail
  both open the enlarged chat; no separate screenshot text button is shown.
  Back to memory (or Close) returns without completing the prologue. The gold
  “Chal, adventure shuru karein? 💙” action below the scrollable image completes
  the prologue and opens the existing birthday welcome; music still waits for
  the mission-start action.
- Voyage reveals chapters progressively: Chapter 1 initially shows only itself
  and locked Chapter 2. Unlocking Chapter 2 reveals locked Chapter 3; unlocking
  Chapter 3 reveals the locked finale placeholder. Locked chapter copy names
  the prerequisite explicitly. Existing unlock checks, legacy rewards and
  available chapter revisit actions remain unchanged.
- Chapter 3 melody-door polish: navy/gold arched music door, compact numbered
  slots and labelled symbol tokens, unchanged four clues in a parchment card,
  and collapsed English How to play. No melody hint controls or shared melody
  hint entry are exposed; legacy saved hint fields remain compatible. Diya
  hints, rules, visuals and replay behavior are unchanged. Decorative shimmer
  respects reduced motion; all placement, swap and music logic is retained.

## GitHub Pages build
- `npm run build:pages` prerenders the existing TanStack Start entry at
  `/archits-birthday-treasure/` and publishes only `dist/client/`. No runtime
  backend is needed. The default Lovable build remains unchanged.
- Public image/audio paths and router navigation use Vite's BASE_URL. Preserve
  the existing localStorage keys; progress is local to the hosting origin.
- `.github/workflows/github-pages.yml` deploys automatically on pushes to `main`
  and also supports manual workflow dispatch. Do not push or run deployment
  unless Nancy requests it; an approved main push triggers deployment. See GITHUB_PAGES.md.

## Token Efficiency & Working Rules

These instructions apply to all future tasks in this repository unless I explicitly request otherwise.

1. **Minimise token consumption.** Be concise in reasoning summaries, explanations and final responses.
2. **Inspect only relevant files.** Use targeted searches instead of reading the entire codebase unnecessarily.
3. **Avoid unnecessary testing.** Do not run exhaustive browser automation, large test suites or full end-to-end QA unless explicitly requested.
4. **Run focused validation.** Use the smallest relevant checks needed to verify changes. Don't skip essential checks.
5. **Avoid unrelated changes.** Do not refactor or redesign working functionality outside the requested scope.
6. **Reuse existing code.** Prefer existing components, utilities, styles and patterns over creating duplicate implementations.
7. **Keep changes minimal.** Make targeted edits rather than rewriting entire files.
8. **Avoid repetitive explanations.** Don't repeat task requirements or provide lengthy implementation reports.
9. **Preserve completed chapters.** Don't modify Chapters 1–3 unless required for integration or explicitly requested.
10. **Keep final responses brief.** Include only:
    - What changed
    - Which files were modified
    - Any important remaining issues

These are default working preferences, not restrictions that prevent necessary investigation or validation.

## Chapter 4 — Messages for Pumba
- Available in Voyage after Chapter 3 is complete. Future chapter names and
  chapter totals are not revealed. Existing chapter progress/replays remain intact.
- Three envelopes (Aai & Baba, Family, Friends) use optional real local videos
  configured in chapterFour.sections. No recordings are supplied yet; placeholders
  do not make media requests and never count as watched. Only a configured
  video's ended event earns that section; all three reveal the approved final
  message. Replays deduplicate completion. No puzzle, hint or new map reward.
- Open envelope, approximate video position, watched IDs and completion persist
  under the original progress key. Legacy saves default the new chapter only.
  Earlier chapter restarts retain Chapter 4; entire-adventure restart clears it.
- One shared background player pauses while videos play and restores its prior
  enabled playback state afterward. Refresh never autoplays. Native video
  controls, Back, Replay, media errors and Sound remain accessible.
- Development-only final-message preview never changes earned/saved progress;
  it is omitted in production. Continue leads to a neutral awaiting-surprise
  screen and Voyage until later content exists. See VIDEO_MESSAGES.md.
- Chapter 4's palette follows Nancy's supplied couple photo: Archit's soft
  teal-blue kurta, ivory/champagne waistcoat, and rose-pink garlands. Use deeper
  teal surfaces for readable ivory text, with ivory envelopes and pink seals.
  The yourCare memory remains future-only; do not insert it into this video chapter.

- Chapter 4 currently embeds Nancy's unlisted YouTube test video for all three
  envelopes. Replace IDs independently in src/game/chapterFourVideos.ts.
  YouTube IFrame API playback is click-initiated; only an ended event following
  playback marks that section watched. Errors/cueing/opening never count.
  Back/Voyage pause the embedded player; cleanup destroys it and ignores late
  callbacks. The one shared music player restores its prior enabled state.
  Local-video fallback and unsaved development-only preview remain supported.

- Chapter 4 envelope clicks retain their opening animation, then attempt YouTube
  playback with sound. Browser-blocked autoplay shows Play birthday message ❤️; videos are
  never muted to bypass policy. Saved-screen refresh still waits for a click.
  Music pauses before the playback attempt and restores on block/end/leave
  only if previously playing and still enabled. Watched flags require actual
  PLAYING followed by ENDED, never an autoplay attempt or blocked event.

- Chapter 4 autoplay uses a single loadVideoById command, not cue-plus-play.
  Keep the manual Play birthday message ❤️ fallback alive through buffering;
  never retry blocked autoplay in a loop. Real Chrome checks of the configured
  mvxDH32p0Vw continued beyond 10 seconds in all three envelopes; Back paused
  and destroyed each iframe. The older yv0oZ-tt8WM test returned error 150.

- Chapter 4 is the LAST chapter. Its final Continue opens Nancy's approved
  eyes-closed gift surprise (saved screen ID continuation retained). No Chapter
  5, countdown, automatic transition or gift disclosure/detection. Nancy fetches
  and presents the gift personally. Back/Voyage remain; no prominent next step.

- Chapter 4 development preview has been removed entirely, including its
  transient bypass state. Final messages require all three watched sections
  in development and production. Existing earned progress is unchanged.
- Chapter 4 has a discreet fixed bottom-right “↺ Restart Chapter 4” control
  in development only. It stops video, cancels pending envelope entry, clears
  Chapter 4 watched/completion/positions and returns to the envelopes. Earlier
  chapters and unlock state remain intact; departing players cannot re-save an
  old playback position after reset. The control is absent in production.

## Chapter 2 — Approved paired-route integration (current)
- This supersedes earlier single-path/fork board checkpoints. The main game and
  terminal/browser playtests share src/game/paired/{boards,engine,core}.mjs.
  Postcard Lane, Moonlit Lane and Ribbon Lane retain the exact verified 4×4
  boards, six distinct linked delivery/return pieces and starting arrangements.
  Rotating/swapping changes both paths; no hints or solutions are displayed.
- The animation/storage adapter session.mjs delegates movements, route traversal,
  chance deductions and shuffled deals to that verified core. Both journeys use
  one locked arrangement. Stop/close interrupts animation without spending a
  chance; Pumba's paused handoff and both path previews survive refresh.
- Chapter 2 routeVersion 3/session version 4 retain the existing storage key.
  Older unfinished puzzle formats receive a fresh paired attempt, retaining
  desk discoveries and all earlier chapters. Earned solved/complete flags and
  unique Map Fragment II remain intact. Restart affects Chapter 2 only.
- The old src/game/reply implementation remains for the earlier standalone
  playtest; it is not used by the live Chapter 2. Solver/proof files stay outside
  production imports. All 1,474,560 canonical configurations per new board have
  one winner; the verified starts require 12 quarter-turn/swap actions.

## Chapter 4 — Local family gallery (current)
- Aai & Baba's envelope opens the 62-photo masonry gallery before their existing
  birthday video. Family/Friends envelopes, video-earned completion and earlier
  chapters are unchanged. The birthday-video action is only after the gallery.
- The DOM/photo order and all approved copy remain in memoryAlbumData.json and
  memoryAlbumCopy.json. Only eventConfirmed photos display approved captions;
  M23b/M26b omit repeat captions for the farewell/airport events. Unannotated
  photographs have no visible title or generic caption. Never invent memories.
- Three desktop columns, two tablet columns, one on narrow phones. Photos use
  natural dimensions, BASE_URL local assets and native lazy loading. Desktop
  scrolls inside the gallery; mobile scrolls naturally. Originals stay ignored
  in source-memories/ and are never deployed or modified.
- Clicking a photo opens the accessible enlarged viewer: Escape/Close restores
  trigger focus and scroll position; arrows, Previous/Next and swipe browse the
  enlarged images. Gallery browsing never requires opening every photograph.
- The original M22 childhood clip uses the same fullscreen player as birthday
  messages and returns to the still-mounted gallery with its scroll/focus intact.
  It never earns watched credit or opens the parents birthday video on close.
- albumScroll persists gallery position independently of watched flags and
  albumIndex. Legacy sequential saves anchor their selected photo; existing
  watched/completed progress is retained. Chapter 4 restart clears only its
  album/viewing state. Reopening either video restores the gallery position.
- The album ends after the 62nd photo with the existing parents-video action.
  There is no wife's note page, stage-jump menu or preview text in the game.
- See MEMORY_ALBUM.md for sources, sizes and focused verification. Photographs,
  approved captions, other chapters and deployment configuration stay unchanged.

## Chapter 4 — Shared fullscreen video experience
- FullscreenVideo is the single reusable implementation for parents, Family,
  Friends and M22. YouTube opens the viewport overlay first and requests native
  fullscreen only once, after actual PLAYING: requesting it first consumed click
  activation and blocked audible autoplay in clean Chrome. Expired activation,
  denial or unsupported fullscreen keeps the same opaque viewport overlay and
  44px Close button. Local recordings retain direct-click native fullscreen.
- Family/Friends envelope animations finish before playback appears. Only one
  player is active. All original URLs, photo assets, captions and order remain.
- YouTube native controls remain; a clear Play video action recovers blocked
  playback. Local videos use native controls/object-fit contain. No cropping,
  forced muted playback, extra audio player, automatic retry or duplicate loop.
- Close/Escape/native fullscreen exit destroys playback before returning:
  parents → Messages; Family/Friends → their message section; M22 → gallery.
  Background music pauses for the entire video view and restores its previously
  enabled state only after closing. Muted/paused preferences are preserved.
- Actual PLAYING followed by ENDED earns birthday watched progress once. Ended
  never closes or navigates for any category, including the third watched video.
  Messages still offers the existing final Goomba message after all three.
  Positions persist; refresh shows the saved section without autoplay.
- Focused tests cover playback-before-fullscreen ordering, denied fullscreen/autoplay,
  cancellation/late grants, native exits, completion, cleanup and local sources.

- Fullscreen positioning must remove DialogContent's default 50% translation
  utilities. The main TanStack CSS pipeline can lower standalone translate/scale
  declarations differently from the review Vite server. Keep explicit zero
  translate classes and the inline translate reset; verify origin (0,0), full
  viewport dimensions and visible Close on the actual main site when changing it.

- Friends birthday video now uses Nancy’s supplied YouTube ID 9KG-6R02wUQ.
  Parents/Family remain mvxDH32p0Vw; childhood remains RyV7dOD0bqw.

## Production cleanup (current)
- Retired standalone preview HTML/apps/servers have been removed. Their README,
  SPOILERS and hosting/design notes remain under prototypes/ as historical records.
- The live paired engine is src/game/paired only. Its solver and exhaustive tests
  now live in src/test/support/paired-solver.mjs and src/test/paired/. The retired
  single-path reply engine is replaced by a captured v2 saved-session fixture in
  migration tests; runtime legacy progress handling remains unchanged.
- Album regressions render MemoryAlbum directly. No preview entry, test unlock
  shortcut, solver or original photograph belongs in the published static output.
- Preserve the original kit manifest/Aai notes, prepare-memory-album.py and all
  production photo copies. Keep source-memories/source-audio ignored. The supplied
  imported Pikachu sprite is retained; its unused byte-identical public copy is removed.
- The shared YouTube API adapter retains only fullscreen playback/retry/Play
  recovery; obsolete inline/native-only and custom Replay presentations are removed.
- Keep reset behavior, including the development-only Chapter 4 reset. Verify its
  control is compiled out of production; never reset Nancy's actual browser storage.

- Handover kit retirement (19 November 2026): the temporary root kit is replaced
  by `scripts/data/memory-album-source.json` (the unchanged complete original
  manifest, including Aai's descriptions). Preparation and provenance tests use
  that path; preserve it. Historical instructions live in
  `docs/memory-album-handover.md`. Runtime album data/copy and photographs are
  unchanged. The kit folder is not required for production or Pages builds.

## Chapter 4 — Aai & Baba's original personal messages (current)
- The gallery's ending action opens the parents message screen, with “From Aai ❤️”
  and “From Baba ❤️”. The 62 photos/captions/order and childhood video are unchanged.
- The parents screen is titled “Aai & Baba ❤️” and uses one letter-book with
  keyboard-accessible From Aai / From Baba selections. The actual handwritten page
  is visible immediately at readable width, with internal scrolling. Aai's two pages
  have Previous/Next controls; Baba has Letter/Poem switches. Shorter pages use
  natural height. One selected-parent video control and text Back to Album /
  Back to Messages navigation sit beneath the document. Aai's original combined two-page PDF is
  public/images/Aais_Birthday_Letter_to_Archit_2_Pages.pdf (actual folder is plural
  images, not image). It remains unchanged; 2100px, quality-94 full-page WebP renders
  live in public/messages/parents/aai-letter-{1,2}.webp, in PDF page order. The old
  supplied JPEGs remain unchanged but are not used by this viewer. Baba's original
  one-page letter/poem PDFs and their existing full-page reading copies are retained.
  Never recreate handwriting, remove drawings or crop pages.
- Clicking the visible handwritten page opens the existing large zoom/scroll
  dialog. Aai's Previous/Next controls work there too; Baba's documents remain
  separate. Parent/document selection survives video opening and closing;
  Escape/Close restores the clicked page's focus. Back to album preserves position;
  Back to Messages returns to envelopes. Parent screens reuse existing styling.
- Configure the two final recordings in chapterFourVideos.ts → parentBirthdayVideos
  (aai 1:11, baba 3:38). Nancy supplied final IDs MmWZ1G-Arcw (Aai) and
  FgvYIDfX1VU (Baba), replacing both temporary test recordings. Buttons read
  “Watch Aai's Video ❤️” and “Watch Baba's Video ❤️”; never show test/placeholder
  wording to the player. Empty IDs still hide playback buttons. The legacy combined
  parents video ID is empty; Family/Friends IDs and flows are unchanged.
- Both parent videos use the one existing FullscreenVideo. Close returns to the
  parents message screen. Validated parentVideosWatched and parentVideoPositions
  save independently; both actual video endings earn the existing parents watched
  flag once. Reading/enlarging never earns viewing credit. Legacy earned parents
  flags and completed saves remain earned. Chapter 4 restart clears the new fields.

- Parent preview cleanup: the temporary `?preview=parents-messages` route and
  component are removed. Normal entry always renders Game. Test saves use an
  isolated browser profile; no production unlock shortcuts exist. Original PDFs,
  original Aai JPEGs and Baba reading copies remain; unused PDF-derived Aai WebPs
  were removed. Parent videos use the supplied real IDs with no Coming soon UI.

## Chapter 4 — rich navy/teal celebration theme (current)
- Chapter 4 uses chapterFourTheme.css: navy #073B59 background, teal #327B83
  panels, gold #F6C665, coral #EF8D88 and cream #FFF0D6 reading surfaces. The
  rejected pale/ivory page theme is superseded. Small text on teal uses warm white
  #FFFAF1 for at least 4.5:1 contrast; cream is limited to documents/light surfaces.
  Adjust its scoped --c4-* tokens for future colour changes. The stylesheet is
  imported only by ChapterFour; body styling applies only while that chapter is
  mounted. Chapters 1–3 retain their original colours.
- The same theme covers envelopes, gallery/captions, letter-book, portalled
  photo/document/Sound dialogs, navigation, watched badges and both ending screens.
  Use navy text on cream/gold, warm white on teal, and gold focus outlines;
  disabled controls remain distinguishable. Heavy inset borders, floating floral clutter and the ribbon
  are visually suppressed; envelope-opening animation and typography remain.
- Never recolour/filter photographs or handwritten pages. The shared fullscreen
  video player remains dark and is explicitly excluded from light dialog styling.
  All content, video IDs, saved progress, completion rules and responsive layout
  mechanisms remain unchanged.

## Chapter 4 — approved Design B integration (current)
- The parents screen is an open spread on the existing navy background, without
  the large teal container. Simple From Aai / From Baba tabs sit beside the title
  and subtle Back to Album / Back to Messages navigation at the top. The existing
  video button remains below the documents. Other Chapter 4 screens are unchanged.
- Aai's two original JPEG scans (7.59.32 then 7.59.44) match the approved mockup,
  preserve their natural proportions and appear together on desktop. Baba's letter
  and poem appear as separate labelled documents. Phones stack both vertically.
  The supplied PDFs and earlier full-page reading copies remain unchanged.
- The spread has no Page 1 of 2 or Previous/Next controls. Each page opens directly
  in a near-black, full-viewport gallery viewer with icon-only zoom, page arrows,
  pagination dots and one Close control. Aai has no repeated visible page labels;
  Baba retains only Letter / Poem labels. The full original page fits initially;
  zoom supports buttons, trackpad/touch pinch and native scrolling. Left/right
  navigate Aai's pages; Escape/Close restores the clicked document's focus.
- Layout sizing uses the actual spread width/height and source image ratios;
  nothing is cropped or stretched. Parent/video progress and completion rules are
  unchanged. The approved implementation supersedes temporary Design A/B mockups;
  no mockup pages or screenshots belong in the production build.
