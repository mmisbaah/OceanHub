import {playerStore,currentPlayer} from './player-profiles.js';
export const islands = [
  {
    id: "bubble",
    name: "Bubble Bay",
    icon: "🐠",
    color: "#06b6d4",
    x: 0.19,
    y: 0.23,
    goal: "Pop number bubbles and earn shells",
  },
  {
    id: "coral",
    name: "Coral Cove",
    icon: "🪸",
    color: "#fb7185",
    x: 0.76,
    y: 0.3,
    goal: "Restore three coral nursery frames",
  },
  {
    id: "market",
    name: "Island Market",
    icon: "🐚",
    color: "#fbbf24",
    x: 0.48,
    y: 0.49,
    goal: "Customize your dhoni and collect stamps",
  },
  {
    id: "treasure",
    name: "Treasure Islands",
    icon: "⛵",
    color: "#10b981",
    x: 0.2,
    y: 0.72,
    goal: "Follow patterns to uncover a treasure chest",
  },
  {
    id: "turtle",
    name: "Turtle Reef",
    icon: "🐢",
    color: "#8b5cf6",
    x: 0.78,
    y: 0.74,
    goal: "Guide three hatchlings safely to the lagoon",
  },
];
export const STORE = playerStore();
const fields = ["grade", "sail", "hull", "muted", "untimed"];
const initial = () => ({
  version: 2,
  grade: 1,
  attempts: {},
  missions: {},
  shells: 0,
  stars: 0,
  completed: [],
  owned: ["sail-white", "hull-wood"],
  sail: "#fff8df",
  hull: "#9b532e",
  position: { x: 0.48, y: 0.67, angle: -Math.PI / 2 },
  muted: true,
  untimed: false,
});
const parse = (text, fallback) => {
  try {
    return JSON.parse(text) ?? fallback;
  } catch {
    return fallback;
  }
};
function normalize(raw) {
  const p = { ...initial(), ...raw };
  p.attempts =
    p.attempts && typeof p.attempts === "object" && !Array.isArray(p.attempts)
      ? p.attempts
      : {};
  p.grade =
    Number.isInteger(p.grade) && p.grade >= 1 && p.grade <= 5 ? p.grade : 1;
  p.shells = Number.isFinite(p.shells) ? Math.max(0, p.shells) : 0;
  p.stars = Number.isFinite(p.stars) ? Math.max(0, p.stars) : 0;
  p.missions = Object.fromEntries(
    Object.entries(p.missions || {}).filter(
      ([k, v]) =>
        /^(bubble|coral|market|treasure|turtle):g[1-5]:m([1-9]|1\d|20)$/.test(
          k,
        ) && v?.completed === true,
    ),
  );
  p.completed = Array.isArray(p.completed)
    ? p.completed.filter((id) => islands.some((i) => i.id === id))
    : [];
  p.owned = Array.isArray(p.owned)
    ? [...new Set([...initial().owned, ...p.owned])]
    : initial().owned;
  if (!["#fff8df", "#fb923c", "#5eead4"].includes(p.sail))
    p.sail = initial().sail;
  if (!["#9b532e", "#e87579", "#6457d1"].includes(p.hull))
    p.hull = initial().hull;
  const pos = p.position;
  if (!pos || ![pos.x, pos.y, pos.angle].every(Number.isFinite))
    p.position = initial().position;
  else
    p.position = {
      x: Math.max(0.05, Math.min(0.95, pos.x)),
      y: Math.max(0.15, Math.min(0.85, pos.y)),
      angle: pos.angle,
    };
  return p;
}
function metadata(state) {
  if (!state._pending)
    Object.defineProperties(state, {
      _pending: { value: [], writable: true },
      _baseline: { value: {}, writable: true },
    });
  state._baseline = Object.fromEntries(fields.map((k) => [k, state[k]]));
  return state;
}
const rank = { completed: 0, help: 1, mastered: 2 };
export function mastery(metrics) {
  if (!metrics) return "completed";
  return metrics.firstAttemptCorrect && metrics.hintsUsed === 0
    ? "mastered"
    : "help";
}
export function applyAttempt(state, event, status) {
  state.attempts ||= {};
  const id = event.mission.id;
  state.attempts[id] = [
    ...(state.attempts[id] || []),
    { id: event.id, time: event.time, status, ...event.metrics },
  ].slice(-50);
}
export function applyMission(state, event) {
  applyAttempt(state, event, "completed");
  const { mission, metrics } = event,
    previous = state.missions[mission.id],
    tier = mastery(metrics);
  state.missions[mission.id] = {
    completed: true,
    project: mission.project || previous?.project || null,
    contentRevision: mission.contentRevision || previous?.contentRevision || 1,
    plays: (previous?.plays || 0) + 1,
    tier: (rank[previous?.tier] ?? -1) > rank[tier] ? previous.tier : tier,
    lastAttempt: metrics || null,
    history: [
      ...(previous?.history || []),
      { id: event.id, ...metrics, tier },
    ].slice(-30),
  };
  state.shells += mission.reward;
  if (!previous) state.stars++;
  if (!state.completed.includes(mission.game))
    state.completed.push(mission.game);
  return !previous;
}
export function queueEvent(state, event) {
  metadataIfNeeded(state);
  const id =
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let time = Date.now();
  try {
    for (let n = 0; n < localStorage.length; n++) {
      const key = localStorage.key(n);
      if (key?.startsWith(STORE + "event:")) {
        const previous = parse(localStorage.getItem(key), null);
        if (Number.isFinite(previous?.time))
          time = Math.max(time, previous.time + 1);
      }
    }
  } catch {}
  state._pending.push({ ...event, id, time });
}
function metadataIfNeeded(state) {
  if (!state._pending) metadata(state);
}
function replay(state, event) {
  if (event.type === "mission") {
    applyMission(state, event);
  } else if (event.type === "attempt") {
    applyAttempt(state, event, "interrupted");
  } else if (event.type === "purchase") {
    const item = event.item;
    if (!state.owned.includes(item.id) && state.shells >= item.cost) {
      state.shells -= item.cost;
      state.owned.push(item.id);
    }
  } else if (event.type === "legacy-award") {
    state.shells += event.amount;
    if (!state.completed.includes(event.island)) {
      state.completed.push(event.island);
      state.stars++;
    }
  }
}
export function load() {
  let state = initial();
  try {
    const base = localStorage.getItem(STORE + "base");
    state = normalize(
      parse(
        base,
        currentPlayer()==='default'?parse(localStorage.getItem("math-lagoon-atoll-v1"), initial()):initial(),
      ),
    );
    if (!base)
      localStorage.setItem(
        STORE + "base",
        JSON.stringify({ ...state, position: undefined }),
      );
    const events = [];
    for (let n = 0; n < localStorage.length; n++) {
      const k = localStorage.key(n);
      if (k?.startsWith(STORE + "event:")) {
        const e = parse(localStorage.getItem(k), null);
        if (e) events.push(e);
      }
    }
    events.sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));
    for (const e of events) {
      try {
        if (
          e.type === "purchase" &&
          (!Number.isFinite(e.item?.cost) || e.item.cost < 0)
        )
          continue;
        if (
          ["mission", "attempt"].includes(e.type) &&
          (!/^(bubble|coral|market|treasure|turtle):g[1-5]:m([1-9]|1\d|20)$/.test(
            e.mission?.id,
          ) ||
            !Number.isFinite(e.mission?.reward) ||
            e.mission.reward < 0)
        )
          continue;
        replay(state, e);
      } catch {}
    }
    for (const field of fields) {
      const entry = parse(
        localStorage.getItem(STORE + "setting:" + field),
        null,
      );
      if (entry) state[field] = entry.value;
    }
    state = normalize(state);
  } catch {}
  try {
    state.position = normalize({
      position: parse(sessionStorage.getItem(STORE + "view"), state.position),
    }).position;
  } catch {}
  return metadata(state);
}
function refreshFromStore(state) {
  const pos = state.position,
    fresh = load();
  Object.assign(state, fresh);
  state.position = pos;
  state._baseline = fresh._baseline;
}
// Each immutable event occupies its own atomic localStorage key: concurrent tabs never
// replace each other's ledger. Preferences use independent last-writer-wins keys.
export function save(state) {
  metadataIfNeeded(state);
  try {
    for (const event of state._pending) {
      localStorage.setItem(STORE + "event:" + event.id, JSON.stringify(event));
    }
    state._pending = [];
    for (const field of fields)
      if (state[field] !== state._baseline[field])
        localStorage.setItem(
          STORE + "setting:" + field,
          JSON.stringify({ value: state[field], time: Date.now() }),
        );
    refreshFromStore(state);
    saveView(state.position);
    return true;
  } catch {
    return false;
  }
}
export function saveView(position) {
  try {
    sessionStorage.setItem(STORE + "view", JSON.stringify(position));
    return true;
  } catch {
    return false;
  }
}
export function watchState(state, callback) {
  const listener = (e) => {
    if (e.key?.startsWith(STORE)) {
      // Pending local events are never discarded by a remote refresh.
      const pending = state._pending.slice();
      refreshFromStore(state);
      state._pending = pending;
      for (const event of pending)
        if (!localStorage.getItem(STORE + "event:" + event.id))
          replay(state, event);
      callback();
    }
  };
  globalThis.addEventListener?.("storage", listener);
  return () => globalThis.removeEventListener?.("storage", listener);
}
function purchaseNow(state, item) {
  const current = load();
  if (!current.owned.includes(item.id) && current.shells < item.cost)
    return false;
  if (!current.owned.includes(item.id)) {
    queueEvent(state, { type: "purchase", item });
    if (!save(state) || !state.owned.includes(item.id)) return false;
  }
  state[item.type] = item.value;
  return save(state);
}
export function award(state, island, amount) {
  const first = !state.completed.includes(island);
  queueEvent(state, { type: "legacy-award", island, amount });
  state.shells += amount;
  if (first) {
    state.completed.push(island);
    state.stars++;
  }
  save(state);
  return first;
}

export async function purchase(state, item) {
  if (globalThis.navigator?.locks)
    return navigator.locks.request(STORE + "wallet", () =>
      purchaseNow(state, item),
    );
  return purchaseNow(state, item);
}
