> Archived design notes: runnable demo pages/servers were removed during production cleanup.
> The birthday application lives in `src/game/`; paired-route regression verification is
> `node src/test/paired/engine.test.mjs` from the repository root.

# Pikachu paired-route — standalone logic experiment

The main game and these isolated terminal/browser playtests share `src/game/paired/{boards,engine,core}.mjs`. The playtests use no birthday-game storage or external services. Their HTML, solver and proof files are not included in production.

## Browser playtest

```sh
node prototypes/pikachu-paired-route/server.mjs
```

Open **http://127.0.0.1:4184/**. Select a numbered tile, Rotate Left/Right or Swap, and inspect both path previews before Run. At Pumba, send the reply on the locked arrangement. Failed attempts retain the arrangement; after two failures, use the gold retry button. Review either attempted route with the step slider. Stop is free. Refresh starts a fresh playtest only.

Both playtests import the exact shared boards, engine and core session; the local wrappers re-export these modules. Animation delays displaying the session result; it does not calculate a different route. No solution, solver or proof file is served. Only the existing local Pikachu image is borrowed from the main game. This folder is outside public/src and is not part of the Pages build.

Start from the repository root:

```sh
node prototypes/pikachu-paired-route/play.mjs
```

## Rules

- A1 is Goomba's home; D4 is Pumba's inbox. Each departure is indicated by its road. Arrive through a connected entrance.
- Six numbered sockets contain six distinct linked pieces. Each has a 💌 delivery path and a 💙 reply path. Inspect both before running. These are alternative roads for the two journeys, not a branching choice during movement.
- Select a numbered slot, rotate left/right by 90°, or swap with another numbered slot. Both paths move together. Fixed roads and walls stay put. Directions are absolute: N up, E right, S down, W left.
- Pikachu follows the active path automatically. A missing entrance, edge, wall, dead end or loop stops the journey at the reported cell. The trace records both journeys.
- `run` sends the chit to Pumba. At the handoff, `reply` sends the reply home with the same arrangement locked. No editing between deliveries. `stop` abandons the handoff for free; the next run starts from Goomba again.
- A stuck journey consumes one of two chances. Failed arrangements stay editable after the first failure. After the second, the board and traces remain available; `retry` explicitly deals the next board. Each board appears once per shuffled cycle, with no immediate cycle-boundary repeat. Inspection is free.
- A successful return completes the round. `retry` then permits another experimental board. There are no hints or solution commands.

## Reproduce the measurements

```sh
node prototypes/pikachu-paired-route/verify.mjs
node --test prototypes/pikachu-paired-route/engine.test.mjs
```

Verification enumerates all **1,474,560 canonical arrangements per board** using the same traversal as play. All six paired pieces are distinct; the one straight/straight piece has only two visually different joint rotations. Full solutions, exact minimum commands and counterexamples are in **[SPOILERS.md](./SPOILERS.md)**, never loaded by play.

| Board | Full solutions | Linked outbound plans | Distinct cell routes | Shared tiles with different phase paths | Minimum quarter-turns + swaps |
|---|---:|---:|---:|---:|---:|
| Postcard Lane | 1 | 480 | 4 | 5 | 8 + 4 = 12 |
| Moonlit Lane | 1 | 480 | 4 | 5 | 9 + 3 = 12 |
| Ribbon Lane | 1 | 456 | 5 | 5 | 7 + 5 = 12 |

**Counting limitation:** a linked outbound plan includes the physical route and the identities/joint orientations of pieces used on that route. Different unused pieces do not count. Different used pieces can have identical delivery ports but different reply ports, so they create meaningful coupled choices without creating a new cell route. If the requirement means six different *cell sequences*, these boards **do not meet it**. A design search across 101 candidates in this simple-path family found none meeting that stronger target plus uniqueness and four differently constrained shared tiles; this is not an impossibility proof for all 4×4 designs.

All six editable pieces are used on both winning journeys; five need different delivery/reply ports. The solver also finds 3–5 losing arrangements per board whose openings on **both** faces fit every fixed neighbour: local fit and a successful outbound delivery are insufficient. The reply must be planned globally. Unpruned enumeration catches shortcuts and alternative winning arrangements.

No legal editable arrangement is irrecoverably unsolvable: unrestricted swaps connect all permutations and rotations connect every canonical orientation. The minimum-edit construction reaches the unique winner from any such arrangement. Exhausted attempts intentionally require a new board. Malformed boards are rejected, not counted as playable states.

## Difficulty measurements and approval

Nancy approved this design for Chapter 2 after browser playtesting. Twelve edits are a mechanical distance, **not evidence of 10–15 minutes of reasoning**. Five interdependent phase constraints and locally plausible failures improve coupling, but four/five physical routes remain a difficulty limit. A larger board or additional junction is outside this approved integration.

The approved main-game integration uses a versioned board/session schema and preserves legacy earned rewards. The browser playtest provides separate phase previews and stable piece identities for difficulty testing, not approval of a production UI or human solve time. It has no persistence, audio or rewards; existing game persistence and reshuffling remain untouched.
