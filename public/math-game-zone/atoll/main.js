import { Assessment, tierLabel, focusView, showWorked } from "./assessment.js";
import {scoreAnswer,diagnose} from './task-model.js';
import { mountNeighborhoodLife } from "./neighborhood-life.js";
import {nextVoyage,islandGuides} from './voyage-progress.js';
import {parallelPractice} from './parallel-practice.js';
import {explorationOcean} from './exploration-ocean.js';
import {neighborhoodCamera} from './neighborhood-camera.js';
import {fitMission} from './mission-layout.js';
import { Lifecycle, STATES } from "./lifecycle.js";
import { paintIsland } from "./island-art.js";
import {
  missionGroups,
  groupPanelMarkup,
  islandMapMarkup,
} from "./island-map.js";
import { missions, questionFor, recordMission, recordInterrupted } from "./missions.js";
import { marketMission } from "./market-missions.js";
import { islandDetails } from "./landmarks.js";
import { islands, load, save, watchState } from "./state.js";
import { Audio } from "./audio.js";
import { World } from "./world.js";
import { controls } from "./controls.js";
import { bubbleGame } from "./bubble.js";
import { coralGame } from "./coral.js";
import { marketGame } from "./market.js";
import { treasureGame } from "./treasure.js";
import { turtleGame } from "./turtle.js";
const state = load(),
  audio = new Audio(state),
  $ = (s) => document.querySelector(s),
  overlay = $("#overlay"),
  content = $("#game-content");
explorationOcean(overlay);
let opener = null,
  currentBoard = null,
  storageFailed = false,continueButton=null;
