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
- Chapter 2 uses “Pikachu ki special delivery 💛”: the verified 4×4 route
  board has five swappable/rotatable tiles, envelope D1, switch A3, gate C4
  and on-screen inbox D4. Two straights and three corners give exactly one
  solution among 2,560 visually distinct configurations (exhaustively tested).
  Runs animate route/failure location; Stop and Close retain the arrangement.
  routeVersion 1 saves the board, migrates unfinished legacy code puzzles and
  preserves solved/completed rewards. Legacy code hints reset for the new puzzle.
  The courier uses Nancy’s supplied transparent src/assets/pikachu-courier.png.
  Its transparent padding is framed in CSS, with crisp pixel edges and no tap
  interception. The switch keeps its lightning marker; no physical search is involved.
  Presentation uses three short steps and keyboard-accessible expandable help;
  landmark states, fixed locks, double selection outlines and failure crosses
  supplement colour. Pickup/switch highlights and success hearts respect reduced
  motion. No implementation notes appear in gameplay. The original PNG pixels
  and transparency are preserved; source image configuration lives in content.ts.
  See src/game/AGENTS.md. Chapter 3 and the finale stay locked.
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
  sender names or media. Chapter 3 and the finale remain unavailable.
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
