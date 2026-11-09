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
  back: "← Peeche chalein",
  room: "← Room mein wapas",
  continue: "Continue",
};
export const restartActions = {
  chapterOne: "Restart Chapter 1",
  chapterTwo: "Restart Chapter 2",
  entire: "Restart entire adventure",
  confirmOne: "Restart Chapter 1? Its progress will reset and you will return to the prologue. Chapter 2 progress is kept, but locked until you complete Chapter 1’s full ending again. Audio preferences are kept.",
  confirmTwo: "Restart Chapter 2? Only Chapter 2 progress will reset, returning to its opening note. Chapter 1 and audio preferences are kept.",
  confirmEntire: "Restart the entire adventure? Both chapters will reset and you will return to the prologue. Audio preferences are kept.",
};
export const lockedFinale = "Ek surprise abhi baaki hai… 🔒💙";

export const prologue = {
  caption: "27 August 2025 — humara pehla hello",
  heading: "Ek ‘hello’ se… hum tak. 💙",
  openingLine: "Hello Archit, Nancy this side.",
  paragraphs: [
    "Bubu, kitni formal thi na main? 😂 Tab tum Archit the aur main Nancy. Bas do log, jo ek doosre ko jaan bhi nahi paaye the abhi.",
    "Kya pata tha ki ek din main tumhe baby, Gappa, Badudaa aur Pumba bulaungi… aur tum mere husband ban jaoge.",
    "Aaj tumhare birthday pe, aage badhne se pehle thoda peeche chalein? Wahan, jahan humari pehli baat hui thi.",
  ],
  continue: "Chalo baby, wahin se shuru karein 💙",
  image: "/images/first-chat.jpeg",
  imageAlt: "Nancy and Archit’s first chat on 27 August 2025: Nancy introduces herself and says Anshika shared his number; they begin chatting as friends.",
  readChat: "Humari pehli chat padhein 💌",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fitImage: "Fit image",
  openOriginal: "Open original image",
  imageRegion: "First chat screenshot. Scroll to read all messages; use zoom controls or pinch to enlarge.",
};
export const intro = {
  heading: "Happy birthday, mere Pumba! 💙",
  body: "Last year website banayi thi… iss baar socha mere clever baby se thodi mehnat karwaun. Tumhara surprise maine chhupa diya hai. Clues follow karo—tumhari Goomba ne tumhare liye kuch pyaara sa plan kiya hai.",
  dedication: "For my Pumba, from your Goomba 💙",
  cta: "Chalo, Goomba ki shaitaani dekhte hain 💙",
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
      "Badudaa, tumhare mini version ke paas bhi laptop hai! Birthday pe toh meri taraf dekh lo. 😂",
      "Achha, ek clue suno: duck aur cat bilkul side-by-side nahi baithenge—na left mein, na right mein.",
    ],
    clue: { id: "c-archit", source: "Archit figure", text: "The duck is NOT directly next to the cat." },
  },
  nancy: {
    label: "Nancy figure",
    pos: [8, 54, 13, 40],
    title: "First Mate Nancy (figure)",
    dialogue: [
      "Hiii Bubu! Tiny Goomba yahan hai, aur real wali tumhare paas baith ke apni hasi control kar rahi hogi. 😏",
      "Lock mein chaar jagah hain, left se right, numbered 1 se 4. Duck, cat, mug aur flower—har ek ko exactly ek jagah deni hai. Baaki clues Captain’s Log mein hain.",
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
  incomplete: "Baby, pehle chaaron slots bhar do. 💙",
  incorrect: "Arey Gappa, abhi nahi khula. Ek baar clues phir se dekho… main yahin hoon. 💙",
  positioned: "{correct} of 4 keepsakes are in the right slot. Check your notebook.",
};

export const success: { heading: string; body: string; drawer: string; memoryPhoto?: string } = {
  heading: "Mere clever baby ne kar liya! 💙",
  body: "Halloween pe nikle the, LEGO store dikha aur hum andar chale gaye… phir apne chhote-chhote versions bana ke ghar le aaye. Baby, mujhe tumhare saath aise chhote moments bohot pyaare lagte hain. Iss baar socha, tiny hum bhi tumhare birthday surprise mein meri help karein. 💙",
  // Add memoryPhoto only after Nancy supplies a real LEGO-outing photo.
  // A planned physical handoff — the app does not verify this.
  drawer: "Ab screen se ek chhota sa break, Pumba. TV ke neeche drawers mein tumhare liye kuch meetha chhupa hai. Uske saath meri agli instruction milegi. Dhyaan se padhna, baby—sirf chocolate kha ke waapas mat aa jaana. 😂💙",
};

// EDIT ME: secret phrase step (the answer is never shown or narrated).
export const rewardFlow = {
  memoryTitle: "Our little memory 💙",
  nextFromMemory: "Mera surprise kahan hai? 💙",
  drawerConfirmed: "Chocolate aur chit mil gayi 💙",
};

export const phrase = {
  heading: "Aa gaye, Bubu? 💙",
  prompt: "Chocolate bhi mil gayi aur doosre drawer wali chit bhi? Ab uss chit par likha secret phrase yahan daalo. Sirf chocolate khaane se mission complete nahi hota, baby. 😂",
  label: "Chit ka secret phrase",
  button: "Check karo, Goomba 💙",
  answer: "GOOMBA IS THE CAPTAIN",
  wrong: "Pumbaaa… note padhna tha, chocolate ka wrapper nahi. 😭😂 Dobara dekho, baby.",
  right: "Haanji. Ab officially maan liya ki captain kaun hai. 😌💙",
};
export const normalisePhrase = (s: string) => s.trim().replace(/\s+/g, " ").toUpperCase();
export const phraseMatches = (s: string) => normalisePhrase(s) === normalisePhrase(phrase.answer);

export const tease = {
  question: "Achha Bubu, itni pyaari birthday mission ka credit kisko milna chahiye?",
  // IDs preserve the numeric option values stored by earlier versions. Do not renumber.
  options: [
    { id: 0, label: "Goomba ko. Meri creative genius. 👑", response: "Bas, yahi sunna tha. Chocolate rakh sakte ho. 😌" },
    { id: 1, label: "Goomba ko… par mehnat toh maine ki hai. 😤", response: "Complaint sun li gayi hai aur pyaar se ignore bhi kar di gayi hai. 💙" },
    { id: 2, label: "Pehle mujhe mera lawyer chahiye. ⚖️", response: "Lawyer bhi Goomba hai, baby. Case closed. Ab ek kiss do. 😂💋" },
  ],
  continue: "Aage kya chhupaya hai? 💙",
};

export const chapterComplete = {
  heading: "Chapter 1 complete",
  body: "Captain tum ho, par voyage Goomba ne plan ki hai. 😌💙 Ab tumhare coding desk ki baari, baby.",
  next: "Agli mission ki taiyaari chal rahi hai.",
};

export const chapters = [
  { id: 1, name: "Chapter 1: The Missing Treasure", locked: false },
  { id: 2, name: "Pikachu ki special delivery 💛", locked: true },
  { id: 3, name: "The next part of your voyage", locked: true },
];

// The playful aside Nancy slipped into her delivery letter. Kept as one
// source so `success` below always carries her exact wording.
const deliveryAside = "baby, meri taraf bhi dekh lo. 😂";

export const chapterTwo = {
  title: "Pikachu ki special delivery 💛",
  dedication: "Mere Pumba ke liye, ek chhoti si delivery 💛",
  aside: deliveryAside,
  signature: "Tumhari Goomba 💙",
  enter: "Agla adventure, Baby? 💙",
  resume: "Desk pe wapas 💙",
  finishButton: "Chapter complete karein 💙",
  mapButton: "Apna map dekhein 💙",
  image: codingCorner,
  opening: "Baby, meri chit tumhare inbox tak pahunchaani hai. 💛 Raasta jodo, chit uthao aur switch se gate kholo. Pikachu ready hai—ab tumhari baari! 😉",
  start: "Raasta banayein, baby? 💛",
  puzzleTitle: "Pikachu ki special delivery 💛",
  run: "Chalo, Pikachu! ⚡",
  mission: "Baby, meri chit tumhare inbox tak pahunchaani hai. 💛 Raasta jodo, chit uthao aur switch se gate kholo. Pikachu ready hai—ab tumhari baari! 😉",
  steps: ["Numbered tiles ko rotate ya swap karke raasta jodo.", "Pehle chit collect karo, phir switch se gate kholo.", "‘Chalo, Pikachu!’ dabao aur delivery dekho. 💛"],
  reassurance: "Sirf numbered tiles badlenge; fixed raaste wahi rahenge. Galat attempt ke baad bhi tumhara arrangement safe hai. 💛",
  rules: [
    "Tap a numbered tile to select it. Rotate 90° or choose Swap, then another tile. Two straights and three corners stay on the board.",
    "Start A1 → east. Follow connected edges; enter one end, leave the other. Fixed paths stay put. No diagonals or steering.",
    "D1 collects the envelope; A3 opens the gate for this run. C4 blocks you until then. Deliver to D4 with the envelope.",
    "Run resets envelope/switch status, not your tiles. Stop or Close keeps your arrangement. No timer or penalties.",
  ],
  courier: { image: pikachuCourier, alt: "Pikachu, Goomba’s birthday courier" },
  failures: {
    connection: "Yahan raasta connect nahi ho raha, Pumba. Is tile ki entry aur exit dekho. 💛",
    blocked: "Idhar raasta khatam, baby—wall ya board ka edge hai. Arrangement wahi hai; aaram se correct karo. 💛",
    gate: "Baby, gate abhi locked hai. Switch tak pahunche bina shortcut nahi chalega. 😏💛",
    loop: "Baby, hum isi jagah phir aa gaye. Route ko inbox ki taraf le chalo. 💛",
    missing: "Inbox mil gaya, par delivery adhoori hai. Envelope aur switch dono check karo, baby. 💛",
  },
  clues: [
    { id: "keyboard", label: "Keyboard note", text: "Har tile ki do openings hain. Dono neighbouring edges connect honi chahiye. Numbered tiles rotate aur swap kar sakte ho; baaki paths fixed hain.", pos: [22, 48, 26, 11] },
    { id: "duck", label: "Rubber duck", text: "Pumba, inbox se peeche ki taraf route trace karke dekho. Gate se pehle switch tak pahunchna zaroori hai. 🦆", pos: [13, 49, 6, 10] },
    { id: "note", label: "Nancy’s sticky note", text: "D1 par meri sealed chit collect hogi. A3 ka switch gate kholta hai; phir C4 se D4 inbox tak delivery karna, baby. 💛", pos: [59, 46, 7, 7] },
  ],
  monitor: { label: "Monitor: route puzzle", pos: [10, 12, 29, 29] },
  hints: [
    "Baby, gate tak pahunchna aur delivery complete karna alag baat hai. Switch tak jaane ka raasta pehle socho. 💛",
    "Envelope ke baad seedha neeche jaoge toh gate jaldi aa jayega. D2 se left mudkar A3 wale switch tak pahunchna hai.",
    "② aur ③ ki pieces swap karo. ① aur ② horizontal rakho; ③ aur ④ north–west corners honge. Ab ⑤ ko inbox se connect karo. 💛",
  ],
  successHeading: "Chit pahunch gayi, mere clever Pumba! 💛",
  delivered: "Pikachu ko raasta mil gaya… ab Goomba ki baat bhi sun lo.",
  success: "Mujhe tumhari yeh baat bohot pyaari lagti hai—koi problem aaye toh tum usse samajhne mein lag jaate ho. Aur kabhi-kabhi apne ideas mein itne kho jaate ho ki Goomba ko bolna padta hai: baby, meri taraf bhi dekh lo. 😂\nAaj ka yeh chhota sa challenge sirf tumhare liye tha.",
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
export const backgroundMusic = { src: "/audio/emotional_piano.ogg" };

// FUTURE ONLY — do not render, preload or unlock this memory in Chapter 1.
// Reuse the readable screenshot viewer and scrapbook styling when Chapter 4 exists.
export const futureMemories: {
  yourCare: { status: "planned"; chapter: 4; placement: string; title: string; date: string; message: string; image?: string };
} = {
  yourCare: {
    status: "planned",
    chapter: 4,
    placement: "After Chapter 4’s puzzle reward and before the friends-and-family video finale.",
    title: "Tumhara pyaar, tumhare words mein 💙",
    date: "25 May 2026",
    message: "Baby, tumne kaha tha ki mujhe happy rakhna chahte ho, grow karte dekhna chahte ho, safe feel karwana chahte ho. Yeh messages padh ke mujhe phir yaad aaya ki tum mere liye kitna sochte ho. Aaj meri baari hai tumhe thoda extra loved feel karwane ki. 💙",
    image: "/images/your-care.jpeg",
  },
};

// EDIT ME: add video URLs (mp4 or YouTube embed) when ready.
export const crewMessages: { from: string; videoUrl?: string }[] = [
  { from: "Mum & Dad" },
  { from: "The friends crew" },
  { from: "A surprise guest" },
];
