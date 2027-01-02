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
  { id: 'mathlagoon', name: 'MathLagoon', subject: 'mathematics', type: 'lessons', filters: ['learn', 'games'], icon: 'abacus', description: 'Learn maths with lessons, quizzes and games.', legacy: 'Maths lessons, quizzes & games', href: 'https://lagoon.mathlagoon.com/', image: '/assets/apps/icons/mathlagoon.webp', shot: '/assets/apps/shots/mathlagoon.webp', shotAlt: 'A cartoon submarine under the sea, next to a box for your name and grade.' },
  { id: 'math-game-zone', name: 'Math Lagoon Game Zone', subject: 'mathematics', type: 'game', filters: ['learn', 'games'], icon: 'sailboat', description: 'Sail to 500 island maths missions.', legacy: '500 island missions · Grades 1–5', href: 'https://math-game-zone.atollingo.com/', image: '/assets/apps/icons/math-game-zone.webp', shot: '/assets/apps/shots/math-game-zone.webp', shotAlt: 'A sea map with islands such as Bubble Bay and Island Market to sail between.' },
  { id: 'math-explorer', name: 'Math Explorer', subject: 'mathematics', type: 'practice', filters: ['learn'], icon: 'magnifier', description: 'A quick maths challenge every day.', legacy: 'Daily maths practice', href: 'https://explorer.mathlagoon.com/', image: '/assets/apps/icons/math-explorer.webp', shot: '/assets/apps/shots/math-explorer.webp', shotAlt: 'A smiling dhoni boat on a beach, with buttons to pick your grade and level.' },
  { id: 'maths-worksheets', name: 'Maths Worksheets', subject: 'mathematics', type: 'worksheets', filters: ['worksheets'], icon: 'sheet', description: 'Print maths practice to do on paper.', legacy: 'MathLagoon printable practice', href: 'https://worksheets.mathlagoon.com/', image: '/assets/apps/icons/maths-worksheets.webp', shot: '/assets/apps/shots/maths-worksheets.webp', shotAlt: 'Worksheet levels to pick from, starting with Foundations.' },
  { id: 'math-market', name: 'Math Market', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'cart', description: 'Shop, pay and count your change.', legacy: 'A maths market adventure', href: 'https://mathmarket.atollingo.com/', image: '/assets/apps/icons/math-market.webp', shot: '/assets/apps/shots/math-market.webp', shotAlt: 'A floating market stall, with shop games such as Market Explorer to pick.' },
  { id: 'robocalc', name: 'RoboCalc', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'robot', description: 'Solve sums with friendly robots.', legacy: 'Maths practice with robots', href: 'https://robocalc.atollingo.com/', image: '/assets/apps/icons/robocalc.webp', shot: '/assets/apps/shots/robocalc.webp', shotAlt: 'A big robot-style calculator with round number keys.' },
  { id: 'bloomora', name: 'Bloomora', subject: 'mathematics', type: 'game', filters: ['games'], icon: 'flower', description: 'Grow a garden by solving pattern puzzles.', legacy: 'Pattern puzzles · ages 5–12', href: 'https://bloomora.atollingo.com/', image: '/assets/apps/icons/bloomora.webp', shot: '/assets/apps/shots/bloomora.webp', shotAlt: 'A glowing seed in the Sunken Lagoon, with a big Play button.' },

  { id: 'science-lagoon', name: 'Science Lagoon', subject: 'science', type: 'lessons', filters: ['learn'], icon: 'flask', description: 'Discover science with fun investigations.', legacy: 'Science lessons & investigations · Grades 1–6', href: 'https://science.atollingo.com/', image: '/assets/apps/icons/science-lagoon.webp', shot: '/assets/apps/shots/science-lagoon.webp', shotAlt: 'Six science adventures to choose, such as Living things on our island.' },
  { id: 'science-game-zone', name: 'Science Lagoon Game Zone', subject: 'science', type: 'game', filters: ['games'], icon: 'island', description: 'Nine science games to play and explore.', legacy: '9 science games · 246 missions · Grades 1–6', href: 'https://game-zone.atollingo.com/', image: '/assets/apps/icons/science-game-zone.webp', shot: '/assets/apps/shots/science-game-zone.webp', shotAlt: 'An island map with game stations such as Sky Cove and Reef Shore.' },
  { id: 'solar', name: 'Solar System Scavenger Hunt', subject: 'science', type: 'game', filters: ['games'], icon: 'planet', description: 'Follow space clues around the planets.', legacy: 'Solve space clues & explore the solar system', href: 'https://solar.atollingo.com/', image: '/assets/apps/icons/solar.webp', shot: '/assets/apps/shots/solar.webp', shotAlt: 'Planets floating in space and a big yellow Play button.' },
  { id: 'habitat', name: 'Island Habitat Rescue', subject: 'science', type: 'game', filters: ['games'], icon: 'turtle', description: 'Help island animals get their homes back.', legacy: 'Restore island habitats · 66 science missions · Grades 1–6', href: 'https://habitat.atollingo.com/', image: '/assets/apps/icons/habitat.webp', shot: '/assets/apps/shots/habitat.webp', shotAlt: 'A Play card with a palm-tree island, plus Daily Mission and Science Quiz cards.' },
  { id: 'material-mission', name: 'Material Mission', subject: 'science', type: 'game', filters: ['games'], icon: 'cube', description: 'Test materials to fix an island school.', legacy: 'Test materials & improve an island school · 60 missions · Grades 1–6', href: 'https://material-mission.atollingo.com/', image: '/assets/apps/icons/material-mission.webp', shot: '/assets/apps/shots/material-mission.webp', shotAlt: 'Grade cards next to a drawing of the island school.' },
  { id: 'raindrop', name: 'Raindrop Adventure', subject: 'science', type: 'game', filters: ['games'], icon: 'drop', description: 'Ride a raindrop around the water cycle.', legacy: 'Explore the water cycle · 60 island missions · Grades 1–6', href: 'https://raindrop-adventure.atollingo.com/', image: '/assets/apps/icons/raindrop.webp', shot: '/assets/apps/shots/raindrop.webp', shotAlt: 'A smiling raindrop over an island, with buttons for Grades 1 to 6.' },

  { id: 'oceanlearn', name: 'OceanLearn', subject: 'english', type: 'lessons', filters: ['learn'], icon: 'book', description: 'Read, listen and learn new English words.', legacy: 'English lessons', href: 'https://english.atollingo.com/', image: '/assets/apps/icons/oceanlearn.webp', shot: '/assets/apps/shots/oceanlearn.webp', shotAlt: 'A sailing boat at sea, next to a form to start your English adventure.' },
  { id: 'oceanplay', name: 'OceanPlay', subject: 'english', type: 'game', filters: ['games'], icon: 'gamepad', description: 'Play word games with ocean friends.', legacy: 'English games', href: 'https://play.atollingo.com/', image: '/assets/apps/icons/oceanplay.webp', shot: '/assets/apps/shots/oceanplay.webp', shotAlt: 'A dolphin with a game controller, and a box for your name and grade.' },
  { id: 'atollingo-worksheets', name: 'Atollingo Worksheets', subject: 'english', type: 'worksheets', filters: ['worksheets'], icon: 'pencil', description: 'Read, practise and print English sheets.', legacy: 'Read, practise & print', href: 'https://worksheets.atollingo.com/', image: '/assets/apps/icons/atollingo-worksheets.webp', shot: '/assets/apps/shots/atollingo-worksheets.webp', shotAlt: 'English worksheet levels such as Tide Pools and Shallow Reef.' },
  { id: 'wordquest', name: 'Word Quest', subject: 'english', type: 'game', filters: ['games'], icon: 'letters', description: 'Hunt for words on a big adventure.', legacy: 'A word-game adventure', href: 'https://wordquest.atollingo.com/', image: '/assets/apps/icons/wordquest.webp', shot: '/assets/apps/shots/wordquest.webp', shotAlt: "The Whispering Woods adventure, with a Let's play button." },

  { id: 'oceanarabic', name: 'OceanArabic', subject: 'arabic', type: 'lessons', filters: ['learn', 'games'], icon: 'arabic', description: 'Learn Arabic letters and words · العربية', legacy: 'Arabic · العربية', href: 'https://arabic.atollingo.com/', image: '/assets/apps/icons/oceanarabic.webp', shot: '/assets/apps/shots/oceanarabic.webp', shotAlt: 'Nooru the dolphin saying Assalamu alaikum, with grade buttons.' },

  { id: 'robot', name: 'Robot Rescue', subject: 'creative', type: 'game', filters: ['games'], icon: 'robot', description: 'Code a robot to save the day.', legacy: 'A robot coding adventure', href: 'https://robot.atollingo.com/', image: '/assets/apps/icons/robot.webp', shot: '/assets/apps/shots/robot.webp', shotAlt: 'A dark game menu with Missions, Level and a Play selected level button.' },
  { id: 'codequest', name: 'Code Quest', subject: 'creative', type: 'game', filters: ['games'], icon: 'code', description: 'Solve puzzles with simple code blocks.', legacy: 'A coding adventure', href: 'https://codequest.atollingo.com/', image: '/assets/apps/icons/codequest.webp', shot: '/assets/apps/shots/codequest.webp', shotAlt: 'A space robot and a Start your adventure button.' },
  { id: 'colorwood', name: 'Colorwood', subject: 'creative', type: 'game', filters: ['games'], icon: 'palette', description: 'Paint and explore a world of colour.', legacy: 'Explore a world of colour', href: 'https://colorwood.atollingo.com/', image: '/assets/apps/icons/colorwood.webp', shot: '/assets/apps/shots/colorwood.webp', shotAlt: 'A soft green forest that grows as you colour it.' },
];

// Home page sections, in page order. Every app belongs to exactly one.
export const HUB_SECTIONS = [
  { id: 'lessons', short: 'Lessons', title: 'Learn with lessons', emoji: '📚', blurb: 'Lessons, stories and a daily challenge.', types: ['lessons', 'practice'] },
  { id: 'games', short: 'Games', title: 'Play learning games', emoji: '🎮', blurb: 'Pick a subject and start playing.', types: ['game'], bySubject: true },
  { id: 'worksheets', short: 'Worksheets', title: 'Worksheets', emoji: '✏️', blurb: 'Practise on paper or right here on screen.', types: ['worksheets'] },
];

export const appsInSection = section => APPS.filter(app => section.types.includes(app.type));

// Games split by subject, in subject order, skipping empty subjects.
export function subjectGroups(apps) {
  return Object.entries(SUBJECTS)
    .map(([id, subject]) => ({ id, label: subject.label, shape: subject.shape, apps: apps.filter(app => app.subject === id) }))
    .filter(group => group.apps.length);
}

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
