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
- Personal dialogue, narration controls and saved progress are implemented.
- Chapter 1 ending: after the chest, a physical drawer-beneath-the-TV
  instruction, a secret-phrase check (answer only in content config, never
  shown or narrated), a teasing three-option question, and a completion
  screen. Progress fields: phraseAccepted, teaseAnswer, chapterComplete.
- Nancy manually verified narration playback, stopping on screen
  changes/dialogue close, and progress persistence.
- The game can continue in memory when browser storage is unavailable;
  unsupported sound effects do not block exploration.
- Chapter 2 and the friends-and-family video finale are unfinished.
- Treat the current code as authoritative; update this checkpoint
  when functionality changes.

## Implementation rules
- Keep story text, clues, and media references easy to replace.
- Support Nancy’s recorded audio with browser speech as fallback.
- Narration must be user initiated and stop when its screen closes.
- Preserve existing saved progress when extending the game.
- Physical clues require Nancy’s preparation; never claim the app
  can detect them.
- Family videos must be genuine supplied recordings.
- Run relevant tests and the production build after code changes.
- Do not commit, push, or publish unless Nancy requests it.
