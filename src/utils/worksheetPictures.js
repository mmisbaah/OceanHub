// Pictures for worksheet questions, taken from the question's own words.
//
// Rules (checked for every question by tests/worksheet-pictures.test.mjs):
// 1. The picture comes from a word in the prompt (for "Make a sentence"
//    questions, from the sentence's own words): a specific thing first, then a
//    general topic word, then the kind of question ("When…" → a clock).
// 2. It never shows the answer or one of the answer choices, so it can't give
//    the answer away. If the best word would, the next one is tried.
// 3. With no fitting word, the card shows an icon for the task itself
//    (type, pick, match, build) instead of a random animal.
// Emoji are limited to Unicode 13 or older so older tablets draw them.

// Specific things: preferred over topic words wherever they appear.
const THINGS = {
  // senses and the body
  smell: '🌸', taste: '🍭', seeing: '🌈', bell: '🔔', drum: '🥁',
  // sky, weather and water
  cloud: '☁️', clouds: '☁️', rain: '🌧️', rained: '🌧️', rains: '🌧️', rainfall: '🌧️', umbrella: '☂️',
  wind: '💨', windy: '💨', weather: '🌦️', snowstorm: '❄️', snowstorms: '❄️', sunny: '☀️', sunlight: '☀️',
  sunset: '🌅', puddle: '💧', ice: '🧊', freezer: '🧊', frozen: '🧊', freezes: '🧊', steam: '♨️',
  vapour: '♨️', tide: '🌊', tides: '🌊', waves: '🌊', sea: '🌊', lagoon: '🏝️', island: '🏝️',
  beach: '🏖️', beaches: '🏖️', shore: '🏖️', shoreline: '🏖️', sandcastle: '🏰', reef: '🐠', coral: '🐠',
  erosion: '🌊',
  // space
  sun: '☀️', moon: '🌙', earth: '🌍', planet: '🪐', orbit: '🪐', satellite: '🛰️', star: '⭐', stars: '⭐',
  // light, forces and electricity
  mirror: '🪞', torch: '🔦', window: '🪟', windowpane: '🪟', shadow: '👤', magnet: '🧲', nail: '🔩',
  wire: '🔌', circuit: '🔌', electricity: '⚡', electrical: '⚡', current: '⚡', parachute: '🪂',
  bicycle: '🚲', car: '🚗', toy: '🧸', string: '🧵', ball: '⚽', kite: '🪁', block: '🧱', table: '🪑',
  // materials and tools
  rubber: '🎈', glass: '🪟', paper: '📄', fan: '💨', wood: '🪵', stone: '🪨', stones: '🪨', rock: '🪨',
  iron: '🔩', copper: '🔌', plastic: '🥤', cotton: '🧶', wool: '🧶', cloth: '🧣', cloths: '🧣',
  shirt: '👕', container: '🫙', ruler: '📏', thermometer: '🌡️', temperature: '🌡️',
  salt: '🧂', sand: '🏖️', dissolves: '🥄', filter: '🥄', meter: '🔊', noise: '🔊', sound: '🔊',
  // plants
  seed: '🌱', seeds: '🌱', seedling: '🌱', shoot: '🌱', shoots: '🌱', tree: '🌳', trees: '🌳',
  branches: '🌳', leaf: '🍃', leaves: '🍃', flower: '🌸', flowering: '🌸', fruit: '🍎', pot: '🪴',
  pots: '🪴', photosynthesis: '🌿', earthworms: '🪱', humus: '🍂', rice: '🍚', beans: '🌱',
  // animals
  fish: '🐟', bird: '🐦', birds: '🐦', feathers: '🐦', wings: '🐦', insect: '🐞', insects: '🐞',
  butterfly: '🦋', caterpillar: '🐛', frog: '🐸', turtle: '🐢', turtles: '🐢', nesting: '🐢',
  crab: '🦀', dog: '🐕', cat: '🐈', goat: '🐐', ant: '🐜', lizard: '🦎', backbone: '🦴', egg: '🥚',
  // people, places and everyday things
  baby: '👶', child: '🧒', children: '🧒', boys: '👦', girl: '👧', girls: '👧', foot: '🦶', teacher: '🧑‍🏫',
  scientist: '🧑‍🔬', scientists: '🧑‍🔬', captain: '⚓', school: '🏫', library: '📚', park: '🌳',
  harbour: '⚓', jetty: '⚓', road: '🛣️', route: '🗺️', routes: '🗺️', wall: '🧱', gate: '🚪',
  door: '🚪', drain: '🚰', boat: '⛵', boats: '⛵', canoe: '🛶', dhoni: '⛵', bag: '🎒', bags: '🎒',
  box: '📦', boxes: '📦', cup: '🥤', cups: '🥤', hat: '👒', keys: '🔑', book: '📕', books: '📚',
  letter: '✉️', letters: '🔤', sign: '🪧', poster: '🪧', arrow: '➡️', basket: '🧺', baskets: '🧺',
  mango: '🥭', mangoes: '🥭', banana: '🍌', bananas: '🍌', apple: '🍎', pencil: '✏️', pencils: '✏️',
  bead: '📿', beads: '📿', shell: '🐚', shells: '🐚', bottle: '🧴', bottles: '🧴', card: '🃏', cards: '🃏',
  litter: '🗑️', rubbish: '🗑️', bin: '🗑️', waste: '♻️', reuse: '♻️', recycled: '♻️', gloves: '🧤',
  fishing: '🎣', lunch: '🍱', photographs: '📷', race: '🏁', party: '🎉', event: '🎉', uniforms: '👕',
  counters: '🪙', ribbon: '🎀', tank: '🪣', garden: '🌻', pond: '🌻', plot: '🌻', rectangle: '📐',
  rectangular: '📐', rufiyaa: '💵', discount: '🏷️', trays: '🍽️', sing: '🎤', sings: '🎤', singing: '🎤',
  write: '✍️', wrote: '✍️', swim: '🏊', swam: '🏊', clean: '🧹', 'clean-up': '🧹', walk: '🚶', walked: '🚶',
  colour: '🎨', animal: '🐾', journey: '🧳',
};

