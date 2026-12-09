export const HUNT_SECONDS = 30;
export const WIN_REP = 25;
export const FORFEIT_REP = 10;

export const player = { name: "MOCHI_88" };

export const opponents = [
  { name: "TOASTER_KING", rep: 1185 },
  { name: "NOODLE_GOBLIN", rep: 1310 },
  { name: "CAPTAIN_SPOON", rep: 1090 },
  { name: "BIG_DAVE_42", rep: 1420 },
];

export const criteria = [
  { label: "Relevance", hint: "Fits the challenge" },
  { label: "Creativity", hint: "Interesting take" },
  { label: "Originality", hint: "Unexpected" },
];

// scores are [relevance, creativity, originality], each out of 10.
// Totals are unique inside a challenge so the mock judge never has to call a draw.
export const challenges = [
  {
    id: "chicken",
    setup: "Your chicken has a job interview.",
    task: "Find it a hat.",
    sub: "THE INTERVIEWER IS ALREADY WAITING",
    objects: [
      { name: "Mixing bowl", emoji: "🥣", scores: [7, 5, 5], line: "Bowl hat. Chicken looks like a tiny astronaut. Passable." },
      { name: "Baseball cap", emoji: "🧢", scores: [9, 4, 3], line: "A cap. Correct, boring, forgotten before the handshake." },
      { name: "Oven mitt", emoji: "🧤", scores: [4, 7, 8], line: "Oven mitt hat. Chicken now looks wounded. Bold, wrong." },
      { name: "Sock", emoji: "🧦", scores: [3, 6, 6], line: "A sock. The chicken will be hired as a puppet." },
      { name: "Shopping bag", emoji: "🛍️", scores: [5, 5, 8], line: "Bag over the head. Chicken is either famous or hiding." },
    ],
  },
  {
    id: "suspicious",
    setup: "Something in this room knows too much.",
    task: "Find the most suspicious object.",
    sub: "ONE LOOK AND IT SHOULD CONFESS",
    objects: [
      { name: "Sunglasses", emoji: "🕶️", scores: [8, 5, 4], line: "Indoor sunglasses. Textbook suspect. Zero imagination, full guilt." },
      { name: "Banana", emoji: "🍌", scores: [5, 7, 7], line: "A banana just sitting there. Weirdly, you believe it did something." },
      { name: "Lone key", emoji: "🔑", scores: [6, 5, 5], line: "One key, no door. Classic unsolved-case energy." },
      { name: "Closed laptop", emoji: "💻", scores: [7, 4, 3], line: "Closed laptop. Everyone's hiding something, but this is basic." },
      { name: "Single sock", emoji: "🧦", scores: [4, 6, 8], line: "A lone sock. Whatever happened to the other one is bad." },
    ],
  },
  {
    id: "divorce",
    setup: "Your household objects are getting divorced.",
    task: "Find the object most likely to steal everything in the settlement.",
    sub: "THE LAWYERS ARE WATCHING",
    objects: [
      { name: "Suitcase", emoji: "🧳", scores: [9, 6, 8], line: "Suitcase takes everything and leaves. Even took the judge's chair." },
      { name: "Calculator", emoji: "🧮", scores: [7, 5, 9], line: "Calculator has already divided the assets. Somehow owes everyone money." },
      { name: "Pillow", emoji: "🛏️", scores: [5, 7, 4], line: "Pillow claims emotional damages. Has contributed absolutely nothing." },
      { name: "TV remote", emoji: "📺", scores: [6, 8, 5], line: "TV remote stole custody of the television. A calculated move." },
      { name: "Briefcase", emoji: "💼", scores: [8, 6, 6], line: "Briefcase arrived with forged documents and left with the house." },
    ],
  },
  {
    id: "knight",
    setup: "A dragon is terrorizing the village.",
    task: "Find the worst weapon for a knight.",
    sub: "THE DRAGON IS ALREADY LAUGHING",
    objects: [
      { name: "Pillow", emoji: "🛏️", scores: [8, 6, 5], line: "Pillow. The dragon is now well-rested and unbothered." },
      { name: "Banana", emoji: "🍌", scores: [6, 6, 6], line: "Banana. Slips, peels, terrifies nobody. Respectable failure." },
      { name: "Umbrella", emoji: "☂️", scores: [5, 5, 4], line: "Umbrella. At least you stay dry when the dragon wins." },
      { name: "Spoon", emoji: "🥄", scores: [7, 4, 4], line: "A spoon. Knight arrives to eat the dragon, apparently." },
      { name: "Sock ball", emoji: "🧦", scores: [6, 7, 8], line: "Sock ball. Soft, absurd, and somehow still a threat." },
    ],
  },
  {
    id: "monday",
    setup: "It's 7 a.m. and nothing is okay.",
    task: "Find something that screams Monday.",
    sub: "NO COFFEE UNTIL YOU SUBMIT",
    objects: [
      { name: "Alarm clock", emoji: "⏰", scores: [9, 3, 2], line: "Alarm clock. Obvious, loud, correct. Zero originality." },
      { name: "Coffee mug", emoji: "☕", scores: [7, 4, 4], line: "Empty coffee mug. Relatable, predictable, slightly depressing." },
      { name: "Tangled cable", emoji: "🔌", scores: [6, 6, 8], line: "Tangled charger. Monday in cable form. Genuinely unsettling." },
      { name: "Necktie", emoji: "👔", scores: [6, 5, 5], line: "A tie. Monday, but make it corporate. Mildly offensive." },
      { name: "Pillow", emoji: "🛏️", scores: [5, 5, 3], line: "Pillow. That's Sunday night's problem, not Monday morning's." },
    ],
  },
  {
    id: "cat",
    setup: "A very important cat needs a seat.",
    task: "Find a tiny throne for him.",
    sub: "HE IS WATCHING. DO NOT MISS",
    objects: [
      { name: "Shoebox", emoji: "📦", scores: [8, 6, 6], line: "Shoebox. Cardboard royalty. The cat approves of this." },
      { name: "Cushion", emoji: "🛋️", scores: [7, 5, 3], line: "A cushion. Safe, soft, and the cat expected more." },
      { name: "Open laptop", emoji: "💻", scores: [5, 6, 7], line: "Open laptop. Warm, flat, and exactly where he sits anyway." },
      { name: "Mixing bowl", emoji: "🥣", scores: [6, 6, 5], line: "Mixing bowl. A throne for a loaf-shaped king." },
      { name: "Mug", emoji: "☕", scores: [3, 5, 6], line: "A mug. Cat fits. Dignity does not." },
    ],
  },
];

