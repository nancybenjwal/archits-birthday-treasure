# SPOILERS — three-board Chit ka jawaab deck

Do not open before playtesting. The page/server never serves this file.

## Gulmohar Gali 🌸 (gulmohar)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"B3","outArrow":"E","replyArrow":"S","fixed":{"A1":"E","D4":"N","C2":"NW","A2":"ES","A3":"NS","B3":"NES","C3":"EW","D2":"EW"},"sockets":["B1","C1","B2","D3","A4","B4"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **3 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: connection at C1.

Solved tile paths: EW, SW, EW, SW, NE, NW
Shortest edits:
1. Rotate tile 2 left
2. Swap tiles 2 and 3
3. Swap tiles 3 and 6
4. Swap tiles 4 and 5
5. Rotate tile 4 right

Winning outgoing: A1 → B1 → C1 → C2 → B2 → A2 → A3 → A4 → B4 → B3 → C3 → D3 → D4
Winning reply: D4 → D3 → C3 → B3 → B4 → A4 → A3 → A2 → B2 → C2 → C1 → B1 → A1

First-delivery witness with 3 changed route tiles (3 total changed tiles): EW, SW, ES, SW, ES, EW
Route: A1 → B1 → C1 → C2 → B2 → B3 → C3 → D3 → D4

Tempting first-success/return-failure arrangement: EW, SW, ES, SW, NS, NE
Outbound: A1 → B1 → C1 → C2 → B2 → B3 → C3 → D3 → D4
Reply: D4 → D3 → C3 → B3 → B4 → C4; fails wall at C4.

Every distinct outbound route, represented once:
1. A1 → B1 → C1 → C2 → B2 → A2 → A3 → A4 → B4 → B3 → C3 → D3 → D4; representative tiles EW, SW, EW, SW, NE, NW
2. A1 → B1 → C1 → C2 → B2 → B3 → C3 → D3 → D4; representative tiles EW, SW, ES, SW, NS, NE
3. A1 → B1 → B2 → B3 → C3 → D3 → D4; representative tiles SW, NS, NS, SW, NE, NE

Outcome counts: {"outbound:connection":11509,"outbound:wall":320,"outbound:edge":3418,"reply:delivered":1,"reply:wall":18,"reply:connection":67,"reply:edge":27}.

## Chaand Wali Gali 🌙 (chaand)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"C3","outArrow":"W","replyArrow":"E","fixed":{"A1":"E","D4":"W","B2":"NE","C1":"ES","D2":"NS","D3":"NW","C3":"NEW","A3":"ES","C4":"EW","A2":"ES"},"sockets":["B1","D1","C2","B3","A4","B4"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **2 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: connection at C1.

Solved tile paths: SW, SW, NW, EW, NE, EW
Shortest edits:
1. Swap tiles 1 and 4
2. Rotate tile 1 right
3. Rotate tile 2 right
4. Swap tiles 2 and 6
5. Rotate tile 2 right
6. Rotate tile 2 right
7. Rotate tile 3 left

Winning outgoing: A1 → B1 → B2 → C2 → C1 → D1 → D2 → D3 → C3 → B3 → A3 → A4 → B4 → C4 → D4
Winning reply: D4 → C4 → B4 → A4 → A3 → B3 → C3 → D3 → D2 → D1 → C1 → C2 → B2 → B1 → A1

First-delivery witness with 2 changed route tiles (3 total changed tiles): SW, NS, SW, ES, NS, NE
Route: A1 → B1 → B2 → C2 → C3 → B3 → B4 → C4 → D4

Tempting first-success/return-failure arrangement: SW, NS, SW, ES, NS, NE
Outbound: A1 → B1 → B2 → C2 → C3 → B3 → B4 → C4 → D4
Reply: D4 → C4 → B4 → B3 → C3 → D3 → D2 → D1; fails edge at D1.

Every distinct outbound route, represented once:
1. A1 → B1 → B2 → C2 → C3 → B3 → B4 → C4 → D4; representative tiles SW, NS, SW, ES, NS, NE
2. A1 → B1 → B2 → C2 → C3 → B3 → A3 → A4 → B4 → C4 → D4; representative tiles SW, NE, SW, EW, NE, EW
3. A1 → B1 → B2 → C2 → C1 → D1 → D2 → D3 → C3 → B3 → A3 → A4 → B4 → C4 → D4; representative tiles SW, SW, NW, EW, NE, EW

Outcome counts: {"outbound:connection":12587,"outbound:edge":2764,"reply:edge":3,"reply:connection":5,"reply:delivered":1}.

## Patang Wali Gali 🪁 (patang)
Fixed map: {"goomba":"A1","pumba":"D4","fork":"B4","outArrow":"E","replyArrow":"W","fixed":{"A1":"E","D4":"N","C1":"EW","D2":"NW","C2":"EW","A3":"NS","A4":"NE","B4":"NEW","C3":"ES","B3":"NS"},"sockets":["B1","D1","A2","B2","D3","C4"]}

Exactly one round-trip winner in 15,360 visually distinct arrangements. 3 actual outbound cell sequences. First delivery minimum: **2 distinct changed tiles on its route**. Route comparison uses a Set of visited socket cells; rotations of the same tile count once and unused-tile changes do not count.
Zero edits fail before Pumba: connection at B2.

Solved tile paths: EW, SW, ES, EW, SW, NW
Shortest edits:
1. Rotate tile 1 left
2. Swap tiles 1 and 3
3. Rotate tile 1 right
4. Rotate tile 2 left
5. Swap tiles 4 and 5
6. Rotate tile 4 right

Winning outgoing: A1 → B1 → C1 → D1 → D2 → C2 → B2 → A2 → A3 → A4 → B4 → C4 → C3 → D3 → D4
Winning reply: D4 → D3 → C3 → C4 → B4 → A4 → A3 → A2 → B2 → C2 → D2 → D1 → C1 → B1 → A1

First-delivery witness with 2 changed route tiles (3 total changed tiles): SW, NE, NS, NS, SW, NW
Route: A1 → B1 → B2 → B3 → B4 → C4 → C3 → D3 → D4

Tempting first-success/return-failure arrangement: EW, SW, NS, ES, SW, NW
Outbound: A1 → B1 → C1 → D1 → D2 → C2 → B2 → B3 → B4 → C4 → C3 → D3 → D4
Reply: D4 → D3 → C3 → C4 → B4 → A4 → A3 → A2 → A1; fails connection at A1.

Every distinct outbound route, represented once:
1. A1 → B1 → C1 → D1 → D2 → C2 → B2 → B3 → B4 → C4 → C3 → D3 → D4; representative tiles EW, SW, NS, ES, SW, NW
2. A1 → B1 → C1 → D1 → D2 → C2 → B2 → A2 → A3 → A4 → B4 → C4 → C3 → D3 → D4; representative tiles EW, SW, ES, EW, SW, NW
3. A1 → B1 → B2 → B3 → B4 → C4 → C3 → D3 → D4; representative tiles SW, NS, NE, NS, SW, NW

Outcome counts: {"outbound:connection":11631,"outbound:edge":3710,"reply:connection":16,"reply:delivered":1,"reply:edge":2}.

## Counting and reproducibility
Each map enumerates choose(6,2) × 2² × 4⁴ = 15,360 configurations. Identical pieces have no IDs; equivalent straight rotations have only two states. UI and solver call the same journey()/attempt() engine. All three fixed maps differ even after whole-board rotation/reflection, and all three winning outbound cell sequences differ. Session/chance/deck/refresh rules have separate automated tests in session.test.mjs. Difficulty still needs Nancy’s human playtest.