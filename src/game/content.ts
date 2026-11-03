// ============================================================
// EDIT ME: all story text, puzzle data, images and videos live here.
// Swap images by replacing files in src/assets, videos by adding URLs below.
// ============================================================
import livingRoom from "@/assets/living-room.jpg";
import crewFigures from "@/assets/crew-figures.png";

export const images = { livingRoom, crewFigures };

export const title = "Captain Pumba: Goomba's Hidden Treasure";
export const intro = {
  heading: "Captain Pumba, your birthday treasure is missing.",
  body: "Someone has hidden Goomba's treasure somewhere in the ship's quarters. Search the living room, gather evidence, and crack the lock. Only a true captain can reason their way to the first map fragment.",
  cta: "Set sail",
};

export type SymbolId = "duck" | "cat" | "mug" | "flower";
export const symbols: Record<SymbolId, { label: string; emoji: string }> = {
  duck: { label: "Yellow duck", emoji: "🦆" },
  cat: { label: "White cat", emoji: "🐈" },
  mug: { label: "Red mug", emoji: "☕" },
  flower: { label: "Red flower", emoji: "🌺" },
};

/** The one correct arrangement, slot 1 → slot 4 (left to right). */
export const solution: SymbolId[] = ["flower", "duck", "mug", "cat"];

export type HotspotId = "archit" | "nancy" | "log" | "box";
export type Clue = { id: string; source: string; text: string };

// Positions are % of the room image (left, top, width, height).
export const hotspots: Record<
  HotspotId,
  { label: string; pos: [number, number, number, number]; title: string; dialogue: string[]; clue?: Clue; item?: string }
> = {
  archit: {
    label: "Archit figure",
    pos: [21, 54, 13, 40],
    title: "Captain Pumba (figure)",
    dialogue: [
      "The little captain looks up from his laptop.",
      "\u201cMy duck is a fussy sailor. He refuses to sit right beside the cat. Not on the left, not on the right.\u201d",
    ],
    clue: { id: "c-archit", source: "Archit figure", text: "The duck is NOT directly next to the cat." },
  },
  nancy: {
    label: "Nancy figure",
    pos: [8, 54, 13, 40],
    title: "First Mate Nancy (figure)",
    dialogue: [
      "Nancy raises her red mug in a toast.",
      "\u201cThe lock has four slots, numbered 1 to 4 from left to right. Every one of our four treasures goes in exactly one slot. The captain's log on the table holds the rest.\u201d",
    ],
    clue: { id: "c-nancy", source: "Nancy figure", text: "Four slots, numbered 1 to 4 left to right. Duck, cat, mug and flower each used once." },
  },
  log: {
    label: "Captain's log",
    pos: [77, 80, 14, 12],
    title: "Captain's Log, Day 1",
    dialogue: [
      "\u201cI hid the treasure and sealed it with the crew's four keepsakes. Should I forget the order, remember:\u201d",
      "\u2022 The duck sits at neither end.\n\u2022 The cat sits immediately to the right of the mug.\n\u2022 The flower sits somewhere to the left of the duck.",
    ],
    clue: {
      id: "c-log",
      source: "Captain's log",
      text: "Duck not at either end. Cat immediately right of mug. Flower somewhere left of duck.",
    },
    item: "Captain's log",
  },
  box: {
    label: "Locked chest",
    pos: [34, 59, 11.5, 11],
    title: "The Locked Chest",
    dialogue: ["A sturdy chest with a gold padlock. Four empty slots wait for the crew's keepsakes."],
  },
};

// Items placed on the coffee table next to the figures (pick up to inventory).
export const startingInventory: string[] = [];
export const rewardItem = "Map fragment I";

export const hints = [
  "Start with the duck: it can't be at either end, so it's in slot 2 or 3.",
  "The mug and cat are a glued pair (mug, then cat). If the duck were in slot 3, where could that pair fit without touching the duck... and the cat?",
  "The duck must be in slot 2. Then mug-cat takes slots 3–4, and the flower is in slot 1.",
];

export const success = {
  heading: "The lock clicks open!",
  body: "Inside, wrapped in sailcloth, lies the first fragment of Goomba's map. A faint X glows near the edge... the voyage continues.",
};

export const chapters = [
  { id: 1, name: "Chapter 1: The Missing Treasure", locked: false },
  { id: 2, name: "Chapter 2: Coming soon", locked: true },
];

// EDIT ME: add video URLs (mp4 or YouTube embed) when ready.
export const crewMessages: { from: string; videoUrl?: string }[] = [
  { from: "Mum & Dad" },
  { from: "The friends crew" },
  { from: "A surprise guest" },
];
