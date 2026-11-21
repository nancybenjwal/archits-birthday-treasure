// ============================================================
// EDIT ME: all story text, puzzle data, images and videos live here.
// Swap images by replacing files in src/assets, videos by adding URLs below.
// ============================================================
import livingRoom from "@/assets/living-room.jpg";
import crewFigures from "@/assets/crew-figures.png";
import codingCorner from "@/assets/coding-corner.jpg";
import pikachuCourier from "@/assets/pikachu-courier.png";

export const images = { livingRoom, crewFigures };

export const title = "Captain Pumba: Goomba's Hidden Treasure";
export const navigation = {
  back: "←",
  room: "←",
  continue: "Continue",
};
export const restartActions = {
  chapterOne: "Restart Chapter 1",
  chapterTwo: "Restart Chapter 2",
  entire: "Restart entire adventure",
  confirmOne: "Restart Chapter 1? Its progress will reset and you will return to the prologue. Chapter 2 progress is kept, but locked until you complete Chapter 1’s full ending again. Audio preferences are kept.",
  confirmTwo: "Restart Chapter 2? Only Chapter 2 progress will reset, returning to its opening note. Chapter 1 and audio preferences are kept.",
  confirmEntire: "Restart the entire adventure? All four chapters will reset and you will return to the prologue. Audio preferences are kept.",
};

