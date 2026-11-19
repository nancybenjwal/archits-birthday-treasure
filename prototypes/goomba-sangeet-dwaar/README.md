> Archived design notes: runnable demo pages/servers were removed during production cleanup.
> The birthday application lives in `src/game/`; paired-route regression verification is
> `node src/test/paired/engine.test.mjs` from the repository root.

# Goomba ka Sangeet Dwaar — standalone Chapter 3 playtest
Run from the repository root:

    node prototypes/goomba-sangeet-dwaar/server.mjs

Open http://localhost:4183/. Optional alternative port: `PORT=4184 node prototypes/goomba-sangeet-dwaar/server.mjs`.

No main-game imports or storage access; refreshing starts a fresh playtest. Chapter 3 in the main adventure stays locked. No external assets, dependencies or recordings. Notes are original sine-wave phrases generated locally with Web Audio after a Run click. Muted and unsupported-audio play has the same visual sequence. Simple emoji labels and CSS doorway are placeholders.

Verification: `node prototypes/goomba-sangeet-dwaar/verify.mjs`. Answer and proof are in **SPOILERS.md**, deliberately not served by the playtest server.

## Second act: Chaar taal, chhe diye
After solving the musical door, its controls and hints disappear. The personal invitation and “Dwaar ke andar chalein? 💙” button lead to the six-diya challenge. Nothing inside is shown before that click.

Six lamps stay in one row. A direct tap toggles the lamp and immediate neighbours, costing one of four moves. “Asar dekhein” switches to free preview: select any lamp to inspect affected lamps without spending a move (also hover/focus previews). Switch preview off to play. Undo restores the last pattern and move, including after exhaustion; retry always restores the same starting pattern. Native buttons support Tab, Enter and Space. Muted and unsupported-audio play remains fully visual. Reduced-motion disables flame movement; lit/off labels and outlines remain.

The diya puzzle is silent. Original percussion is synthesized locally on victory; success replays the first door's unlocked melody over soft original beats. No recordings or external audio are fetched. Refresh starts a new playtest; no main-game storage is read or written.

Second-act verification: `node --test prototypes/goomba-sangeet-dwaar/lamps.test.mjs` (use Node 22). To regenerate both spoiler proofs: run `verify.mjs`, then `node prototypes/goomba-sangeet-dwaar/lamps.test.mjs --proof`.

The quiet speaker icon sits beside Dhun bajao, with Mute sound / Unmute sound tooltips and accessible labels. It is hidden during the silent diya stage, returns beside the victory message, and retains the same mute choice.
