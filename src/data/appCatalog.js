// Single source of truth for every app card on the hub.
// Each app uses the same schema, so no card can be missing an icon, grade
// range, type badge or description.

// Subjects: colour plus a distinct marker shape, so colour is never the only cue.
export const SUBJECTS = {
  mathematics: { label: 'Mathematics', shape: 'square' },
  science: { label: 'Science', shape: 'leaf' },
  english: { label: 'English', shape: 'bubble' },
  arabic: { label: 'Arabic', shape: 'star' },
  creative: { label: 'Coding & creativity', shape: 'circle' },
};

export const CONTENT_TYPES = {
  lessons: 'Lessons',
  game: 'Game',
  practice: 'Daily Practice',
  worksheets: 'Worksheets',
};

// Filter pills on the home page. `filters` on each app decides where it shows.
export const APP_FILTERS = [
  { id: 'learn', label: 'Learning apps', icon: 'book' },
  { id: 'games', label: 'Web games', icon: 'gamepad' },
  { id: 'worksheets', label: 'Worksheets', icon: 'pencil' },
  { id: 'all', label: 'All adventures', icon: 'island' },
];

// EDITABLE GRADE BANDS.
// `verified: true`  = the range is stated by the app itself or elsewhere in this repo.
// `verified: false` = a placeholder. Confirm with the app owner and edit here.
// `label` overrides the default "Grades X–Y" text when an app uses ages instead.
export const GRADE_RANGES = {
  mathlagoon: { from: 1, to: 5, verified: false },
  'math-game-zone': { from: 1, to: 5, verified: true },
  'math-explorer': { from: 1, to: 5, verified: true },
  'maths-worksheets': { from: 1, to: 5, verified: false },
  'math-market': { from: 1, to: 5, verified: false },
  robocalc: { from: 1, to: 5, verified: false },
  bloomora: { from: 1, to: 6, verified: true, label: 'Ages 5–12' },
  'science-lagoon': { from: 1, to: 6, verified: true },
  'science-game-zone': { from: 1, to: 6, verified: true },
  solar: { from: 1, to: 6, verified: false },
  habitat: { from: 1, to: 6, verified: true },
  'material-mission': { from: 1, to: 6, verified: true },
  raindrop: { from: 1, to: 6, verified: true },
  oceanlearn: { from: 1, to: 5, verified: false },
  oceanplay: { from: 1, to: 5, verified: false },
  'atollingo-worksheets': { from: 1, to: 5, verified: false },
  wordquest: { from: 1, to: 5, verified: false },
  oceanarabic: { from: 1, to: 3, verified: true },
  robot: { from: 1, to: 6, verified: false },
  codequest: { from: 1, to: 6, verified: false },
  colorwood: { from: 1, to: 6, verified: false },
};

export function gradeLabel(id) {
  const g = GRADE_RANGES[id];
  if (!g) return '';
  return g.label || (g.from === g.to ? `Grade ${g.from}` : `Grades ${g.from}–${g.to}`);
}

