import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { APPS, SUBJECTS, CONTENT_TYPES, GRADE_RANGES, gradeLabel, appsForFilter, appGroups, HUB_SECTIONS, appsInSection, subjectGroups } from '../src/data/appCatalog.js';
import { stat } from 'node:fs/promises';
import { AVATARS, avatarFor } from '../src/data/avatars.js';
import { buildAppUrl, recordLastApp, getLastApp, getReadingSettings, safeRead, safeWrite, storageAvailable } from '../src/utils/appLinks.js';

const storage = new Map();
const memoryStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
globalThis.localStorage = memoryStorage;
globalThis.window = { dispatchEvent: () => {} };
const tracker = await import('../src/utils/unifiedProgressTracker.js');

test('every app card has the full schema', () => {
  assert.equal(new Set(APPS.map(a => a.id)).size, APPS.length);
  for (const app of APPS) {
    assert.ok(SUBJECTS[app.subject], `${app.id} subject`);
    assert.ok(CONTENT_TYPES[app.type], `${app.id} type`);
    assert.ok(GRADE_RANGES[app.id] && gradeLabel(app.id), `${app.id} grades`);
    assert.ok(app.icon && app.description && app.name, `${app.id} text`);
    assert.ok(app.description.length <= 60, `${app.id} description is one short line`);
    assert.equal(new URL(app.href).protocol, 'https:');
    assert.ok(app.filters.length > 0);
  }
  const learn = appsForFilter('learn').map(a => a.name);
  assert.deepEqual(learn, ['MathLagoon', 'Math Lagoon Game Zone', 'Math Explorer', 'Science Lagoon', 'OceanLearn', 'OceanArabic']);
  assert.equal(appsForFilter('all').length, APPS.length);
  assert.equal(appGroups.flatMap(g => g.apps).length, APPS.length);
});

test('every AppIcon glyph named in the catalog exists', async () => {
  const source = await readFile(new URL('../src/components/AppIcon.jsx', import.meta.url), 'utf8');
  for (const app of APPS) assert.match(source, new RegExp(`\\n  ${app.icon}: `), app.icon);
});

test('every app has a picture icon and a screenshot that exist and stay small', async () => {
  for (const app of APPS) {
    assert.equal(app.image, `/assets/apps/icons/${app.id}.webp`);
    assert.equal(app.shot, `/assets/apps/shots/${app.id}.webp`);
    assert.ok(app.shotAlt && app.shotAlt.length > 20, `${app.id} screenshot description`);
    const icon = await stat(new URL(`../public${app.image}`, import.meta.url));
    const shot = await stat(new URL(`../public${app.shot}`, import.meta.url));
    assert.ok(icon.size < 25_000, `${app.id} icon is ${icon.size} bytes`);
    assert.ok(shot.size < 60_000, `${app.id} screenshot is ${shot.size} bytes`);
  }
});

test('home sections list every app exactly once, games grouped by subject', () => {
  const placed = HUB_SECTIONS.flatMap(section => appsInSection(section).map(app => app.id));
  assert.deepEqual([...placed].sort(), APPS.map(app => app.id).sort());
  const games = HUB_SECTIONS.find(section => section.bySubject);
  const groups = subjectGroups(appsInSection(games));
  assert.deepEqual(groups.map(g => g.id), ['mathematics', 'science', 'english', 'creative']);
  assert.equal(groups.flatMap(g => g.apps).length, appsInSection(games).length);
});

test('avatars have unique descriptive names', () => {
  assert.equal(AVATARS.length, 18);
  assert.equal(new Set(AVATARS.map(a => a.name)).size, 18);
  for (const a of AVATARS) assert.doesNotMatch(a.name, /avatar \d/i);
  assert.equal(avatarFor('dilu_dolphin').id, 'avatar-06');
  assert.equal(avatarFor('nope').id, 'avatar-01');
});

