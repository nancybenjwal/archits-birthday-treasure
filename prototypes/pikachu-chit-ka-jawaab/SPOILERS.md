# SPOILERS — three-board Chit ka jawaab deck

Do not open before playtesting. The page/server never serves this file.

## Gulmohar Gali 🌸 (gulmohar-v2)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"C1","outArrow":"E","replyArrow":"S","fixed":{"A1":"ES","C1":"ESW","D1":"SW","D3":"NSW","D4":"NW","A2":"NS","A3":"NE","B3":"NW"},"sockets":["B1","D2","C3","C4","B2","C2"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **3 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: connection at A2.

Solved tile paths: EW, NS, ES, NE, ES, NW
Minimum solution length: **8 tile-edit actions** (quarter-turn = 1, swap = 1; selecting a tile is free). All 15,360 states were covered by breadth-first search from every valid solution.
Shortest edits:
1. Rotate tile 1 right
2. Rotate tile 1 right
3. Swap tiles 1 and 4
4. Rotate tile 2 left
5. Swap tiles 2 and 3
6. Rotate tile 2 right
7. Swap tiles 5 and 6
8. Rotate tile 5 left

Winning outgoing: A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4
Winning reply: D4 → D3 → D2 → D1 → C1 → C2 → B2 → B3 → A3 → A2 → A1

First-delivery witness with 4 changed route tiles (4 total changed tiles): EW, NS, ES, NE, NW, SW
Route: A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4

Tempting first-success/return-failure arrangement (5 minimum edits): SW, EW, NS, NE, NE, SW
Outbound: A1 → B1 → B2 → C2 → C3 → C4 → D4
Reply: D4 → D3 → D2; fails connection at D2.

Every distinct outbound route, represented once:
1. A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4; representative tiles EW, NS, ES, NE, NE, NE
2. A1 → B1 → C1 → D1 → D2 → C2 → C3 → C4 → D4; representative tiles EW, NW, NS, NE, NE, ES
3. A1 → B1 → B2 → C2 → C3 → C4 → D4; representative tiles SW, NS, NS, NE, NE, SW

Outcome counts: {"outbound:connection":11574,"outbound:loop":644,"reply:connection":21,"reply:delivered":1,"outbound:wall":22,"outbound:edge":3098}.

## Chaand Wali Gali 🌙 (chaand-v2)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"C1","outArrow":"E","replyArrow":"S","fixed":{"A1":"ES","B1":"EW","C1":"ESW","D2":"NS","D3":"NSW","B3":"EW","A4":"NE","B4":"EW","D4":"NW","B2":"EW"},"sockets":["D1","C3","A3","C4","A2","C2"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **3 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: edge at D1.

Solved tile paths: SW, EW, ES, EW, NE, NW
Minimum solution length: **8 tile-edit actions** (quarter-turn = 1, swap = 1; selecting a tile is free). All 15,360 states were covered by breadth-first search from every valid solution.
Shortest edits:
1. Rotate tile 1 left
2. Rotate tile 2 right
3. Swap tiles 2 and 5
4. Rotate tile 2 right
5. Rotate tile 3 right
6. Swap tiles 3 and 4
7. Swap tiles 3 and 6
8. Rotate tile 3 left

Winning outgoing: A1 → B1 → C1 → D1 → D2 → D3 → C3 → B3 → A3 → A4 → B4 → C4 → D4
Winning reply: D4 → D3 → D2 → D1 → C1 → C2 → B2 → A2 → A1

First-delivery witness with 3 changed route tiles (3 total changed tiles): SW, ES, NS, NE, NS, SW
Route: A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4

Tempting first-success/return-failure arrangement (4 minimum edits): SW, ES, NS, NE, NS, SW
Outbound: A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4
Reply: D4 → D3 → D2 → D1 → C1 → C2; fails connection at C2.

Every distinct outbound route, represented once:
1. A1 → B1 → C1 → D1 → D2 → D3 → C3 → B3 → A3 → A4 → B4 → C4 → D4; representative tiles SW, EW, ES, EW, NE, NE
2. A1 → B1 → C1 → D1 → D2 → D3 → C3 → C2 → B2 → A2 → A3 → A4 → B4 → C4 → D4; representative tiles SW, NE, NS, EW, ES, SW
3. A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4; representative tiles SW, ES, NS, NE, NS, NE

Outcome counts: {"outbound:connection":9839,"outbound:edge":5334,"outbound:loop":122,"reply:connection":62,"reply:delivered":1,"reply:edge":2}.

## Patang Wali Gali 🪁 (patang-v2)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"B1","outArrow":"E","replyArrow":"W","fixed":{"A1":"E","B1":"ESW","C1":"ESW","D1":"SW","D2":"NS","B4":"NE","D4":"W"},"sockets":["D3","C3","B3","C4","B2","C2"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **3 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: connection at D4.

Solved tile paths: NW, EW, ES, EW, NE, NW
Minimum solution length: **8 tile-edit actions** (quarter-turn = 1, swap = 1; selecting a tile is free). All 15,360 states were covered by breadth-first search from every valid solution.
Shortest edits:
1. Rotate tile 1 right
2. Swap tiles 1 and 2
3. Rotate tile 1 right
4. Rotate tile 3 right
5. Swap tiles 3 and 4
6. Swap tiles 3 and 6
7. Rotate tile 5 right
8. Rotate tile 5 right

Winning outgoing: A1 → B1 → C1 → D1 → D2 → D3 → C3 → B3 → B4 → C4 → D4
Winning reply: D4 → C4 → B4 → B3 → C3 → D3 → D2 → D1 → C1 → C2 → B2 → B1 → A1

First-delivery witness with 4 changed route tiles (4 total changed tiles): NW, EW, ES, EW, SW, ES
Route: A1 → B1 → C1 → D1 → D2 → D3 → C3 → B3 → B4 → C4 → D4

Tempting first-success/return-failure arrangement (4 minimum edits): NW, ES, NS, NE, SW, NS
Outbound: A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4
Reply: D4 → C4 → C3 → D3 → D2 → D1 → C1 → C2 → C3; fails connection at C3.

Every distinct outbound route, represented once:
1. A1 → B1 → C1 → D1 → D2 → D3 → C3 → B3 → B4 → C4 → D4; representative tiles NW, EW, ES, EW, NE, NE
2. A1 → B1 → C1 → D1 → D2 → D3 → C3 → C2 → B2 → B3 → B4 → C4 → D4; representative tiles NW, NE, NS, EW, ES, SW
3. A1 → B1 → C1 → D1 → D2 → D3 → C3 → C4 → D4; representative tiles NW, ES, NS, NE, NS, NE

Outcome counts: {"outbound:connection":12399,"outbound:edge":2672,"outbound:wall":102,"outbound:loop":122,"reply:connection":62,"reply:delivered":1,"reply:wall":2}.

## Counting and reproducibility
Each map enumerates choose(6,2) × 2² × 4⁴ = 15,360 configurations. Identical pieces have no IDs; equivalent straight rotations have only two states. UI and solver call the same journey()/attempt() engine. All three fixed maps differ even after whole-board rotation/reflection, and all three winning outbound cell sequences differ. Session/chance/deck/refresh rules have separate automated tests in session.test.mjs. Difficulty still needs Nancy’s human playtest.