// `legacy` keeps the longer description used by the library/tests.
export const APPS = [
  { id: 'mathlagoon', name: 'MathLagoon', subject: 'mathematics', type: 'lessons', filters: ['learn', 'games'], icon: 'abacus', description: 'Learn maths with lessons, quizzes and games.', legacy: 'Maths lessons, quizzes & games', href: 'https://lagoon.mathlagoon.com/' },
  { id: 'math-game-zone', name: 'Math Lagoon Game Zone', subject: 'mathematics', type: 'game', filters: ['learn', 'games'], icon: 'sailboat', description: 'Sail to 500 island maths missions.', legacy: '500 island missions · Grades 1–5', href: 'https://math-game-zone.atollingo.com/' },
  { id: 'math-explorer', name: 'Math Explorer', subject: 'mathematics', type: 'practice', filters: ['learn'], icon: 'magnifier', description: 'A quick maths challenge every day.', legacy: 'Daily maths practice', href: 'https://explorer.mathlagoon.com/' },
  { id: 'maths-worksheets', name: 'Maths Worksheets', subject: 'mathematics', type: 'worksheets', filters: ['worksheets'], icon: 'sheet', description: 'Print maths practice to do on paper.', legacy: 'MathLagoon printable practice', href: 'https://worksheets.mathlagoon.com/' },
  { id: 'math-market', name: 'Math Market', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'cart', description: 'Shop, pay and count your change.', legacy: 'A maths market adventure', href: 'https://mathmarket.atollingo.com/' },
  { id: 'robocalc', name: 'RoboCalc', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'robot', description: 'Solve sums with friendly robots.', legacy: 'Maths practice with robots', href: 'https://robocalc.atollingo.com/' },
  { id: 'bloomora', name: 'Bloomora', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'flower', description: 'Grow a garden by solving pattern puzzles.', legacy: 'Pattern puzzles · ages 5–12', href: 'https://bloomora.atollingo.com/' },

  { id: 'science-lagoon', name: 'Science Lagoon', subject: 'science', type: 'lessons', filters: ['learn'], icon: 'flask', description: 'Discover science with fun investigations.', legacy: 'Science lessons & investigations · Grades 1–6', href: 'https://science.atollingo.com/' },
  { id: 'science-game-zone', name: 'Science Lagoon Game Zone', subject: 'science', type: 'game', filters: ['games'], icon: 'island', description: 'Nine science games to play and explore.', legacy: '9 science games · 246 missions · Grades 1–6', href: 'https://game-zone.atollingo.com/' },
  { id: 'solar', name: 'Solar System Scavenger Hunt', subject: 'science', type: 'game', filters: ['games'], icon: 'planet', description: 'Follow space clues around the planets.', legacy: 'Solve space clues & explore the solar system', href: 'https://solar.atollingo.com/' },
  { id: 'habitat', name: 'Island Habitat Rescue', subject: 'science', type: 'game', filters: ['games'], icon: 'turtle', description: 'Help island animals get their homes back.', legacy: 'Restore island habitats · 66 science missions · Grades 1–6', href: 'https://habitat.atollingo.com/' },
  { id: 'material-mission', name: 'Material Mission', subject: 'science', type: 'game', filters: ['games'], icon: 'cube', description: 'Test materials to fix an island school.', legacy: 'Test materials & improve an island school · 60 missions · Grades 1–6', href: 'https://material-mission.atollingo.com/' },
  { id: 'raindrop', name: 'Raindrop Adventure', subject: 'science', type: 'game', filters: ['games'], icon: 'drop', description: 'Ride a raindrop around the water cycle.', legacy: 'Explore the water cycle · 60 island missions · Grades 1–6', href: 'https://raindrop-adventure.atollingo.com/' },

  { id: 'oceanlearn', name: 'OceanLearn', subject: 'english', type: 'lessons', filters: ['learn'], icon: 'book', description: 'Read, listen and learn new English words.', legacy: 'English lessons', href: 'https://english.atollingo.com/' },
  { id: 'oceanplay', name: 'OceanPlay', subject: 'english', type: 'game', filters: ['games'], icon: 'gamepad', description: 'Play word games with ocean friends.', legacy: 'English games', href: 'https://play.atollingo.com/' },
  { id: 'atollingo-worksheets', name: 'Atollingo Worksheets', subject: 'english', type: 'worksheets', filters: ['worksheets'], icon: 'pencil', description: 'Read, practise and print English sheets.', legacy: 'Read, practise & print', href: 'https://worksheets.atollingo.com/' },
  { id: 'wordquest', name: 'Word Quest', subject: 'english', type: 'game', filters: ['games'], icon: 'letters', description: 'Hunt for words on a big adventure.', legacy: 'A word-game adventure', href: 'https://wordquest.atollingo.com/' },

  { id: 'oceanarabic', name: 'OceanArabic', subject: 'arabic', type: 'lessons', filters: ['learn', 'games'], icon: 'arabic', description: 'Learn Arabic letters and words · العربية', legacy: 'Arabic · العربية', href: 'https://arabic.atollingo.com/' },

  { id: 'robot', name: 'Robot Rescue', subject: 'creative', type: 'game', filters: ['games'], icon: 'robot', description: 'Code a robot to save the day.', legacy: 'A robot coding adventure', href: 'https://robot.atollingo.com/' },
  { id: 'codequest', name: 'Code Quest', subject: 'creative', type: 'game', filters: ['games'], icon: 'code', description: 'Solve puzzles with simple code blocks.', legacy: 'A coding adventure', href: 'https://codequest.atollingo.com/' },
  { id: 'colorwood', name: 'Colorwood', subject: 'creative', type: 'game', filters: ['games'], icon: 'palette', description: 'Paint and explore a world of colour.', legacy: 'Explore a world of colour', href: 'https://colorwood.atollingo.com/' },
];

export const appById = id => APPS.find(app => app.id === id) || null;

export function appsForFilter(filter) {
  return filter === 'all' ? APPS : APPS.filter(app => app.filters.includes(filter));
}

// Backwards-compatible grouped view: [name, description, href, icon] tuples,
// as consumed by older code and tests.
export const appGroups = Object.entries(SUBJECTS).map(([id, subject]) => ({
  id: id === 'creative' ? 'creative' : id,
  title: subject.label,
  apps: APPS.filter(app => app.subject === id).map(app => [app.name, app.legacy, app.href, app.icon]),
})).filter(group => group.apps.length);