const lifecycle = new Lifecycle((mode) => (document.body.dataset.mode = mode));
const focusSoon = () => queueMicrotask(() => focusView(content));
let near = null,
  cleanup = () => {},
  docking = false;
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $("#toast").classList.remove("show"), 3000);
}
function persist() {
  const ok = save(state);
  storageFailed = !ok;
  if (!ok)
    toast(
      "Progress could not be saved. Keep this tab open; browser storage may be full.",
    );
  return ok;
}
function refresh() {
  if(continueButton){const recommendation=nextVoyage(state);continueButton.title=`${recommendation.reason} ${recommendation.mission.title}`;}
  document
    .querySelectorAll("[data-grade]")
    .forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.grade) === (state.grade || 1)),
      ),
    );
  $("#assist").setAttribute("aria-pressed", String(state.untimed));
  $("#assist").setAttribute(
    "aria-label",
    "Calm mode: stationary bubbles and untimed turtle rescue",
  );
  $("#sound").setAttribute("aria-label", "Sound effects");
  $("#boost").setAttribute("aria-label", "Speed boost");
  $("#travel").setAttribute("aria-label", "Open quick-travel map");
  $("#shells").textContent = state.shells;
  $("#stars").textContent = state.stars;
  $("#sound").setAttribute("aria-pressed", String(!state.muted));
  $("#sound").innerHTML = `${state.muted ? "🔇" : "🔊"} <span>Sound</span>`;
  document.querySelectorAll(".station .stamp").forEach((e) => e.remove());
  for (const id of state.completed) {
    const b = document.querySelector(`[data-island="${id}"]`);
    if (b) {
      const span = document.createElement("span");
      span.className = "stamp";
      span.textContent = "✓";
      b.append(span);
    }
  }
}
const world = new World(
  $("#ocean"),
  state,
  (i) => {
    near = i;
    $("#dock").hidden = !i;
    if (i)
      $("#dock").textContent = `⚓ Dock · ${i.name}`;
  },
  (text) => ($("#goal").textContent = text),
);
const stations = $("#stations");
for (const i of islands) {
  const b = document.createElement("button");
  b.className = "station";
  b.style.cssText = `left:${i.x * 100}%;top:${i.y * 100}%;--color:${i.color}`;
  b.dataset.island = i.id;
  b.setAttribute("aria-label", `Explore ${i.name}`);
  b.title = islandDetails[i.id];
  b.innerHTML = `<span class="badge">${i.icon}</span><span class="label">${i.name}</span>`;
  b.onclick = () => {
    open(`${i.icon} ${i.name}`);
    missionBoard(i);
    audio.play();
  };
  stations.append(b);
}
function finishAttempt() {
  if (api.mission && api.assessment && !api.assessment.finished) {
    api.assessment.finished = true;
    recordInterrupted(state, api.mission, api.assessment.metrics());
    persist();
  }
}
function open(title) {
  if (!overlay.open) opener = document.activeElement;
  lifecycle.move(STATES.DIALOG_OPEN);
  cleanup();
  world.paused = true;
  world.keys.clear();
  world.stick = { x: 0, y: 0 };
  $("#modal-title").textContent = title;
  content.innerHTML = "";
  if (!overlay.open) overlay.showModal();
  focusSoon();
}
function close() {
  globalThis.speechSynthesis?.cancel();
  finishAttempt();
  lifecycle.move(STATES.IDLE);
  api.mission = null;
  cleanup();
  cleanup = () => {};
  overlay.close();
  overlay.classList.remove("island-expanded");
  overlay.classList.remove('mission-playing');
  world.paused = false;
  world.persist();
  $("#goal").textContent = "Choose your next island adventure.";
  $("#stations").style.transform = "";
  $("#ocean").style.transform = "";
  docking = false;
  if (opener?.isConnected) opener.focus({ preventScroll: true });
  else $("#ocean").focus();
}
const api = {
  state,
  audio,
  refresh,
  notify: toast,
  assessment: null,
  check(q, value) {
    if (content.querySelector(".worked-feedback")) return false;
    const correct = scoreAnswer(q,value);
    api.assessment.answer(q.id, correct);
    if (!correct) {
      audio.play(false);
      api.help(q,diagnose(q,value));
    } else focusSoon();
    return correct;
  },
  hint(q) {
    if (content.querySelector(".worked-feedback")) return;
    api.assessment.hint();
    api.help(q);
  },
  help(q,message){
    const parallel=parallelPractice(q,api.mission.grade);
    showWorked(content.querySelector(".mission-stage")||content,q,{message,parallel,onHint:()=>api.assessment.hint(),onTransfer:(task,correct)=>api.assessment.answer(task.id+':transfer',correct)});
  },
  questionText:q=>q.shortText||q.rawText||q.text,
  hintButton(q, host) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option hint-button";
    b.textContent = "💡 Show me a hint";
    b.onclick = () => api.hint(q);
    host.append(b);
  },
  win(id, shells, title, message) {
    cleanup();
    cleanup = () => {};
    const mission = api.mission;
    if (!mission || mission.game !== id) return;
    api.assessment.finished = true;
    const metrics = api.assessment.metrics();
    const first = recordMission(state, mission, metrics);
    persist();
    refresh();
    audio.play();
    content.innerHTML = `<div class="result"><div class="big">${first ? "🏅" : "🐚"}</div><h2>Mission ${mission.number}: ${tierLabel(state.missions[mission.id].lastAttempt ? (metrics.firstAttemptCorrect && metrics.hintsUsed === 0 ? "mastered" : "help") : "completed")}</h2><p>Grade ${mission.grade} · ${mission.title}</p><p>${mission.brief?.outcome || message}</p>${storageFailed ? '<p class="storage-warning" role="alert">This result could not be saved. Keep this tab open and free browser storage before leaving.</p>' : ""}<p class="mastery-note">This is a first-pass result. A different problem on another visit checks retained understanding.</p><p>Answer attempts: ${metrics.attemptsCount} · Hints: ${metrics.hintsUsed}</p><p>+${mission.reward} shells ${first ? "· +1 mission star" : ""}</p>${mission.number < 20 ? '<button class="primary" id="next-mission">Next mission →</button>' : ""}<button class="option" id="mission-list">All missions</button><button class="option" id="return-lagoon">Return to lagoon</button></div>`;
    focusSoon();
    cleanup=fitMission(overlay,content);
    $("#return-lagoon").onclick = close;
    $("#mission-list").onclick = () =>
      missionBoard(islands.find((i) => i.id === id));
    if ($("#next-mission"))
      $("#next-mission").onclick = () =>
        launchMission(
          islands.find((i) => i.id === id),
          missions(id, mission.grade)[mission.number],
        );
  },
};
function missionBoard(island) {
  globalThis.speechSynthesis?.cancel();
  overlay.classList.remove('mission-playing');
  audio.identity={game:island.id,grade:state.grade,number:1};
  finishAttempt();
  lifecycle.move(STATES.DIALOG_OPEN);
  cleanup();
  cleanup = () => {};
  api.mission = null;
  const grade = state.grade || 1,
    list = missions(island.id, grade),
    done = list.filter((m) => state.missions?.[m.id]).length;
  currentBoard = { island, grade };
  overlay.classList.add("island-expanded");
  $("#modal-title").textContent = `${island.icon} ${island.name} · Missions`;
  content.innerHTML = `<div class="mission-settings"><span class="selected-grade">Grade ${grade}</span><button class="change-grade option" id="change-grade">Grades</button><strong>${done} / 20 completed</strong></div>${island.id === "market" ? '<button class="primary" id="open-shop">🐚 Open sail & hull shop</button>' : ""}${islandMapMarkup(island, list, (m) => state.missions?.[m.id]?.completed, state)}`;
  const sail = document.createElement("button");
  sail.className = "option sail-island";
  sail.textContent = "⛵ Sail to this harbor";
  sail.onclick = () => {
    close();
    world.sail(island);
  };
  content.append(sail);
  $("#change-grade").onclick = close;
  paintIsland(content.querySelector(".detailed-island"), island.id, true);
  focusSoon();
  content.querySelectorAll("[data-area]").forEach(
    (button) =>
      (button.onclick = () => {
        cleanup();
        const group = missionGroups(island.id)[Number(button.dataset.area) - 1],
          panel = content.querySelector(".island-group-panel");
        panel.hidden = false;
        panel.innerHTML = groupPanelMarkup(
          group,
          list,
          (m) => state.missions?.[m.id],
          state,
        );
        const stopLife=mountNeighborhoodLife(panel,{calm:state.untimed});
        const stopCamera=neighborhoodCamera(panel.querySelector('.neighborhood-map'));
        cleanup=()=>{stopLife();stopCamera();};
        content.querySelector(".mission-island").hidden = true;
        content.querySelector(".island-map-heading").hidden = true;
        content
          .querySelectorAll("[data-area]")
          .forEach((b) => b.classList.toggle("area-active", b === button));
        panel
          .querySelectorAll("[data-mission]")
          .forEach(
            (b) =>
              (b.onclick = () =>
                launchMission(island, list[Number(b.dataset.mission) - 1])),
          );
        panel.querySelector("[data-close-group]").onclick = () => {
          cleanup();
          cleanup = () => {};
          panel.hidden = true;
          content.querySelector(".mission-island").hidden = false;
          content.querySelector(".island-map-heading").hidden = false;
          button.focus();
        };
        focusView(panel);
      }),
  );
  if ($("#open-shop"))
    $("#open-shop").onclick = () => {
      cleanup();
      overlay.classList.remove("island-expanded");
      cleanup = marketGame(content, api);
      const back = document.createElement("button");
      back.className = "option";
      back.textContent = "← Market missions";
      back.onclick = () => missionBoard(island);
      content.prepend(back);
    };
}
function launchMission(island, mission) {
  globalThis.speechSynthesis?.cancel();
  overlay.classList.add('mission-playing');
  audio.identity={game:island.id,grade:mission.grade,number:mission.number};
  finishAttempt();
  lifecycle.move(STATES.IN_GAME);
  api.assessment = new Assessment();
  overlay.classList.remove("island-expanded");
  cleanup();
  cleanup = () => {};
  api.mission = mission;
  $("#modal-title").textContent =
    `${island.icon} ${island.name} · G${mission.grade} · Mission ${mission.number}/20`;
  const games = {
    bubble: bubbleGame,
    coral: coralGame,
    market: marketMission,
    treasure: treasureGame,
    turtle: turtleGame,
  };
  content.replaceChildren();
  const gameBody=document.createElement("div");gameBody.className="game-body";
  const back = document.createElement("button");
  back.className = "mission-back option";
  back.textContent = "← All missions";
  back.onclick = () => missionBoard(island);
  const briefing=document.createElement('p');briefing.className='mission-brief';briefing.textContent=`${mission.brief.place}: ${mission.brief.need}.`;
  const guide=document.createElement('p');guide.className='local-guide';guide.textContent=`${islandGuides[island.id].name}, ${islandGuides[island.id].role}: ${islandGuides[island.id].greeting}`;
  const details=document.createElement('details');details.className='mission-story';const summary=document.createElement('summary');summary.textContent='Story';const story=document.createElement('p');story.textContent=mission.brief.objective;details.append(summary,story);
  const read=document.createElement('button');read.type='button';read.className='option';read.textContent='🔊 Listen';read.setAttribute('aria-label','Read the instructions');read.onclick=()=>{if(!globalThis.speechSynthesis){toast('Read-aloud is not available in this browser.');return;}speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(`${mission.title}. ${briefing.textContent} ${content.querySelector('.game-prompt')?.textContent||''}`));};
  details.append(guide);const supports=document.createElement("div");supports.className="mission-supports";supports.append(details,read);
  content.append(back,supports,gameBody);
  const stopGame=games[island.id](gameBody,api);
  const stopLayout=fitMission(overlay,content);
  cleanup=()=>{stopGame?.();stopLayout();};
  content.scrollTop = 0;
  overlay.scrollTop = 0;
  focusSoon();
}
function dock() {
  if (!near || overlay.open || docking) return;
  const i = near;
  docking = true;
  lifecycle.move(STATES.DOCKING);
  world.auto = null;
  world.boat.speed = 0;
  world.paused = true;
  world.persist();
  audio.play();
  const origin = `${i.x * 100}% ${i.y * 100}%`;
  for (const el of [$("#ocean"), $("#stations")]) {
    el.style.transformOrigin = origin;
    el.style.transition = "transform .55s ease";
    el.style.transform = "scale(1.16)";
  }
  lifecycle.schedule(
    STATES.DIALOG_OPEN,
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
    () => {
      open(`${i.icon} ${i.name}`);
      missionBoard(i);
    },
  );
}
world.onMode = (mode) => {
  if (!overlay.open && lifecycle.state !== STATES.DOCKING)
    lifecycle.move(STATES[mode]);
};
watchState(state, () => {
  refresh();
  if (
    !overlay.open ||
    api.mission ||
    !currentBoard ||
    !content.querySelector(".mission-island")
  )
    return;
  const list = missions(currentBoard.island.id, currentBoard.grade);
  content.querySelector(".mission-settings strong").textContent =
    list.filter((m) => state.missions[m.id]).length + " / 20 completed";
  content.querySelectorAll("[data-area]").forEach((button) => {
    const group = missionGroups(currentBoard.island.id)[
        Number(button.dataset.area) - 1
      ],
      done = list
        .slice(group.start - 1, group.end)
        .filter((m) => state.missions[m.id]).length;
    button.classList.toggle("location-complete", done === 5);
    button.querySelector("small").textContent =
      "Missions " + group.start + "–" + group.end + " · " + done + "/5 ✓";
  });
  content.querySelectorAll("[data-mission]").forEach((button) => {
    const m = list[Number(button.dataset.mission) - 1],
      entry = state.missions[m.id];
    button.classList.toggle("complete", !!entry);
    button.querySelector("span").textContent = entry
      ? tierLabel(entry.tier)
      : m.reward + " 🐚";
    button.setAttribute("aria-label", `Mission ${m.number}: ${m.title}${entry ? ". " + tierLabel(entry.tier) : ""}`);
  });
});