// Topic words: used only when no specific thing is named.
const TOPICS = {
  plant: '🪴', plants: '🪴', animals: '🐾', habitat: '🏝️', ecosystem: '🏝️', food: '🍽️',
  water: '💧', air: '💨', gas: '💨', oxygen: '💨', light: '💡', energy: '⚡', force: '🏋️', forces: '🏋️',
  material: '🧱', materials: '🧱', body: '🧍', sense: '🖐️', warm: '☀️', cold: '🥶', liquid: '💧',
  investigation: '🔬', investigate: '🔬', test: '🔬', trial: '🔬', experiment: '🔬', variable: '🔬',
  evidence: '🔍', observations: '🔍', explanation: '💭', measurements: '📏', readings: '📊',
  results: '📊', result: '📊', report: '📄', survey: '📋', conclusion: '📊', feel: '💭',
  area: '📐', perimeter: '📐', litres: '🪣', km: '🗺️', kg: '⚖️', increase: '📈', decrease: '📉',
  share: '🤝', shares: '🤝', round: '🎯', quarter: '🍕', quarters: '🍕', path: '🛤️',
};

// Describing words: only when the question names no thing or topic, as in
// "Match “small” to its opposite." ("A small crab…" shows the crab.)
const DESCRIBING = {
  happy: '😊', quick: '🐇', small: '🐜', wet: '💧', empty: '🫙', finish: '🏁', begin: '🚦',
  silent: '🤫', ancient: '🏛️', careful: '⚠️', enormous: '🐘', protect: '🛡️', fragile: '🥚', generous: '🎁',
  inspect: '🔍', hot: '🔥',
};

// When a prompt names nothing to picture, the kind of question can.
const QUESTION_WORDS = [
  [/^how many\b/i, '🔢'], [/^how long\b/i, '⏳'], [/^how often\b/i, '🔁'], [/^when\b/i, '🕒'],
  [/^where\b/i, '📍'], [/^who\b/i, '🧑'], [/^why\b/i, '💭'],
];

// Last resort: an icon for the task, never for the content.
const TASK_ICONS = { number: '🔢', text: '✏️', choice: '👆', match: '🔗', order: '🧩' };

// Pictures for answer choices. Shown only when every choice has one.
const CHOICE_PICTURES = {
  nose: '👃', ears: '👂', eyes: '👀', feet: '🦶', knees: '🦵', elbow: '💪', tongue: '👅', hair: '💇',
  hearing: '👂', touch: '✋', taste: '👅', smell: '👃',
  fish: '🐟', bird: '🐦', cat: '🐈', dog: '🐕', goat: '🐐', ant: '🐜', turtle: '🐢', butterfly: '🦋',
  lizard: '🦎', caterpillar: '🐛', tadpole: '🐸', kitten: '🐈', chick: '🐤', seed: '🌱',
  sun: '☀️', moon: '🌙', earth: '🌍', mars: '🔴', mirror: '🪞',
  rain: '🌧️', sand: '🏖️', smoke: '🌫️', steam: '♨️', ice: '🧊', soil: '🟫', snowy: '❄️', windy: '💨', still: '🍃',
  wet: '💧', dry: '🏜️', solid: '🧊', liquid: '💧',
  roots: '🥕', root: '🥕', flower: '🌸', flowers: '🌸', fruit: '🍎', leaves: '🍃', leaf: '🍃', stem: '🌿',
  petal: '🌸', trunk: '🌳',
  paper: '📄', stone: '🪨', glass: '🪟', wood: '🪵', wool: '🧶', rubber: '🎈', plastic: '🥤', metal: '🔩',
  cotton: '🧶', tissue: '🧻', iron: '🔩', 'clear glass': '🪟', cloth: '🧣',
  ruler: '📏', plate: '🍽️', blanket: '🛏️', magnet: '🧲', thermometer: '🌡️',
  water: '💧', paint: '🎨', salt: '🧂', light: '💡', colour: '🎨',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡',
  happy: '😊', angry: '😠', afraid: '😨',
  ball: '⚽', umbrella: '☂️', kite: '🪁', cup: '🥤', bag: '🎒', hat: '👒', pencil: '✏️',
  stones: '🪨', pencils: '✏️', mangoes: '🥭', bananas: '🍌', shells: '🐚', books: '📚',
  bottles: '🧴', boats: '⛵', gloves: '🧤', trees: '🌳', shoes: '👟',
  'a leaf': '🍃', 'a shell': '🐚', 'a bag': '🎒', 'a boat': '⛵', 'a bus': '🚌', 'a tree': '🌳',
  'a flower': '🌸', 'a green shoot': '🌱', 'a fish': '🐟', 'a cup': '🥤', 'a hat': '👒',
  'a wave': '🌊', 'the wind': '💨', 'a bird': '🐦', 'a cat': '🐈', 'a pencil': '✏️',
  'a stone': '🪨', 'a plant': '🪴', 'a lizard': '🦎', 'a butterfly': '🦋', 'the sun': '☀️',
  'the moon': '🌙', 'a mirror': '🪞', 'a ball': '⚽', 'an umbrella': '☂️', 'a kite': '🪁',
  'burning paper': '🔥', 'cooking an egg': '🍳', 'melting ice': '🧊',
  rice: '🍚', 'mango trees': '🥭',
};

