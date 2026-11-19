# Archits Birthday Treasure

Build a personalised birthday mystery game called “Captain Pumba: Goomba’s Hidden Treasure”. This is a playable point-and-click adventure for my husband Archit, who loves One Piece, Luffy, and challenging puzzles. Use React and TypeScript. Build only the first chapter now. VISUAL DIRECTION Create a warm, illustrated adventure with ocean blue, parchment, gold accents, and playful pirate details. Use the uploaded room photo as the visual reference: large TV, light wooden cabinet, two coffee tables. Preserve recognisable furniture and proportions. Avoid a generic dashboard or landing-page layout. Our customised LEGO figures are the main characters. Match their uploaded references: Archit has black hair, a striped top, laptop, yellow duck, and blue base. Nancy has black hair, an animal-print top, red mug, red flower, white cat, and green base. FIRST CHAPTER Start with “Captain Pumba, your birthday treasure is missing.” Then show the interactive living-room scene. Include three discoverable objects: the figures, a captain’s log on the coffee table, and a locked box in the TV cabinet. Create one self-contained, moderately challenging logic puzzle. All evidence needed must be available in the scene. Do not require obscure anime trivia or personal dates. Ensure the puzzle has exactly one solution. Add an inventory, a clue notebook, three progressive hints, clear feedback, and localStorage progress saving. Solving the puzzle awards the first map fragment. Show the next chapter as locked. Include a locked finale called “Messages from Your Crew” with a placeholder for friends’ and parents’ birthday videos. No login, database, payments, or runtime AI. Use placeholder artwork where necessary and make images, dialogue, puzzle content, and videos easy to replace. Support laptop screens and mobile. Add a sound toggle; start with sound off.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8cd3e328-70c1-4745-b868-39c07a1507a0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Use **Node.js 22.12 or newer and npm 11 or newer**. Node 18 is not supported by
the Vite/TanStack build tools. With [nvm](https://github.com/nvm-sh/nvm#installing-and-updating),
run the following from the project folder:

```sh
nvm install
nvm use
npm install --global npm@11
npm install
npm run dev
```

Open the local URL printed by Vite. No environment variables, API keys, or database
are required. Game progress is saved in your browser's localStorage.

Use `npm ci` for a clean install using `package-lock.json`. The existing `bun.lock`
is for Lovable's Bun workflow; npm uses `package-lock.json`.

If installation reports `Cannot read properties of null (reading 'edgesOut')`,
check `node -v` and `npm -v`, then switch to the versions above. This error was
reproduced with npm 9.2.0 and npm 10.9.9; installation was verified with
Node 22.23.4 and npm 11.21.1. Vitest is pinned to the version in the original
Bun lockfile to keep its tightly coupled peer packages consistent. Do not use `--force` or
`--legacy-peer-deps` to work around an unsupported runtime.

To check the project locally:

```sh
npm test
npm run build
```

## Optional audio

Chapter 1 uses `/audio/emotional_piano.ogg` unchanged. Both this piano track
and the reserved battle track are listed as CC0. Sources are recorded in
[AUDIO_SOURCES.md](AUDIO_SOURCES.md); no in-game credits panel is needed.

The battle track is reserved for a future harder challenge and is never loaded
or played in Chapter 1. Its original WAV is preserved locally in ignored
`source-audio/`, outside the production build. FFmpeg is unavailable, so
`public/audio/battle.mp3` has not yet been created. The internal source document
contains the 128 kbps conversion command for when FFmpeg is available.

Music starts at 15% volume on the mission button, unless saved preferences
specify otherwise. After a refresh, click Resume adventure. Pause, music mute,
and volume controls are available during play. Preferences are saved separately
from chapter progress; sound effects have their own toggle. The player preloads
metadata only, pauses in hidden tabs, and resumes on return only if it was
previously playing and remains unmuted with nonzero volume. Failed playback
offers Retry music; the game remains playable without audio.

For future personal messages, add an `audio` URL to the relevant `narration`
entry in `src/game/content.ts` (or import a recording from `src/assets`). Only
configured recordings show Play message / Stop message controls. They never
autoplay and do not use browser text-to-speech. All story text stays readable.

## Production cleanup checkpoint

The playable adventure is in `src/game/`. Retired standalone HTML previews and
servers are removed; historical design notes remain under `prototypes/`.
`src/test/paired/engine.test.mjs` and `src/test/support/paired-solver.mjs` retain
Chapter 2's exhaustive proofs without exposing solvers or demo routes in the game.
Run `node src/test/paired/engine.test.mjs` for those checks, and `npm test`
for the application regressions. Album tests now render the production component.
The original album kit and photo-preparation script are retained as provenance
and reproducible tooling; originals stay ignored in `source-memories/`.
