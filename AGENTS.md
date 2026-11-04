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
- Chapter 1 ending: after the chest, a physical drawer-beneath-the-TV
  chocolate-and-note instruction, a secret-phrase check (answer only in content config, never
  shown or narrated), a teasing three-option question, and a completion
  screen. Progress fields: phraseAccepted, teaseAnswer, chapterComplete.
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
- Chapter 2 and the friends-and-family video finale are unfinished.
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