const words = text => (text || '').toLowerCase().replace(/[“”"’']/g, ' ').match(/[a-z]+(?:-[a-z]+)?/g) || [];

function choicePicture(option) {
  const key = String(option).toLowerCase().trim();
  return CHOICE_PICTURES[key] || CHOICE_PICTURES[key.replace(/^(a|an|the)\s+/, '')] || null;
}

// Every picture that would point at an answer or a choice.
function answerWords(question) {
  if (question.type === 'order') return new Set();
  const all = [...(question.options || []), ...(Array.isArray(question.answer) ? question.answer : [question.answer]), ...(question.accepted || [])];
  return new Set(all.flatMap(words));
}

function forbidden(question) {
  const out = new Set();
  const add = text => {
    const p = choicePicture(text);
    if (p) out.add(p);
    for (const w of words(text)) for (const t of [THINGS, TOPICS, DESCRIBING]) if (t[w]) out.add(t[w]);
  };
  if (question.type !== 'order') {
    (question.options || []).forEach(add);
    (Array.isArray(question.answer) ? question.answer : [question.answer]).forEach(add);
    (question.accepted || []).forEach(add);
  }
  return out;
}

// The words a picture may come from. A "Make a sentence" question's sentence
// is already shown in its word bank, so the picture may illustrate it.
function sourceWords(question) {
  if (question.type === 'order') return words((question.answer || []).join(' '));
  // Ignore the quoted "Choose “bark” or “book”" part: those are the choices.
  const prompt = (question.prompt || '').replace(/(Choose|Use)\s+“[^”]*”\s+or\s+“[^”]*”\.?/g, '');
  return words(prompt);
}

// Returns { emoji, source } where source is the word it came from, or the
// rule that chose it ('question-word', 'task').
export function pictureFor(question, fallbackThing = null) {
  const banned = forbidden(question);
  const shared = answerWords(question);
  const list = sourceWords(question);
  // A picture the answer would also get is allowed only when the prompt and
  // the answer share its stem ("One box, two ___" → boxes), never a whole choice.
  const ok = (w, emoji) => !banned.has(emoji)
    || (!shared.has(w) && w.length > 2 && [...shared].some(a => a !== w && a.startsWith(w)));
  if (/\b(first|missing) letter\b/i.test(question.prompt || '')) return { emoji: '🔤', source: 'letter-task' };
  for (const table of [THINGS, TOPICS, DESCRIBING]) {
    for (const w of list) {
      const emoji = table[w];
      if (emoji && ok(w, emoji)) return { emoji, source: w };
    }
  }
  if (fallbackThing && !banned.has(fallbackThing.emoji)) return { emoji: fallbackThing.emoji, source: fallbackThing.many };
  for (const [pattern, emoji] of QUESTION_WORDS) {
    if (pattern.test(question.prompt || '') && !banned.has(emoji)) return { emoji, source: 'question-word' };
  }
  return { emoji: TASK_ICONS[question.type] || '✏️', source: 'task' };
}

// One picture per answer choice, or null unless every choice has its own.
export function choicePictures(question) {
  if (question.type !== 'choice' || !question.options?.length) return null;
  const pics = question.options.map(choicePicture);
  if (pics.some(p => !p) || new Set(pics).size !== pics.length) return null;
  return pics;
}

export const PICTURE_TABLES = { THINGS, TOPICS, DESCRIBING, CHOICE_PICTURES };
