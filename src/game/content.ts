// ============================================================
// EDIT ME: all story text, puzzle data, images and videos live here.
// Swap images by replacing files in src/assets, videos by adding URLs below.
// ============================================================
import livingRoom from "@/assets/living-room.jpg";
import crewFigures from "@/assets/crew-figures.png";

export const images = { livingRoom, crewFigures };

export const title = "Captain Pumba: Goomba's Hidden Treasure";
export const intro = {
  heading: "Captain Pumba, Goomba has a birthday mission for you.",
  body: "Pumba, this year your birthday surprise comes with a little adventure. I've hidden your treasure somewhere in our home. Our little LEGO selves know where to begin. Follow the clues, trust that clever brain of yours, and come find what I've prepared for you. — Your Goomba",
  cta: "Accept Goomba's mission",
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
      "The little captain looks up from his laptop, his yellow duck beside him. “Remember when we went out for Halloween and spotted the LEGO store in Leicester Square? We customised these little versions of ourselves together.”",
      "\u201cMy duck is a fussy sailor. He refuses to sit right beside the cat. Not on the left, not on the right.\u201d",
    ],
    clue: { id: "c-archit", source: "Archit figure", text: "The duck is NOT directly next to the cat." },
  },
  nancy: {
    label: "Nancy figure",
    pos: [8, 54, 13, 40],
    title: "First Mate Nancy (figure)",
    dialogue: [
      "Nancy raises her red mug in a toast, with her flower and white cat beside her. “That Halloween trip to the LEGO store in Leicester Square gave us these two little selves. I loved customising them together with you, Pumba.”",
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
  heading: "Your first treasure is a memory.",
  body: "A Halloween outing. An unexpected stop at the LEGO store. Two tiny versions of us coming home together. Pumba, I love that we get to collect little memories like this. Today, those two little figures are helping me make one more with you.",
  // A planned physical handoff — the app does not verify this.
  drawer:
    "Your first treasure isn’t just on this screen, Captain. Open the drawer beneath our TV. Something sweet is waiting. Bring the note back to your desk.",
};

// EDIT ME: secret phrase step (the answer is never shown or narrated).
export const phrase = {
  heading: "Found your chocolate, Pumba?",
  prompt: "Enter the secret phrase from Goomba’s note.",
  label: "Secret phrase",
  button: "Check phrase",
  answer: "GOOMBA IS THE CAPTAIN",
  wrong: "Nice try, Captain. The chocolate doesn’t contain the answer—the note does. 😏",
  right: "Chocolate secured. Secret phrase accepted. 💙",
};
export const normalisePhrase = (s: string) => s.trim().replace(/\s+/g, " ").toUpperCase();
export const phraseMatches = (s: string) => normalisePhrase(s) === normalisePhrase(phrase.answer);

export const tease = {
  question: "Captain, who deserves credit for this excellent birthday mission?",
  options: [
    { label: "Goomba. Creative genius. 👑", response: "Correct. Your chocolate privileges remain active. 😌" },
    { label: "Goomba. But I did all the hard work. 😤", response: "Your complaint has been received and lovingly ignored. 💙" },
    { label: "I want my lawyer before answering. ⚖️", response: "Your lawyer is also Goomba. Case closed. 😂" },
  ],
  continue: "Continue",
};

export const chapterComplete = {
  heading: "Chapter 1 complete",
  body: "You may be captain of this ship, but Goomba planned the voyage. Your next mission will take you to your coding desk.",
  next: "Chapter 2 is being prepared.",
};

export const chapters = [
  { id: 1, name: "Chapter 1: The Missing Treasure", locked: false },
  { id: 2, name: "The next part of your voyage", locked: true },
];

// ============================================================
// NARRATION (EDIT ME): temporary free browser voice for now.
// To use your own recorded voice later, put an mp3 in src/assets,
// import it at the top, and set e.g. audio: myRecording on an entry.
// The text below stays as the fallback and for accessibility.
// ============================================================
export type Narration = { text: string; audio?: string };
export const narration: { intro: Narration; nancy: Narration; solved: Narration; phraseAccepted: Narration; complete: Narration } = {
  intro: { text: `${intro.heading} ${intro.body}` },
  nancy: { text: hotspots.nancy.dialogue.join(" ") },
  solved: { text: `${success.heading} ${success.body} ${success.drawer} ${phrase.heading} ${phrase.prompt}` },
  phraseAccepted: { text: `${phrase.right} ${tease.question}` },
  complete: { text: `${chapterComplete.body} ${chapterComplete.next}` },
};

// EDIT ME: add video URLs (mp4 or YouTube embed) when ready.
export const crewMessages: { from: string; videoUrl?: string }[] = [
  { from: "Mum & Dad" },
  { from: "The friends crew" },
  { from: "A surprise guest" },
];