document.addEventListener("visibilitychange", () => {
  lifecycle.cancel();
  world.keys.clear();
  world.stick = { x: 0, y: 0 };
  if (lifecycle.state === STATES.DOCKING) {
    lifecycle.move(STATES.IDLE);
    docking = false;
    world.paused = false;
    for (const element of [$("#ocean"), $("#stations")])
      element.style.transform = "";
  }
});
controls(world, $("#ocean"), $("#joystick"), dock);
$("#dock").onclick = dock;
$("#close").onclick = close;
overlay.addEventListener("cancel", (e) => {
  e.preventDefault();
  close();
});
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) {
    const r = overlay.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
});
$("#assist").onclick = () => {
  state.untimed = !state.untimed;
  save(state);
  refresh();
  toast(
    state.untimed
      ? "Calm mode on: stationary bubbles and untimed turtle routes."
      : "Calm mode off.",
  );
};
$("#sound").onclick = () => {
  state.muted = !state.muted;
  save(state);
  refresh();
  audio.play();
};
$("#boost").onclick = () => {
  if (world.paused) return;
  if (world.boost()) toast("Speed boost! Three seconds of extra thrust.");
  else toast("Boost is recharging.");
};
setInterval(() => {
  const remaining = Math.max(
    0,
    Math.ceil((world.cooldown - performance.now()) / 1000),
  );
  $("#boost").innerHTML = remaining
    ? `⏳ <span>${remaining}s</span>`
    : "⚡ <span>Boost</span>";
  $("#boost").disabled = remaining > 0;
}, 250);
$("#travel").onclick = () => {
  open("🧭 Quick-travel chart");
  content.innerHTML =
    '<p class="intro">Choose a harbor to engage autopilot. Your dhoni will sail there; dock on arrival.</p><div class="travel-list">' +
    islands
      .map(
        (i) =>
          `<button class="option" data-route="${i.id}"><b>${i.icon}</b><span>${i.name}<small>${i.goal}</small></span></button>`,
      )
      .join("") +
    '</div><p><a class="practice-link" href="practice.html">Open Grades 1–5 math practice →</a></p>';
  content.querySelectorAll("[data-route]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = islands.find((i) => i.id === b.dataset.route);
        close();
        world.sail(i);
      }),
  );
};
$("#passport").onclick = () => {
  open("🛂 My island passport");
  cleanup = marketGame(content, api);
};
$("#home-grade").onclick = (e) => {
  const button = e.target.closest("[data-grade]");
  if (!button) return;
  state.grade = Number(button.dataset.grade);
  save(state);
  refresh();
  toast("Grade " + state.grade + " selected for every island.");
};
addEventListener("pagehide", () => {
  finishAttempt();
  lifecycle.cancel();
  world.persist();
});
continueButton=document.createElement('button');continueButton.type='button';continueButton.id='continue-voyage';continueButton.className='primary';continueButton.textContent='Continue my voyage';continueButton.onclick=()=>{const recommendation=nextVoyage(state),m=recommendation.mission,island=islands.find(i=>i.id===m.game);open(`${island.icon} ${island.name}`);launchMission(island,m);toast(recommendation.reason);};document.body.append(continueButton);
refresh();
if (!save(state))
  toast("Storage unavailable: progress lasts for this visit only.");
