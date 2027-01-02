import test from 'node:test';
import assert from 'node:assert/strict';
import { onlineWorksheets } from '../src/data/onlineWorksheets.js';
import { funFor, parseBareSum, scoreMessage } from '../src/utils/worksheetFun.js';

test('every question in every worksheet gets a guide and a cue', () => {
  assert.ok(onlineWorksheets.length >= 130);
  for (const sheet of onlineWorksheets) sheet.questions.forEach((q, i) => {
    const fun = funFor(sheet, q, i);
    assert.ok(fun.guide.emoji && fun.guide.name, `${sheet.id} ${q.id} guide`);
    assert.ok(fun.cue, `${sheet.id} ${q.id} cue`);
  });
});

test('stories and pictures use exactly the numbers in the sum', () => {
  let stories = 0;
  for (const sheet of onlineWorksheets) sheet.questions.forEach((q, i) => {
    const fun = funFor(sheet, q, i);
    if (!fun.story) return;
    stories++;
    const { a, b, op } = parseBareSum(q.prompt);
    const nums = (fun.story.match(/\d+/g) || []).map(Number);
    assert.deepEqual(nums, [a, b], `${sheet.id} ${q.id}: "${fun.story}" for "${q.prompt}"`);
    assert.equal(fun.equation, `${a} ${op} ${b} = ?`);
    const v = fun.visual;
    if (v?.kind === 'add') assert.deepEqual(v.groups, [a, b]);
    if (v?.kind === 'take') assert.deepEqual([v.total, v.away], [a, b]);
    if (v?.kind === 'groups') assert.equal(v.groups.reduce((s, n) => s + n, 0), a * b);
  });
  assert.ok(stories > 20, `expected many bare sums to get stories, got ${stories}`);
});

test('bare sums are recognised, word problems are left alone', () => {
  assert.deepEqual(parseBareSum('1 + 2 = ?'), { a: 1, op: '+', b: 2 });
  assert.deepEqual(parseBareSum('16 − 9'), { a: 16, op: '−', b: 9 });
  assert.deepEqual(parseBareSum('4 × 6 = ?'), { a: 4, op: '×', b: 6 });
  assert.equal(parseBareSum('Aisha has 3 shells and finds 2 more. How many now?'), null);
  assert.equal(parseBareSum('2.3 + 1.2 = ?'), null);
});

test('the fun layer never changes question data', async () => {
  const before = JSON.stringify(onlineWorksheets);
  for (const sheet of onlineWorksheets) sheet.questions.forEach((q, i) => funFor(sheet, q, i));
  assert.equal(JSON.stringify(onlineWorksheets), before);
});

test('score messages cover the range', () => {
  assert.equal(scoreMessage(5, 5).emoji, '🏆');
  assert.equal(scoreMessage(4, 5).emoji, '🌟');
  assert.equal(scoreMessage(2, 5).emoji, '💪');
  assert.equal(scoreMessage(0, 5).emoji, '🌱');
});
