import { tierLabel } from "./assessment.js";
import { neighborhoodFor, neighborhoodSVG, dhoniSVG } from "./neighborhoods.js";
const themes = {
  bubble: {
    names: ["Fishing jetty", "Tide pools", "Reef lookout", "Blue lagoon"],
    icon: "🐠",
    color: "#1695b8",
    icons: ["⚓", "🐚", "🔭", "⛵"],
  },
  coral: {
    names: ["Nursery bay", "Coral garden", "Reef lab", "Restoration cove"],
    icon: "🪸",
    color: "#cf828a",
    icons: ["🪸", "🌿", "🔬", "🤿"],
  },
  market: {
    names: [
      "Coconut stalls",
      "Harbor bazaar",
      "Trading square",
      "Shell market",
    ],
    icon: "🐚",
    color: "#b8944c",
    icons: ["🥥", "⚓", "🏘️", "🧵"],
  },
  treasure: {
    names: ["Ancient arch", "Compass point", "Explorer camp", "Treasure grove"],
    icon: "🧰",
    color: "#438968",
    icons: ["🏛️", "🧭", "⛺", "🌳"],
  },
  turtle: {
    names: ["Nesting beach", "Rescue pool", "Hatchling trail", "Sanctuary bay"],
    icon: "🐢",
    color: "#887cad",
    icons: ["🥚", "🩺", "🐢", "🌊"],
  },
};
export function missionGroups(id) {
  const coordinates={bubble:[[343,178],[180,351],[390,525],[180,693]],coral:[[300,180],[390,350],[210,530],[350,705]],market:[[260,180],[410,345],[220,540],[340,700]],treasure:[[330,185],[210,365],[365,535],[230,700]],turtle:[[260,180],[380,350],[220,525],[350,700]]}[id];
  return themes[id].names.map((name, n) => ({
    number: n + 1,
    island: id,
    icon: themes[id].icons[n],
    name,
    start: n * 5 + 1,
    end: n * 5 + 5,
    x: coordinates[n][0],
    y: coordinates[n][1],
  }));
}
export function missionLocations(id) {
  return missionGroups(id).flatMap((g) =>
    Array.from({ length: 5 }, (_, n) => ({
      number: g.start + n,
      name: g.name + " " + (n + 1),
      x: g.x + (n - 2) * 8,
      y: g.y + n * 4,
      group: g.number,
    })),
  );
}
export function islandMapMarkup(island, list, completed, boat = {}) {
  const theme = themes[island.id],
    groups = missionGroups(island.id);
  return `<div class="island-map-heading"><div><span class="island-kicker">EXPLORE ${island.name.toUpperCase()}</span><h2>Four areas. Five missions each.</h2><p>Choose an area, then a mission.</p></div><span class="island-compass" aria-hidden="true">N<br>✧</span></div><section class="island-group-panel" hidden aria-live="polite"></section><div class="mission-island natural-island" style="--island-accent:${theme.color}"><canvas class="island-scene detailed-island" aria-hidden="true"></canvas>${groups
    .map((g) => {
      const done = list.slice(g.start - 1, g.end).filter(completed).length;
      return `<button class="mission-location mission-area ${done === 5 ? "location-complete" : ""}" style="left:${g.x / 6}%;top:${g.y / 9.2}%" data-area="${g.number}" aria-label="Area ${g.number}: ${g.name}. Missions ${g.start} to ${g.end}. ${done} of 5 complete"><span class="location-number">${g.icon}</span><span class="location-label">${g.name}<small>Missions ${g.start}–${g.end} · ${done}/5 ✓</small></span></button>`;
    })
    .join(
      "",
    )}<svg class="island-dhoni" viewBox="0 0 120 140" role="img" aria-label="Your dhoni moored at the island jetty"><path d="M8 94L55 99" stroke="#f9e6b9" stroke-width="2"/><g transform="translate(65 90) scale(1.2)">${dhoniSVG(boat.sail,boat.hull)}</g></svg><span class="island-map-key">${theme.icon} ${island.name} · 4 areas × 5 missions</span></div>`;
}
export function groupPanelMarkup(group, list, completed, boat = {}) {
  const district=neighborhoodFor(group.island,group.number,list[0].grade);
  district.completedPlaces=list.slice(group.start-1,group.end).map(m=>!!completed(m));
  return `<div class="group-panel-heading"><div><span class="island-kicker">AREA ${group.number} · MISSIONS ${group.start}–${group.end}</span><h3>${group.name} · ${district.name}</h3><p>${district.description} Choose a numbered building to play.</p></div><button class="option" data-close-group aria-label="Back to island map">←</button></div><div class="neighborhood-map" data-neighborhood="${group.island}-${group.number}">${neighborhoodSVG(district,boat.sail,boat.hull)}<div class="group-missions neighborhood-missions">${list
    .slice(group.start - 1, group.end)
    .map(
      (m,i) =>
        `<button class="group-mission ${completed(m) ? "complete" : ""}" style="left:${district.points[i][0]/8}%;top:${(district.points[i][1]+58)/8}%" data-mission="${m.number}" aria-label="Mission ${m.number}: ${m.title}. ${district.buildings[i]}${completed(m) ? ". " + tierLabel(completed(m)?.tier) : ""}"><strong>${m.number}</strong><b>${district.buildings[i]}</b><span>${completed(m) ? tierLabel(completed(m)?.tier) : m.reward + " 🐚"}</span></button>`,
    )
    .join("")}</div><button type="button" class="village-life-toggle" data-pause-life aria-pressed="false">Ⅱ Pause village life</button><span class="neighborhood-quay">YOUR DHONI · JETTY</span></div>`;
}
