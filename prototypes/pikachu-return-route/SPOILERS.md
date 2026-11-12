# SPOILERS — solution and exhaustive proof

Do not open until after playtesting.

## Layout
Four editable sockets: A2 (1), B2 (2), D2 (3), A3 (4). Other cells: A1 gate ES, B1 inbox W, C2 switch EW, B3 fixed crossing NESW (straight through), C3 single-use bridge EW, D3 fork NSW (empty→S, carrying→W), B4 start N, D4 chit dead-end N. C1,D1,A4,C4 are walls.

## Unique solved layout
Tile 1: NS
Tile 2: ES
Tile 3: SW
Tile 4: NE

## Shortest edits from the starting board
1. Swap tiles 1 and 2
2. Swap tiles 1 and 3

## Winning route
B4 → B3 → B2 → C2 → D2 → D3 → D4 → D3 → C3 → B3 → A3 → A2 → A1 → B1

## Tempting starting route
B4 → B3 → B2 → A2 → A3 → B3 → C3 → D3 → D4 → D3 → C3
Collects the chit, then fails at the collapsed bridge. The far-side step collapses the bridge, not entry onto it.

## Proof
Exactly 512 distinct arrangements: 4 placements of the one straight × 2 straight orientations × 4³ corner orientations. Corners are indistinguishable; straights have only two distinct orientations.
Outcome counts: {"connection":433,"delivered":1,"wall":22,"edge":38,"gate":16,"bridge":2}. Exactly one win. Solver imports the same simulate() used by app.mjs. No separate movement implementation. Disabling switch activation yields zero wins; the solved arrangement then fails at the gate. A new simulation restores the bridge with the arrangement unchanged. Exact initial repeated results compare equal.

The only additional routing tile is a fixed crossover: it never turns or chooses a branch. The chit is a visibly marked turnaround dead-end. These rules allow both journeys on 4×4 without a second fork, larger board or mid-run editing. Four editable pieces replace five because the fork/bridge/crossing use space; all four are used in the winning route.

Five-minute difficulty remains a human-playtesting target, not a solver result.
