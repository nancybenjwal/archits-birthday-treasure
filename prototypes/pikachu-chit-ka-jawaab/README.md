> Archived design notes: runnable demo pages/servers were removed during production cleanup.
> The birthday application lives in `src/game/`; paired-route regression verification is
> `node src/test/paired/engine.test.mjs` from the repository root.

# Chit ka jawaab — three-board, two-chance playtest

From the project root:

```sh
node prototypes/pikachu-chit-ka-jawaab/server.mjs
```

Open **http://127.0.0.1:4182/**. Use `PORT=4183` if that port is occupied.
No live chapter imports, npm installation, paid assets or deployment are needed.
The server serves only playable files and the existing local Pikachu sprite;
verification scripts, session tests and SPOILERS.md are excluded.

## Play without spoilers

Plan both deliveries before pressing Run. Six numbered tiles contain four identical
corners and two identical straights. Fixed paths and letter-specific fork arrows
vary across three maps. Goomba and Pumba keep the same addresses.

Each board starts with two chances. A stuck outbound OR return spends one chance,
exactly once. Pumba's handoff pause and the reply share the locked arrangement and
one attempt. Stop, editing, hints, trace inspection and restoring starting tiles
are free. Restoring tiles does not restore chances or change deck order.

After two failures the board and both traces remain available. Only tapping
“Phir khelein? ⚡” deals the next map. Each shuffled cycle contains all
three maps once; cycle boundaries never immediately repeat the preceding map.
A successful round trip completes the playtest.

Storage is separate from the live game and earlier prototypes: `pumba-reply-deck-v1`
on the prototype origin. Board ID/order/cycle, arrangement, chances, hints and traces
survive refresh, including zero-chance review and the locked Pumba pause. Refreshing
while Pikachu is moving stops for free and retains only steps already travelled.
No timer autoplays after reload. Old prototype storage is not read or overwritten.

## Reproducible verification (no solution printed)

```sh
node prototypes/pikachu-chit-ka-jawaab/verify.mjs
node prototypes/pikachu-chit-ka-jawaab/session.test.mjs
```

The solver checks every canonical arrangement on every map using the UI's actual
movement engine. Zero edits must fail. For EVERY outbound success it compares
starting/final paths on DISTINCT visited numbered tiles only: at least two must
change, and an outbound witness must exist with only two or three changed tiles.
A witness also changes at most three total tiles, not just three on-route tiles.
It also verifies at least three actual outbound cell sequences, failed-return
witnesses, a single round-trip-winning arrangement, and different winning routes
across maps. Session tests cover chance charging, duplicate completion callbacks,
Stop/free edits, locked handoffs, refresh, exhaustion and 20 shuffled cycles.

**SPOILERS.md** contains the exact solved layouts, edit sequences, route evidence
and exhaustive counts. Do not open it before playing. Human difficulty still needs
your playtest. The live chapters and previous prototype are unchanged.

## Compact play area
The exhausted board keeps its failure marker and shows one message/next-board
button below it. Failure detail and both traces live in collapsed “Aakhri raasta
dekhein”. The zero-chance badge and editing controls are hidden. Active controls
sit beside the board on desktop and directly below it on phones; help, hints and
history are collapsed by default. Rules, chances and shuffled order are unchanged.

The player-facing retry copy is “Dono chances khatam, Pumba. 💛” and
“Phir khelein? ⚡”. The shuffled deck remains internal: no advance warning in
rules, hints, status, reset confirmations or the retry screen; no layout-change
announcement after retry. Compact layout and collapsed final trace are preserved.