test('buildAppUrl adds encoded learner and reading context and skips empty values', () => {
  const learner = { displayName: 'Amina & Ali', grade: 3, difficulty: 'Medium' };
  const url = new URL(buildAppUrl('https://science.atollingo.com/', learner, { size: 20, contrast: true, direction: 'rtl' }));
  assert.equal(url.origin + url.pathname, 'https://science.atollingo.com/');
  assert.equal(url.searchParams.get('name'), 'Amina & Ali');
  assert.equal(url.searchParams.get('grade'), '3');
  assert.equal(url.searchParams.get('level'), 'medium');
  assert.equal(url.searchParams.get('dir'), 'rtl');
  assert.equal(url.searchParams.get('text'), '125');
  assert.equal(url.searchParams.get('contrast'), '1');
  assert.equal(url.searchParams.get('source'), 'atollingo');
  assert.ok(!url.href.includes('Amina & Ali'), 'name is URL-encoded');

  const plain = new URL(buildAppUrl('https://english.atollingo.com/?item=7', null, { size: 16, contrast: false, direction: 'ltr' }));
  assert.deepEqual([...plain.searchParams.keys()], ['item', 'source']);
  assert.equal(buildAppUrl('not a url', learner, null), 'not a url');
});

test('last launched app is remembered per learner', () => {
  storage.clear();
  assert.equal(getLastApp('a'), null);
  assert.ok(recordLastApp('a', 'oceanlearn'));
  assert.ok(recordLastApp('b', 'mathlagoon'));
  assert.equal(getLastApp('a').app.name, 'OceanLearn');
  assert.equal(getLastApp('b').app.name, 'MathLagoon');
  assert.equal(recordLastApp('a', 'unknown-app'), false);
  storage.set('atollingo_last_app_a', '{broken');
  assert.equal(getLastApp('a'), null);
});

test('profiles accept Grades 1–6', () => {
  storage.clear();
  assert.deepEqual(tracker.GRADES, [1, 2, 3, 4, 5, 6]);
  const p = tracker.saveProfile({ displayName: 'Sara', grade: 6, difficulty: 'Hard', avatarId: 'avatar-10' });
  assert.equal(p.grade, 6);
  assert.equal(tracker.calculatedLevel(6, 'Easy'), 6);
  assert.throws(() => tracker.saveProfile({ displayName: 'Too old', grade: 7, difficulty: 'Easy', avatarId: 'avatar-01' }));
});

test('backup code round-trips profiles and reading settings', () => {
  storage.clear();
  tracker.saveProfile({ displayName: 'Hawwa ދިވެހި', grade: 2, difficulty: 'Easy', avatarId: 'avatar-03' });
  storage.set('atollingo_accessibility', JSON.stringify({ size: 24, contrast: true, direction: 'rtl' }));
  const json = tracker.exportProgressBackup();
  const code = tracker.encodeBackupCode(json);
  assert.match(code, /^ATOLLINGO1:[A-Za-z0-9+/=]+$/);
  storage.clear();
  tracker.importProgressBackup(tracker.decodeBackupCode(code));
  assert.equal(tracker.getProfile().displayName, 'Hawwa ދިވެހި');
  assert.deepEqual(getReadingSettings(), { size: 24, contrast: true, direction: 'rtl' });
  assert.equal(tracker.decodeBackupCode(json), json.trim());
  assert.throws(() => tracker.decodeBackupCode(''), /Paste/);
  assert.throws(() => tracker.decodeBackupCode('ATOLLINGO1:%%%'), /incomplete|mistyped/);
  assert.throws(() => tracker.importProgressBackup(tracker.decodeBackupCode('ATOLLINGO1:' + Buffer.from('{"kind":"other"}').toString('base64'))), /supported/);
});

test('blocked storage never crashes: reads fall back, the session keeps working in memory', () => {
  const blocked = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); }, removeItem() { throw new Error('SecurityError'); } };
  globalThis.localStorage = blocked;
  try {
    assert.equal(storageAvailable(), false);
    assert.equal(safeRead('x', 'fallback'), 'fallback');
    assert.equal(safeWrite('x', 1), false);
    assert.deepEqual(getReadingSettings(), { size: 16, contrast: false, direction: 'ltr' });
    assert.equal(tracker.getProfile(), null);
    const p = tracker.saveProfile({ displayName: 'Guest', grade: 1, difficulty: 'Medium', avatarId: 'avatar-01' });
    assert.equal(tracker.getProfile().studentId, p.studentId);
    assert.ok(tracker.isUsingMemoryFallback());
    assert.equal(recordLastApp(p.studentId, 'oceanlearn'), false);
  } finally {
    globalThis.localStorage = memoryStorage;
  }
});