const opponentCases = ["Trust me on this one.", "Look closer, judge.", "No notes.", "", "It fits. Barely."];

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

export function pickChallenge(used) {
  const unused = challenges.filter((c) => !used.includes(c.id));
  const pool = unused.length ? unused : challenges.filter((c) => c.id !== used[used.length - 1]);
  const challenge = pool[Math.floor(Math.random() * pool.length)];
  return { challenge, used: unused.length ? [...used, challenge.id] : [challenge.id] };
}

export function pickOpponent(current) {
  const others = opponents.filter((o) => o.name !== current.name);
  return others[Math.floor(Math.random() * others.length)];
}

// The opponent takes one object, the player is offered the other four.
export function makeRound(challenge) {
  const [theirs, ...options] = shuffle(challenge.objects);
  const misses = Math.random() < 0.1;
  return {
    options,
    plan: {
      at: misses ? null : 8 + Math.floor(Math.random() * 17),
      object: theirs,
      text: opponentCases[Math.floor(Math.random() * opponentCases.length)],
    },
  };
}

const total = (scores) => scores.reduce((sum, s) => sum + s, 0);

export function judge(mine, theirs) {
  if (!mine && !theirs) return { kind: "none", winner: null, rep: 0 };
  if (!theirs) return { kind: "forfeit", winner: "you", rep: FORFEIT_REP };
  if (!mine) return { kind: "forfeit", winner: "rival", rep: 0 };
  const you = total(mine.object.scores);
  const rival = total(theirs.object.scores);
  return { kind: "judged", winner: you > rival ? "you" : "rival", you, rival, rep: you > rival ? WIN_REP : 0 };
}

// Fallback lines and scores, used only until the real judge answers
// (or if the player picks "Use mock score" after an error).
const photoLines = [
  "Real photo, real effort. The judge is cautiously impressed.",
  "Questionable lighting, confident framing. Respect.",
  "Held up with zero shame. That counts for something.",
  "Blurry but committed. Commitment is a score.",
];

export function photoEntry(photo) {
  return {
    name: "Your photo",
    photo,
    scores: [0, 0, 0].map(() => 3 + Math.floor(Math.random() * 7)),
    line: photoLines[Math.floor(Math.random() * photoLines.length)],
  };
}