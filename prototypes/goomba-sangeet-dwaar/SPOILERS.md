# SPOILERS — Goomba ka Sangeet Dwaar

Do not open before playtesting.

## Verified clues
1. Damru aur bansuri ke beech theek ek jagah hai.
2. Mor pankh, bansuri ke turant baad hai.
3. Chand ki baari damru se pehle aati hai.
4. Diya, chand se pehle jalta hai.

## Answer
Diya → Chand → Bansuri → Mor pankh → Damru

## Proof and reasoning
All 120 permutations were enumerated with the same checks used by Run. Exactly one passes. Removing clues 1–4 permits 4, 5, 5, 4 arrangements respectively: none is redundant.

The originally supplied clues allow 3 solutions, with no redundant clue. The fourth clue was changed from diya-before-bansuri to diya-before-chand.

Diya precedes chand, which precedes damru, so damru cannot occupy slot 1 or 2. Bansuri must have room immediately after it for mor pankh. If damru were slot 3, bansuri would need slot 1 or 5: slot 1 leaves insufficient places before damru for diya and chand, and slot 5 leaves no room for mor pankh. Damru in slot 4 forces bansuri into slot 2, again leaving insufficient earlier places for diya and chand. Damru therefore occupies slot 5; bansuri is slot 3, mor pankh slot 4, leaving diya then chand in slots 1 and 2.

Run: node prototypes/goomba-sangeet-dwaar/verify.mjs

## SPOILERS — Chaar taal, chhe diye
Enumerated all 64 tap subsets: exactly one solves, lamps 1, 3, 4, 6. Minimum four taps; every one of its 24 orders is accepted. Exhaustive ordered sequences of lengths 0–3 also fail. Repeated taps cancel in pairs, so no shorter repeated-tap sequence can bypass this result. Each end toggles only itself and its one neighbour. Undo reverses the last toggle and restores one move. Retry uses the same initial pattern.