export const prologue = {
  caption: "27 August 2025 — humara pehla hello",
  heading: "Ek ‘hello’ se… hum tak. 💙",
  openingLine: "Hello Archit, Nancy this side.",
  paragraphs: [
    "Bubu, kitni formal thi na main? 😂 Tab tu Archit tha aur main Nancy. Bas do log, jo ek doosre ko jaan bhi nahi paaye the abhi.",
    "Kya pata tha ki ek din main tujhe baby, Gappa, Badudaa aur Pumba bulaungi… aur tu mera husband ban jayega.",
  ],
  continue: "Chal baby, wahin se shuru karein 💙",
  startAdventure: "Chal, adventure shuru karein? 💙",
  image: `${import.meta.env.BASE_URL}images/first-chat.jpeg`,
  imageAlt: "Nancy and Archit’s first chat on 27 August 2025: Nancy introduces herself and says Anshika shared his number; they begin chatting as friends.",
  readChat: "Pehli chat dekh 💌",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  imageRegion: "First chat screenshot. Scroll to read all messages; use zoom controls or pinch to enlarge.",
};
export const intro = {
  heading: "Happy birthday, mere Pumba! 💙",
  body: "Last year website banayi thi… iss baar socha, mere smart baby se thodi mehnat bhi karwaun. Pehle ek kiss toh de. 😘",
  dedication: "For my Pumba, from your Goomba 💙",
  cta: "Ready, Captain Pumba?",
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
export const objectControls: { label: string; objects: { id: HotspotId; label: string }[] } = {
  label: "Investigate room objects",
  objects: [
    { id: "archit", label: "Talk to Pumba" },
    { id: "nancy", label: "Talk to Goomba" },
    { id: "log", label: "Captain’s Log" },
    { id: "box", label: "Open chest" },
  ],
};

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
      "Badudaa, aapke mini version ke paas bhi laptop hai! Birthday pe toh meri taraf bhi dekh lijiye. 😂",
      "Duck and cat cannot sit directly beside each other—on either side.",
    ],
    clue: { id: "c-archit", source: "Archit figure", text: "The duck is NOT directly next to the cat." },
  },
  nancy: {
    label: "Nancy figure",
    pos: [8, 54, 13, 40],
    title: "First Mate Nancy (figure)",
    dialogue: [
      "Hiii Bubu! Tiny Goomba yahan hai, aur real wali tere paas baith ke apni hasi control kar rahi hogi. 😏",
      "The lock has four slots, numbered 1 to 4 from left to right. Use duck, cat, mug and flower exactly once. The remaining clues are in Captain’s Log.",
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

export const lockFeedback = {
  incomplete: "Fill all four slots first.",
  incorrect: "Arey Gappa, abhi nahi khula. Ek baar clues phir se dekh… main yahin hoon. 💙",
  positioned: "{correct} of 4 keepsakes are in the right slot. Check your notebook.",
};

export const success: { heading: string; body: string; drawer: string; memoryPhoto?: string } = {
  heading: "Mere smart baby ne kar liya! 💙",
  body: "Halloween pe nikle the, LEGO store dikha aur hum andar chale gaye… phir apne chhote-chhote versions bana ke ghar le aaye. Baby, mujhe tere saath aise chhote moments bohot pyaare lagte hain. Iss baar socha, tiny hum bhi tere birthday surprise mein meri help karein. 💙",
  // Add memoryPhoto only after Nancy supplies a real LEGO-outing photo.
  // A planned physical handoff — the app does not verify this.
  drawer: "Ab screen se ek chhota sa break, Pumba. TV ke neeche drawers mein tere liye kuch meetha chhupa hai. Uske saath meri agli instruction milegi. Dhyaan se padh, baby—sirf chocolate kha ke waapas mat aa jaana. 😂💙",
};

// EDIT ME: secret phrase step (the answer is never shown or narrated).
export const rewardFlow = {
  memoryTitle: "Our little memory 💙",
  rewardMessage: "🗺️ Map ka pehla piece mil gaya!",
  nextFromMemory: "Chal, tera surprise dhoondhein 💙",
  drawerConfirmed: "Chocolate aur chit mil gayi 💙",
};

export const phrase = {
  heading: "Aa gaya, Bubu? 💙",
  prompt: "Chocolate bhi mil gayi aur doosre drawer wali chit bhi? Ab uss chit ka secret phrase enter kijiye, Pumba ji. Sirf chocolate khaane se mission complete nahi hota. 😂",
  label: "Secret phrase from the chit",
  button: "Check karo, Goomba 💙",
  answer: "GOOMBA IS THE CAPTAIN",
  wrong: "Pumba ji… note padhna tha, chocolate ka wrapper nahi. 😭😂 Ek baar phir dekhiye.",
  right: "Haanji. Ab officially maan liya ki captain kaun hai. 😌💙",
};
export const normalisePhrase = (s: string) => s.trim().replace(/\s+/g, " ").toUpperCase();
export const phraseMatches = (s: string) => normalisePhrase(s) === normalisePhrase(phrase.answer);

export const tease = {
  question: "Achha, iss birthday mission ka credit kisko milna chahiye? 😏",
  // IDs preserve the numeric option values stored by earlier versions. Do not renumber.
  options: [
    { id: 0, label: "Goomba ko. Meri creative genius. 👑", response: "Bas, yahi sunna tha. Chocolate rakh lijiye. 😌" },
    { id: 1, label: "Goomba ko… par mehnat toh maine ki hai. 😤", response: "Complaint sun li gayi hai aur pyaar se ignore bhi kar di gayi hai. 💙" },
    { id: 2, label: "Pehle mujhe mera lawyer chahiye. ⚖️", response: "Lawyer bhi Goomba hai, baby. Case closed. Ab ek kiss dijiye. 😂💋" },
  ],
  continue: "Aage kya chhupaya hai? 💙",
};

export const chapterComplete = {
  heading: "Chapter 1 complete",
  body: "Captain toh aap hain, par voyage Goomba ne plan ki hai. 😌💙 Ab coding desk ki baari.",
  next: "Agli mission ki taiyaari chal rahi hai.",
};

export const chapters = [
  { id: 1, name: "The Missing Treasure", locked: false, lockedMessage: "" },
  { id: 2, name: "Pikachu ki special delivery 💛", locked: true, lockedMessage: "Pehle Chapter 1 complete kar, baby 💙" },
  { id: 3, name: "Goomba ki birthday tune 🎵", locked: true, lockedMessage: "Pehle Chapter 2 complete kar, baby 💙" },
  { id: 4, name: "Messages for Pumba 💌", locked: true, lockedMessage: "Pehle Chapter 3 complete kar, baby 💙" },
];

// The playful aside Nancy slipped into her delivery letter. Kept as one
// source so `success` below always carries her exact wording.
const deliveryAside = "baby, meri taraf bhi dekh lijiye. 😂";

export const chapterTwo = {
  title: "Pikachu ki special delivery 💛",
  dedication: "Mere Pumba ke liye, ek chhoti si delivery 💛",
  aside: deliveryAside,
  signature: "Teri Goomba 💙",
  enter: "Agla adventure, Baby? 💙",
  resume: "Desk pe wapas 💙",
  finishButton: "Chapter complete karein 💙",
  mapButton: "Apna map dekhein 💙",
  image: codingCorner,
  opening: "Plan both journeys before you run: deliver Goomba’s sealed chit to Pumba, then bring Pumba’s reply back to Goomba.",
  start: "Chal, route bana ab tu 💛",
  puzzleTitle: "Pikachu ki special delivery 💛 — Chit ka jawaab",
  run: "Chalo, Pikachu! ⚡",
  mission: "Plan both journeys before you run: deliver Goomba’s sealed chit to Pumba, then bring Pumba’s reply back to Goomba.",
  steps: ["Rotate or swap the numbered tiles to connect both routes.", "Deliver Goomba’s chit to Pumba, then Pumba’s reply to Goomba."],
  reassurance: "The same tiles stay locked for both journeys. Stop and editing are free.",
  handoff: "Pumba ji, meri chit toh padh li… ab reply bhi bhejenge ya bas smile karke rakh denge? 😏💌",
  replyButton: "Send reply to Goomba 💙",
  exhausted: "Dono chances khatam, Pumba. 💛",
  retry: "Phir khelein? ⚡",
  firstFailure: "Pikachu got stuck here.",
  rules: [
    "Each numbered tile has linked 💌 Delivery and 💙 Return paths. Rotate or swap a tile to change BOTH paths; fixed roads stay put.",
    "Preview both paths before Run. Deliver the chit to Pumba, then bring the reply home using the SAME locked arrangement. Roads must connect at their edges.",
    "You have two chances. You use one if Pikachu gets stuck on either trip.",
  ],
  courier: { image: pikachuCourier, alt: "Pikachu, Goomba’s birthday courier" },
  failures: {
    connection: "The path does not connect here. Check this tile’s entry and exit.",
    blocked: "The path ends at a wall or the board edge. Your arrangement is unchanged; edit it and retry.",
    gate: "Baby, gate abhi locked hai. Switch tak pahunche bina shortcut nahi chalega. 😏💛",
    loop: "The route returns to the same place. Check the path towards the inbox.",
    missing: "The inbox was reached, but the delivery is incomplete. Check the envelope and switch.",
  },
  clues: [
    { id: "keyboard", label: "Keyboard note", text: "Each path tile has two openings. Neighbouring edges must connect. Only numbered tiles can rotate or swap; all other paths stay fixed.", pos: [22, 48, 26, 11] },
    { id: "duck", label: "Rubber duck", text: "The first delivery is only half the mission. Trace the reply back to Goomba without changing any tiles.", pos: [13, 49, 6, 10] },
    { id: "note", label: "Nancy’s sticky note", text: "Each numbered tile has linked 💌 Delivery and 💙 Return paths. Rotating or swapping changes both. Plan both routes before running.", pos: [59, 46, 7, 7] },
  ],
  monitor: { label: "Left monitor: route puzzle", pos: [10, 12, 29, 29] },
  hints: [
    "The first delivery is only half the mission. Trace the return route too.",
    "Check both fork arrows: a different letter takes a different direction.",
    "Trace the return route backwards from Goomba. Reserve its pieces, then plan the first delivery with the remaining pieces.",
  ],
  successHeading: "Pumba, tera reply mil gaya 💌",
  delivered: "Pumba ka reply Goomba tak aa gaya… ab Goomba ki baat sun. 💙",
  success: `Mujhe teri yeh baat bohot pyaari lagti hai—koi problem aaye toh tu usse samajhne mein lag jaata hai. Aur kabhi-kabhi apne ideas mein itna kho jaata hai ki Goomba ko bolna padta hai: ${deliveryAside}\nWaise Pumba ji, Pikachu ko toh aapne reply de diya… meri kiss abhi bhi pending hai 😘`,
  reward: "Map fragment II",
  complete: "Chapter 2 complete 💙",
  next: "Agla surprise abhi taiyaar ho raha hai 💙",
};

// ============================================================
// OPTIONAL PERSONAL RECORDINGS (EDIT ME): no browser text-to-speech.
// To use your own recorded voice later, put an mp3 in src/assets,
// import it at the top, and set e.g. audio: myRecording on an entry.
// Controls appear only for configured recordings; nothing plays automatically.
// All story text remains readable on screen.
// ============================================================
export type Narration = { text: string; audio?: string };
export const narration: { intro: Narration; nancy: Narration; solved: Narration; phraseAccepted: Narration; complete: Narration } = {
  intro: { text: `${intro.heading} ${intro.body} ${intro.dedication}` },
  nancy: { text: hotspots.nancy.dialogue.join(" ") },
  solved: { text: `${success.heading} ${success.body} ${success.drawer} ${phrase.heading} ${phrase.prompt}` },
  phraseAccepted: { text: `${phrase.right} ${tease.question}` },
  complete: { text: `${chapterComplete.body} ${chapterComplete.next}` },
};

// Sources and CC0 license details are recorded in AUDIO_SOURCES.md.
// The battle track is reserved locally for a later challenge, never Chapter 1.
// Empty src disables music without making requests.
export const backgroundMusic = { src: `${import.meta.env.BASE_URL}audio/emotional_piano.ogg` };

// FUTURE ONLY — do not render, preload or unlock this memory in Chapter 1.
// Reuse the readable screenshot viewer and scrapbook styling when Chapter 4 exists.
export const futureMemories: {
  yourCare: { status: "planned"; chapter: 4; placement: string; title: string; date: string; message: string; image?: string };
} = {
  yourCare: {
    status: "planned",
    chapter: 4,
    placement: "After Chapter 4’s puzzle reward and before the friends-and-family video finale.",
    title: "Tera pyaar, tere words mein 💙",
    date: "25 May 2026",
    message: "Baby, tune kaha tha ki mujhe happy rakhna chahta hai, grow karte dekhna chahta hai, safe feel karwana chahta hai. Yeh messages padh ke mujhe phir yaad aaya ki tu mere liye kitna sochta hai. Aaj meri baari hai tujhe thoda extra loved feel karwane ki. 💙",
    image: `${import.meta.env.BASE_URL}images/your-care.jpeg`,
  },
};

// EDIT ME: add video URLs (mp4 or YouTube embed) when ready.
export const crewMessages: { from: string; videoUrl?: string }[] = [
  { from: "Mum & Dad" },
  { from: "The friends crew" },
  { from: "A surprise guest" },
];

export const chapterThree = {
 title: 'Goomba ki birthday tune 🎵',
 opening: 'Pumba ji, aapka boss-battle music toh maine bohot suna hai. Aaj meri birthday tune solve karke dikhaiye. 😉💙',
 doorHeading: 'Door khul gaya! 💙',
 invitation: 'Mera haath pakad, baby. Andar tere liye kuch hai. 💙',
 enter: 'Andar chalein? 💙',
 cluesHeading: 'Goomba ke birthday clues 💌',
 run: 'Dhun bajao 🎵',
 wrong: 'The door is still closed. Check the clues together and try again.',
 lampTitle: '6 diyas, 4 moves 🪔',
 successHeading: 'Saare diyas on ho gaye! 💙',
 lampOpening: 'Pumba ji, 6 diyas aur sirf 4 moves! Dekhte hain aap kitne smart ho. 😉💙',
 rule: 'When you tap a diya, it and the diyas directly beside it switch on or off.',
 hint: 'Pehle left wala diya dekh, bubu. Kaunse taps se woh on hoga?',
 preview: 'Preview on: tap a diya to see what changes. No moves used.',
 exhausted: 'Four moves used. Undo your last move or restart the diyas. 💛',
 success: 'Arreee Pumba! Phir se solve kar diya?! 😘\n\nTu itna smart kaise hai, baby? Teri smartness pe toh main jaan hi de du! 🥹💙',
 rewardMessage: '🗺️ Map ka teesra piece mil gaya! 💙',
 reward: 'Map fragment III',
 finish: 'Chapter complete karein 💙',
 map: 'Apna map dekhein 💙',
 // Short cue from the supplied CC0 piano, using the existing music player.
 victorySeconds: 5,
 backToDoor: '← Back to door',
 restartDiyas: 'Restart diyas',
 replayDiyas: '↻ Replay diyas',
 backToMelody: '← Back to melody',
 returnToDoor: 'Return to door',
 restartMelody: 'Restart melody',
};

// Add only genuine supplied recordings here. Empty sources render placeholders
// without requesting media; optional captions are local WebVTT files.
export type BirthdayMessage = {
  id: 'parents' | 'family' | 'friends'; title: string; icon: string;
  src?: string; poster?: string; captions?: string;
};
export const chapterFour = {
  title: 'Messages for Pumba 💌',
  heading: 'Pumbaaa, tere liye ek aur surprise hai... 💌',
  opening: [
    'Main toh tujhe roz batati hoon na ki main tujhse kitna pyaar karti hoon. ❤️',
    'Iss baar maine socha, kyun na tere birthday surprise mein un sabko bhi shaamil karun jo tujhse bahut pyaar karte hain.',
    'Sabne tere liye kuch special messages bheje hain. Chal Gappa, dekhte hain! 💕',
  ],
  sections: [
    { id: 'parents', title: 'Aai & Baba ❤️', icon: '♡' },
    { id: 'family', title: 'Family Ka Pyaar 💝', icon: '❀' },
    { id: 'friends', title: 'Dost Log Ki Bakbak 😄', icon: '✧' },
  ] as BirthdayMessage[],
  placeholder: 'Yahan tere liye ek pyaara sa message aayega. 💌',
  unavailable: 'Message abhi play nahi ho paaya. Dobara try kar sakta hai, baby. 💙',
  finalHeading: 'Pumbaaaa! ❤️',
  finalParagraphs: [
    'Dekha, kitne saare log tujhse pyaar karte hain?',
    'Aur un sab mein ek Goomba bhi hai, jo tujhse bahuuuut zyada pyaar karti hai. Hehehe! 🥹💙',
  ],
  continue: 'Aur haan Gappa, tujhse ek chhoti si baat kehni hai... 🤭❤️? 🎁❤️',
  gift: {
    heading: 'Gappaaaa, ab aankhein band kar! 🙈❤️',
    message: 'Aur jab tak Goomba na bole, tab tak bilkul mat kholna!',
    closing: 'Cheating nahi chalegi, Pumba! Hehehe 🤭💕',
  },
};
