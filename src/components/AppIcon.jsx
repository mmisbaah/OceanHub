// One consistent icon style: a white line glyph on a subject-coloured tile.
// Glyphs use a 48×48 grid with round 3px strokes.
const glyphs = {
  abacus: <><path d="M12 12v24M36 12v24M12 18h24M12 30h24"/><circle cx="18" cy="18" r="2.5" fill="currentColor"/><circle cx="25" cy="18" r="2.5" fill="currentColor"/><circle cx="21" cy="30" r="2.5" fill="currentColor"/><circle cx="30" cy="30" r="2.5" fill="currentColor"/></>,
  sailboat: <><path d="M24 10v22M24 12l11 18H24M24 16l-9 14h9"/><path d="M11 35h26l-4 5H15z"/></>,
  magnifier: <><circle cx="21" cy="21" r="9"/><path d="M28 28l9 9"/><path d="M18 21h6M21 18v6"/></>,
  sheet: <><rect x="13" y="9" width="22" height="30" rx="4"/><path d="M18 17h12M18 23h12M18 29h7"/></>,
  cart: <><path d="M9 12h5l4 17h16l3-12H16"/><circle cx="20" cy="36" r="2.5"/><circle cx="32" cy="36" r="2.5"/></>,
  robot: <><rect x="12" y="16" width="24" height="18" rx="6"/><path d="M24 16v-5M19 25h.01M29 25h.01M20 30h8M9 23v6M39 23v6"/><circle cx="24" cy="10" r="2" fill="currentColor"/></>,
  flower: <><circle cx="24" cy="20" r="4"/><path d="M24 12c3-5 8 0 3 4M32 20c5 3 0 8-4 3M24 28c-3 5-8 0-3-4M16 20c-5-3 0-8 4-3"/><path d="M24 28v11M24 34c-4-3-8-2-9 1"/></>,
  flask: <><path d="M20 9h8M21 9v10l-9 16a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-16V9"/><path d="M15 30h18"/></>,
  island: <><path d="M8 36c5-3 10-3 16 0s11 3 16 0"/><path d="M16 31c2-6 7-8 12-6M26 30V15M26 15c-5-3-10-1-11 3M26 15c5-3 10-1 11 3M26 15c-2-4-6-5-9-3"/></>,
  planet: <><circle cx="24" cy="24" r="8"/><path d="M11 30c-3 3-2 5 3 4 6-1 15-5 20-10s6-9 1-9c-2 0-3 0-4 1"/></>,
  turtle: <><path d="M12 28c0-8 5-13 12-13s12 5 12 13z"/><path d="M12 28h24M36 24c3-2 6-1 6 2s-3 3-5 2M16 28l-3 5M32 28l3 5M20 15l4 6 4-6"/></>,
  cube: <><path d="M24 9l13 7v16l-13 7-13-7V16z"/><path d="M11 16l13 7 13-7M24 23v16"/></>,
  drop: <><path d="M24 9c6 9 11 14 11 20a11 11 0 0 1-22 0c0-6 5-11 11-20z"/><path d="M19 30a5 5 0 0 0 5 5"/></>,
  book: <><path d="M24 14c-4-3-9-3-14-2v24c5-1 10-1 14 2 4-3 9-3 14-2V12c-5-1-10-1-14 2z"/><path d="M24 14v24"/></>,
  gamepad: <><path d="M15 17h18a7 7 0 0 1 7 8l-1 6a4 4 0 0 1-7 2l-3-4H19l-3 4a4 4 0 0 1-7-2l-1-6a7 7 0 0 1 7-8z"/><path d="M17 22v6M14 25h6"/><circle cx="31" cy="23" r="1.5" fill="currentColor"/><circle cx="34" cy="27" r="1.5" fill="currentColor"/></>,
  pencil: <><path d="M30 10l8 8-19 19-10 2 2-10z"/><path d="M26 14l8 8"/></>,
  letters: <><path d="M9 34l7-20 7 20M11.5 28h9"/><path d="M38 24v10M38 29a5 5 0 1 1-10 0 5 5 0 0 1 10 0z"/></>,
  arabic: <><path d="M11 24c0 6 5 9 13 9s13-3 13-9"/><circle cx="24" cy="39" r="2" fill="currentColor"/><path d="M15 14h18"/></>,
  code: <><path d="M17 15l-8 9 8 9M31 15l8 9-8 9M27 12l-6 24"/></>,
  palette: <><path d="M24 9a15 15 0 1 0 0 30c2 0 3-1 3-3s-2-3 0-5 4-1 7-1a5 5 0 0 0 5-5c0-9-7-16-15-16z"/><circle cx="17" cy="20" r="2" fill="currentColor"/><circle cx="24" cy="16" r="2" fill="currentColor"/><circle cx="31" cy="20" r="2" fill="currentColor"/></>,
};

export default function AppIcon({ name, className = 'app-icon' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {glyphs[name] || glyphs.island}
    </svg>
  );
}

// Subject markers: a different shape per subject, shown next to the colour.
const shapes = {
  square: <rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor"/>,
  leaf: <path d="M3 13C3 6 7 3 13 3c0 6-3 10-10 10z" fill="currentColor"/>,
  bubble: <path d="M2 3h12v8H7l-4 3v-3H2z" fill="currentColor"/>,
  star: <path d="M8 1l2 5 5 .5-4 3.5 1.5 5L8 12l-4.5 3L5 10 1 6.5 6 6z" fill="currentColor"/>,
  circle: <circle cx="8" cy="8" r="6" fill="currentColor"/>,
};

export function SubjectShape({ shape }) {
  return <svg className="subject-shape" viewBox="0 0 16 16" aria-hidden="true" focusable="false">{shapes[shape] || shapes.circle}</svg>;
}
