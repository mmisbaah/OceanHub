// Kid-friendly presentation for worksheet questions.
// Nothing here changes a question's prompt, answer or id, so saved progress and
// marking stay exactly as they were: it only adds a short cue, a picture that
// comes from the question's own words (see worksheetPictures.js), a story for
// bare sums told by a guide character, and countable pictures for small numbers.

import { pictureFor, choicePictures } from './worksheetPictures.js';

const GUIDES = {
  Mathematics: [
    { emoji: '🐬', name: 'Dilu the Dolphin' },
    { emoji: '🐢', name: 'Tara the Turtle' },
    { emoji: '🦀', name: 'Kaku the Crab' },
  ],
  English: [
    { emoji: '🦜', name: 'Polly the Parrot' },
    { emoji: '🐙', name: 'Ollie the Octopus' },
    { emoji: '🐳', name: 'Bubbles the Whale' },
  ],
  Science: [
    { emoji: '🐠', name: 'Finn the Fish' },
    { emoji: '🦈', name: 'Sami the Shark' },
    { emoji: '🪸', name: 'Rina the Reef' },
  ],
};

const CUES = {
  number: ['Can you work it out?', 'Number time!', 'You can do this one!', 'Think it through, then type your answer.'],
  text: ['Type the missing word.', 'Which word fits?', 'Have a think, then type it in.'],
  choice: ['Tap the right answer.', 'Pick one!', 'Which one is it?'],
  match: ['Find the matching word.', 'Pick the partner word!'],
  order: ['Put the words in the right order.', 'Build the sentence!'],
};

const THINGS = [
  { one: 'shell', many: 'shells', emoji: '🐚' },
  { one: 'fish', many: 'fish', emoji: '🐟' },
  { one: 'starfish', many: 'starfish', emoji: '⭐' },
  { one: 'coconut', many: 'coconuts', emoji: '🥥' },
  { one: 'mango', many: 'mangoes', emoji: '🥭' },
];

export const CORRECT_CHEERS = ['🎉 Brilliant!', '🌟 Super!', '✅ Spot on!', '🐬 Fin-tastic!', '💯 Nailed it!'];
export const RETRY_CHEERS = ['💡 Nearly!', '🔍 Let’s look again.', '🧭 Good try!'];

const pick = (list, i) => list[((i % list.length) + list.length) % list.length];
const plural = (n, thing) => `${n} ${n === 1 ? thing.one : thing.many}`;

// Matches bare sums such as "7 + 5", "1 + 2 = ?" or "12 − 4 = ?".
const BARE_SUM = /^\s*(\d+)\s*([+−\-×x÷])\s*(\d+)\s*(?:=\s*\?)?\s*$/;

export function parseBareSum(prompt) {
  const m = BARE_SUM.exec(prompt || '');
  if (!m) return null;
  const op = { '-': '−', x: '×' }[m[2]] || m[2];
  return { a: Number(m[1]), op, b: Number(m[3]) };
}

function story(sum, guide, thing) {
  const { a, op, b } = sum;
  const name = guide.name.split(' ')[0];
  if (op === '+') return `${name} found ${plural(a, thing)}, then ${b} more. How many ${thing.many} altogether?`;
  if (op === '−') return `${name} had ${plural(a, thing)} and gave ${b} away. How many are left?`;
  if (op === '×') return `${name} makes ${a} ${a === 1 ? 'group' : 'groups'} with ${plural(b, thing)} in each. How many ${thing.many} in total?`;
  if (op === '÷') return `${name} shares ${plural(a, thing)} equally between ${b} friends. How many does each friend get?`;
  return null;
}

// Countable pictures only where counting genuinely helps.
function visual(sum, thing) {
  const { a, op, b } = sum;
  if (op === '+' && a + b <= 20) return { kind: 'add', groups: [a, b], emoji: thing.emoji, label: `${plural(a, thing)} and ${plural(b, thing)}` };
  if (op === '−' && a <= 20 && b <= a) return { kind: 'take', total: a, away: b, emoji: thing.emoji, label: `${plural(a, thing)}, ${b} crossed out` };
  if (op === '×' && a * b <= 30 && a <= 6) return { kind: 'groups', groups: Array(a).fill(b), emoji: thing.emoji, label: `${a} groups of ${plural(b, thing)}` };
  return null;
}

export function funFor(sheet, question, index) {
  const guides = GUIDES[sheet.subject] || GUIDES.Mathematics;
  const guide = pick(guides, index);
  const cue = pick(CUES[question.type] || CUES.text, index);
  const sum = question.type === 'number' ? parseBareSum(question.prompt) : null;
  const thing = pick(THINGS, index + (sheet.gradeLevel || 0));
  return {
    guide,
    cue,
    // A bare sum's picture is the thing its story counts.
    picture: pictureFor(question, sum ? thing : null),
    choicePictures: choicePictures(question),
    story: sum ? story(sum, guide, thing) : null,
    equation: sum ? `${sum.a} ${sum.op} ${sum.b} = ?` : null,
    visual: sum ? visual(sum, thing) : null,
  };
}

export function scoreMessage(correct, total) {
  if (total && correct === total) return { emoji: '🏆', text: 'Perfect score! You’re a superstar!' };
  if (correct / total >= 0.7) return { emoji: '🌟', text: 'Great work! Just a few to fix.' };
  if (correct / total >= 0.4) return { emoji: '💪', text: 'Good try! Let’s fix the tricky ones together.' };
  return { emoji: '🌱', text: 'Every try helps you grow. Read the tips, then have another go!' };
}

export const SUBJECT_EMOJI = { Mathematics: '🔢', English: '📖', Science: '🔬' };
