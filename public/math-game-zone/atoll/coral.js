import { missionTasks } from "./missions.js";
import {coralConstruction} from './coral-construction.js';
export function coralGame(root, api) {
  if(api.mission.skill==='area')return coralConstruction(root,api);
  let selected = null,
    done = new Set(),
    drag = null;
  const types=missionTasks(api.mission).map((q,n)=>({id:"reef"+n,q,icon:["🪸","🪨","🍄"][n]}));
  root.innerHTML =
    '<p class="intro">Match each answer to a reef frame. Drag or tap.</p><div class="reef-grid">' +
    types
      .map(
        (t) =>
          `<button class="frame" data-frame="${t.id}"><span class="reef-icon">${t.icon}</span><strong>${api.questionText(t.q)}</strong>${t.q.visual}<small>Nursery frame</small></button>`,
      )
      .join("") +
    '</div><div class="fragments">' +
    [...types]
      .reverse()
      .map(
        (t) =>
          `<button class="fragment" draggable="true" data-fragment="${t.id}"><span>🪸</span><b>${t.q.answer}</b><br>Answer fragment</button>`,
      )
      .join("") +
    '</div><div class="feedback" role="status">Match three answer fragments to rebuild the reef.</div>';
  const feedback = root.querySelector(".feedback");
  for (const t of types) {
    const hint = document.createElement("button");
    hint.className = "option hint-button";
    hint.textContent = "Hint: frame " + (types.indexOf(t) + 1);
    hint.onclick = () => api.hint(t.q);
    root.append(hint);
  }
  function select(id) {
    selected = id;
    root
      .querySelectorAll(".fragment")
      .forEach((b) =>
        b.classList.toggle("selected", b.dataset.fragment === id),
      );
    feedback.textContent = "Choose the frame with this answer.";
  }
  function match(id) {
    if (!selected || done.has(id)) return;
    const target = types.find((t) => t.id === id),
      source = types.find((t) => t.id === selected);
    if (!api.check(target.q, source.q.answer)) {
      feedback.textContent = target.q.hint;
      api.audio.play(false);
      return;
    }
    done.add(id);
    const f = root.querySelector(`[data-frame="${id}"]`);
    f.classList.add("restored");
    f.querySelector("small").textContent = "Restored ✓";
    root.querySelector(`[data-fragment="${selected}"]`).disabled = true;
    selected = null;
    api.audio.play();
    feedback.textContent = `${done.size} of 3 frames restored.`;
    if (done.size === 3)
      api.win(
        "coral",
        0,
        "Reef mission complete",
        "All three reef frames have the correct answer fragments.",
      );
  }
  root.querySelectorAll(".fragment").forEach((b) => {
    b.onclick = () => select(b.dataset.fragment);
    b.ondragstart = (e) => {
      select(b.dataset.fragment);
      e.dataTransfer.setData("text/plain", b.dataset.fragment);
    };
    b.onpointerdown = (e) => {
      select(b.dataset.fragment);
      drag = { x: e.clientX, y: e.clientY };
    };
  });
  root.querySelectorAll(".frame").forEach((b) => {
    b.onclick = () => match(b.dataset.frame);
    b.ondragover = (e) => e.preventDefault();
    b.ondrop = (e) => {
      e.preventDefault();
      match(b.dataset.frame);
    };
  });
  const up = (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
      const f = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("[data-frame]");
      if (f) match(f.dataset.frame);
    }
    drag = null;
  };
  document.addEventListener("pointerup", up);
  return () => document.removeEventListener("pointerup", up);
}
