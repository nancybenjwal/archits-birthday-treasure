# Production cleanup checkpoint
- Retired standalone UIs are documentation-only now. Runtime paired/sangeet
  engines remain in src/game; solver/proof tests are under src/test/paired and
  src/test/support. The old reply runtime is replaced by a captured legacy-save
  fixture used to preserve migration coverage. Earlier prototype checkpoints
  below are historical; current source imports and root AGENTS.md are authoritative.

# Current Chapter 2 paired-route integration
- The current Chapter 2 replaces the historical single-path/fork implementation
  described below. Import paired/session.mjs and paired/presentation.mjs for
  React animation/storage. The main game and standalone paired-route playtests
  share paired/{boards,engine,core}.mjs; do not duplicate movement/chance rules.
- Preserve the verified numeric piece identities and canonical joint rotations.
  Both paths rotate/swap together; the board locks for delivery and reply.
  No puzzle hints or solver/proof imports belong in player-facing code.
- routeVersion 3/session version 4 safely replace older unfinished attempts;
  completed rewards, Chapter 1 and the original progress key remain preserved.
  Refresh stops a moving animation for free and retains Pumba's locked pause.

# Adventure structure
- ChapterTwo remains beneath Game's one music hook and reuses its accessible Modal. No second music player.
- Main game and port-4182 playtest import the same verified src/game/reply boards/engine/session .mjs modules (typed through .d.mts/types.ts). Six tiles, two letters, two printed phase junctions, three maps; no visit selector, switch/gate or physical search. Departure arrows are explicit where destinations have two entrances. Each new map has one round-trip solution among 15,360 arrangements, three outbound routes, and a return visiting additional cells. The longest outgoing route is not a shortcut to the solution.
- New sessions use -v2 map IDs. legacyBoards is intentional migration data: keep it so older editing/failed/paused/completed sessions retain their original geometry and chances. On exhaustion, explicit retry deals the new deck; refresh never replaces an existing attempt.
- Fresh starts on all three maps require eight optimal quarter-turn/swap actions, with both action types mandatory. The verification-only edit-search.mjs enumerates the exact UI edit graph, including equivalent rotations and identical pieces. Previously saved -v2 arrangements remain unchanged; only new/restarted/dealt boards use the retuned starts. Preserve the 460px desktop board and current visual design.
- routeVersion 2 nests delivery state in chapterTwo under the existing progress key. useProgress serializes traces through serializeChapterTwo; restore regenerates them with the shared engine. Moving runs reload stopped for free; Pumba's locked pause survives close/reopen/refresh.
- Each whole round trip has two chances: one deduction only on a stuck journey. Editing, Stop, hints and trace review are free. Exhaustion shows one “Dono chances khatam, Pumba. 💛” and one “Phir khelein? ⚡” with collapsed final traces. No shuffle disclosure. Each map is dealt once per cycle and cannot immediately repeat at a cycle boundary.
- Win only after the reply reaches Goomba through her connected entrance. updateDelivery atomically opens the personal letter and awards Map fragment II once, hiding puzzle/chance UI. Preserve old earned rewards and solved/completed saves; migrate unfinished old boards. Keep the existing drawn letter, handwritten note, aside, signature and completion/map flow.
- Chapter-specific restarts retain the other chapter and audio preferences. Restarting Chapter 1 relocks retained Chapter 2 until its full ending is earned again. Restart Chapter 2 creates a fresh deck; entire restart resets both. Explicit confirmation and cancellation semantics remain.
- Both Back and Voyage return to Chapter 1's room, and map opens with one modal. Chapter 3 unlocks after Chapter 2; the finale stays locked; reveal no sender names or media.
- Supplied Pikachu PNG remains local and unchanged; retain CSS alpha framing, pixelated rendering and pointer-events:none. Layout is scoped to .reply-puzzle, desktop controls beside the square board, phone controls below, details collapsed and touch targets at least 44px. Preserve reduced-motion step highlights and keyboard focus.

- Chapter 2 desk header has one gold title below “Chapter 2 · Chit ka jawaab”, aligned with the scene. Notebook, Hints, Voyage and Sound form its compact control group. Sound contains the existing music controls/audio recovery and independent effects toggle; opening it preserves playback and Escape restores trigger focus. The secondary desk Resume action reopens an unfinished puzzle or personal note and is hidden after chapter completion. Chapter 1 remains reachable through Voyage.

- ChapterThree reuses Game's one music hook and Sound dialog controls. Chapter 3 progress is separate, validated and replayed from diya tap history. src/game/sangeet modules are shared with the prototype; keep their clue/placement/toggle logic unified. Do not autoplay on refresh or add physical searches. The two-act sequence and Map fragment III/completion return to Voyage must remain resumable. The original finale remains locked.
- Chapter 3's Back to door, Restart diyas and Play diyas again controls stay inside its card. Back preserves the current attempt. Restart/replay clear only lamp history and transient previews; the melody remains unlocked. diyasSolved and complete track earned progress independently of the current attempt. Restore preserves the viewed replay stage, earned Map fragment III exactly once, and Voyage completion even when the replay lamps are unsolved. Success and completion both offer secondary replay; a replay win returns to success without clearing complete.
- Chapter 3 keeps solvedMelody separately from editable slots. Never derive an already-earned door solely from the current replay slots: emptying/replaying the melody must not relock it or erase diya progress/rewards. The door's Back to melody restores the solved snapshot; Return to door preserves the current diya attempt. All three melody navigation/restart controls stay inside the card.
- Chapter 1 scopes its responsive header styles to .chapter-one-layout. Header and Back/instruction line track actual scene width through ResizeObserver, with desktop rows reserved before scene sizing. Sound uses Game's shared audioControls and accessible Modal; closing it never stops the shared track. Room Resume adventure is game navigation for unfinished lock/reward progress, while audio gesture recovery stays in Sound as Start / Resume music.
- Chapter 1 inventory width follows the scene via the existing ResizeObserver alignment. InventoryOptions owns only transient disclosure state; its handlers call the original confirmed restart actions. Readable log items use open("log") so clue/inventory deduplication remains centralized. Fragment items are static with default cursor, not fake buttons. Keep icon SVGs local and preserve stored item strings.
- AdventureControls shares the Options inventory menu, map/book SVGs, BackArrow and steady sparkle markers between Chapters 1–2. C1 keepsakes use colour-specific local SVGs instead of emoji-only rendering; labels stay in aria/title. Modal's optional top-left Back is only configured by Chapters 1–2 and must not alter Chapter 3's dialog behavior.
- Chapter 2 no longer exposes hints or desk Resume. Preserve serialized hint fields for compatibility; do not change the shared route engine's chances/rotation/swap/Stop semantics. During the Pumba pause only Reply and Stop are shown. The completion card reads nextAvailable from Game's existing chapterThreeUnlocked state, without changing Chapter 3 itself.


## Chapter 4 finale motion
- Entrance stagger, envelope letter-rise/sibling-softening and the candlelit final/gift screens live only in the "Chapter 4 magic" block of chapterFourTheme.css; animations use `translate`/`scale` with backwards fill so existing envelope transforms and hover still apply, and all motion is disabled under reduced motion. Why: visual-only polish without touching Chapter 4 logic or timing (520ms opening delay).
