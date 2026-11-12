// Three distinct fixed maps; no solutions or solver witnesses are shipped.
export const boards = [
  {
    "size": 4,
    "goomba": "A1",
    "pumba": "D4",
    "fork": "B3",
    "outArrow": "E",
    "replyArrow": "S",
    "sockets": [
      "B1",
      "C1",
      "B2",
      "D3",
      "A4",
      "B4"
    ],
    "fixed": {
      "A1": "E",
      "D4": "N",
      "C2": "NW",
      "A2": "ES",
      "A3": "NS",
      "B3": "NES",
      "C3": "EW",
      "D2": "EW"
    },
    "initial": [
      "EW",
      "NE",
      "SW",
      "NE",
      "ES",
      "EW"
    ],
    "id": "gulmohar",
    "name": "Gulmohar Gali 🌸",
    "hints": [
      "The fork in Gulmohar Gali 🌸 is at B3. It takes a different direction for the reply, so trace the return route before running.",
      "At B3, Goomba’s chit goes east →; Pumba’s reply goes south ↓. Plan a route for each printed arrow.",
      "After the blue reply arrow, Pikachu reaches B4. Trace backwards from Goomba to reserve the return route’s corners and straights. Use the remaining pieces to plan the outgoing route."
    ]
  },
  {
    "size": 4,
    "goomba": "A1",
    "pumba": "D4",
    "fork": "C3",
    "outArrow": "W",
    "replyArrow": "E",
    "sockets": [
      "B1",
      "D1",
      "C2",
      "B3",
      "A4",
      "B4"
    ],
    "fixed": {
      "A1": "E",
      "D4": "W",
      "B2": "NE",
      "C1": "ES",
      "D2": "NS",
      "D3": "NW",
      "C3": "NEW",
      "A3": "ES",
      "C4": "EW",
      "A2": "ES"
    },
    "initial": [
      "EW",
      "NS",
      "NE",
      "ES",
      "NE",
      "NE"
    ],
    "id": "chaand",
    "name": "Chaand Wali Gali 🌙",
    "hints": [
      "The fork in Chaand Wali Gali 🌙 is at C3. It takes a different direction for the reply, so trace the return route before running.",
      "At C3, Goomba’s chit goes west ←; Pumba’s reply goes east →. Plan a route for each printed arrow.",
      "After the blue reply arrow, Pikachu reaches D3. Trace backwards from Goomba to reserve the return route’s corners and straights. Use the remaining pieces to plan the outgoing route."
    ]
  },
  {
    "size": 4,
    "goomba": "A1",
    "pumba": "D4",
    "fork": "B4",
    "outArrow": "E",
    "replyArrow": "W",
    "sockets": [
      "B1",
      "D1",
      "A2",
      "B2",
      "D3",
      "C4"
    ],
    "fixed": {
      "A1": "E",
      "D4": "N",
      "C1": "EW",
      "D2": "NW",
      "C2": "EW",
      "A3": "NS",
      "A4": "NE",
      "B4": "NEW",
      "C3": "ES",
      "B3": "NS"
    },
    "initial": [
      "SW",
      "NW",
      "NS",
      "SW",
      "NS",
      "NW"
    ],
    "id": "patang",
    "name": "Patang Wali Gali 🪁",
    "hints": [
      "The fork in Patang Wali Gali 🪁 is at B4. It takes a different direction for the reply, so trace the return route before running.",
      "At B4, Goomba’s chit goes east →; Pumba’s reply goes west ←. Plan a route for each printed arrow.",
      "After the blue reply arrow, Pikachu reaches A4. Trace backwards from Goomba to reserve the return route’s corners and straights. Use the remaining pieces to plan the outgoing route."
    ]
  }
];
