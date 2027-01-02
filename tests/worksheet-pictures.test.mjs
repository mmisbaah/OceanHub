import test from 'node:test';
import assert from 'node:assert/strict';
import { onlineWorksheets } from '../src/data/onlineWorksheets.js';
import { funFor } from '../src/utils/worksheetFun.js';
import { pictureFor, choicePictures, PICTURE_TABLES } from '../src/utils/worksheetPictures.js';

const words = t => (t || '').toLowerCase().replace(/[“”"’']/g, ' ').match(/[a-z]+(?:-[a-z]+)?/g) || [];
const TASK_ICONS = new Set(['🔢', '✏️', '👆', '🔗', '🧩']);
const QUESTION_ICONS = new Set(['🔢', '⏳', '🔁', '🕒', '📍', '🧑', '💭']);

test('every picture comes from a word the question itself uses', () => {
  for (const sheet of onlineWorksheets) sheet.questions.forEach((q, i) => {
    const { picture, story } = funFor(sheet, q, i);
    assert.ok(picture?.emoji, `${q.id} has a picture`);
    const src = picture.source;
    if (src === 'task') return assert.ok(TASK_ICONS.has(picture.emoji), q.id);
    if (src === 'question-word') return assert.ok(QUESTION_ICONS.has(picture.emoji), q.id);
    if (src === 'letter-task') return assert.ok(/(first|missing) letter/i.test(q.prompt) && picture.emoji === '🔤', q.id);
    if (story) return assert.ok(story.toLowerCase().includes(src), `${q.id}: "${src}" not in story "${story}"`);
    const text = q.type === 'order' ? q.answer.join(' ') : q.prompt;
    assert.ok(words(text).includes(src), `${q.id}: picture word "${src}" not in "${text}"`);
    const { THINGS, TOPICS, DESCRIBING } = PICTURE_TABLES;
    assert.equal(picture.emoji, THINGS[src] || TOPICS[src] || DESCRIBING[src], `${q.id} ${src}`);
  });
});

test('the picture never shows the answer or one of the choices', () => {
  for (const sheet of onlineWorksheets) for (const q of sheet.questions) {
    if (q.type === 'order') continue;
    const { emoji } = pictureFor(q);
    const answers = [...(q.options || []), ...(Array.isArray(q.answer) ? q.answer : [q.answer])].map(a => String(a).toLowerCase().trim());
    const pics = choicePictures({ type: 'choice', options: answers }) || [];
    for (const a of answers) {
      for (const w of words(a)) {
        const exact = PICTURE_TABLES.THINGS[w] || PICTURE_TABLES.TOPICS[w];
        if (exact && exact === emoji) assert.ok(!words(q.prompt).includes(w), `${q.id}: picture ${emoji} is the choice "${a}"`);
      }
    }
    assert.ok(!pics.includes(emoji), `${q.id}: picture ${emoji} matches a choice's picture`);
  }
});

test('the reported science questions now get matching pictures', () => {
  const find = prompt => onlineWorksheets.flatMap(s => s.questions).find(q => q.prompt === prompt && q.type === 'choice');
  assert.equal(pictureFor(find('Which body part helps us smell?')).emoji, '🌸');
  assert.equal(pictureFor(find('Which body part helps us taste?')).emoji, '🍭');
  assert.equal(pictureFor(find('What do we call liquid falling from clouds?')).emoji, '☁️');
  assert.deepEqual(choicePictures(find('Which body part helps us smell?')), ['👃', '👂', '🦵']);
});

test('choice pictures appear only when every choice has its own', () => {
  let shown = 0;
  for (const sheet of onlineWorksheets) for (const q of sheet.questions) {
    const pics = choicePictures(q);
    if (!pics) continue;
    shown++;
    assert.equal(pics.length, q.options.length);
    assert.equal(new Set(pics).size, pics.length, q.id);
  }
  assert.ok(shown > 30, `expected many choice sets with pictures, got ${shown}`);
});
