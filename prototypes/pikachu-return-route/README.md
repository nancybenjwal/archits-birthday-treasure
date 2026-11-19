> Archived design notes: runnable demo pages/servers were removed during production cleanup.
> The birthday application lives in `src/game/`; paired-route regression verification is
> `node src/test/paired/engine.test.mjs` from the repository root.

# Standalone Pikachu return-route playtest

From the repository root:

```sh
node prototypes/pikachu-return-route/server.mjs
```

Open **http://127.0.0.1:4180/**. If needed, use `PORT=4181` before the command.
No npm install, live chapter import, paid service or build is needed.

The page uses the existing local Pikachu PNG and parchment/gold/blush visual palette.
Progress is isolated by its separate origin and `pumba-route-lab-v1` storage key.
Only the prototype arrangement and optional hints are saved. Every new Run resets
bridge/switch/chit state. The birthday adventure’s progress is never accessed.

Four numbered tiles can be rotated and swapped. The fork uses its visible empty/carrying
arrows. The fixed crossing always goes straight through. Pick up the chit and turn around
at its dead-end. The bridge collapses after one crossing; activate the switch to open the
gate before delivering. Failed traces can be scrubbed step by step.

## Verification (no solution printed)

```sh
node prototypes/pikachu-return-route/verify.mjs
```

The exhaustive solver imports the exact movement engine used by the page. It checks
all 512 arrangements modulo identical pieces and equivalent rotations, unique success,
the tempting shortcut's envelope pickup and second-crossing failure, the required
switch, and bridge restoration on retry.

**SPOILERS:** `SPOILERS.md` contains the solved layout, shortest edit sequence and proof.
The server explicitly does not serve that file or the verification script.
The five-minute difficulty target still needs your human playtest.
