import { mountTaskInput } from "./task-input.js";
import { turtleObstacles } from './mission-routes.js';
import { missionTasks } from "./missions.js";
import { isInteractive } from "./controls.js";
export const RESULTS = Object.freeze({
  WAITING: "WAITING",
  PLANNING: 'PLANNING',
  CLEARED: "CLEARED",
  SAVED: "RESULT_SAVED",
  SUCCESS: "RESULT_SUCCESS",
});
export function turtleGame(root, api) {
  const tasks=missionTasks(api.mission);
  let x = 50,
    y = 88,
    saved = 0,
    hits = 0,
    stopped = false,
    last = performance.now(),
    cooldown = 0,
    result = RESULTS.WAITING,
    raf = null;
  let passage='left';
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let calm = api.state.untimed || preference.matches;
  root.innerHTML =
    '<div class="rescue-task"></div><p class="intro">Solve, shade, then guide 3 turtles. Use arrows. ' +
    (calm
      ? "Calm mode: obstacles stay still."
      : "Watch for crabs.") +
    '</p><div class="beach" tabindex="0" role="group" aria-label="Hatchling route. Arrow keys move the turtle."><span class="beach-label">SAFE LAGOON WATERS</span><span class="hatchling" role="img" aria-label="Baby turtle">🐢</span><span class="obstacle">🦀</span><span class="obstacle">🥤</span><span class="obstacle">🦀</span></div><div class="turtle-controls"><button class="option" data-move="left" aria-label="Move hatchling left">←</button><button class="option" data-move="up" aria-label="Move hatchling forward">↑</button><button class="option" data-move="right" aria-label="Move hatchling right">→</button></div><div class="feedback" role="status">0 / 3 hatchlings safe</div>';
  const beach = root.querySelector(".beach"),
    turtle = root.querySelector(".hatchling"),
    obstacles = [...root.querySelectorAll(".obstacle")],
    keys = new Set(),
    feedback = root.querySelector(".feedback");
  function task() {
    result = RESULTS.WAITING;
    keys.clear();
    const q = tasks[saved],
      panel = root.querySelector(".rescue-task");
    panel.innerHTML = `<div class="game-prompt">${api.questionText(q)}</div>${q.visual}<div class="options">${q.choices.map((v, i) => `<button class="option" data-task="${i}">${v}</button>`).join("")}</div>`;
    api.hintButton(q, panel);
    const clearRoute=()=>{
      result=RESULTS.PLANNING;panel.innerHTML='<p class="game-prompt">Plan a shaded passage before guiding this hatchling.</p><p class="intro">Choose a protected side away from the central obstacles.</p>';
      for(const side of ['left','right']){const b=document.createElement('button');b.type='button';b.className='option';b.textContent=`Place shade on the ${side}`;b.dataset.shade=side;b.onclick=()=>{passage=side;result=RESULTS.CLEARED;beach.dataset.passage=side;panel.innerHTML=`<p class="intro">The ${side} passage is shaded. Guide the hatchling into that protected lane, then to the water.</p>`;api.audio.play();queueMicrotask(()=>beach.focus());};panel.append(b);}
    };
    mountTaskInput(panel,q,api,clearRoute);
    panel.querySelectorAll("[data-task]").forEach(
      (b) =>
        (b.onclick = () => {
          if (api.check(q, q.choices[Number(b.dataset.task)])) {
            clearRoute();
          }
        }),
    );
  }
  function tick(now) {
    if (stopped) return;
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (
      result === RESULTS.CLEARED &&
      !document.hidden &&
      !root.querySelector(".worked-feedback")
    ) {
      if (keys.has("ArrowLeft")) x -= dt * 35;
      if (keys.has("ArrowRight")) x += dt * 35;
      if (keys.has("ArrowUp")) y -= dt * 26;
    }
    x = Math.max(3, Math.min(97, x));
    const t = calm ? 0 : now;
    const obs=turtleObstacles(api.mission,t,calm);
    obs.forEach((o, i) => {
      obstacles[i].style.left = o.x + "%";
      obstacles[i].style.top = o.y + "%";
      if (
        result === RESULTS.CLEARED &&
        now > cooldown &&
        Math.abs(x - o.x) < 8 &&
        Math.abs(y - o.y) < 7
      ) {
        x = 50;
        y = 88;
        hits++;
        cooldown = now + 900;
        api.audio.play(false);
        feedback.textContent = `Try a clearer path. ${saved}/3 safe · ${hits} bumps`;
      }
    });
    if (result === RESULTS.CLEARED && y < 22) {
      if(passage==='left'?x>17:x<83){y=23;feedback.textContent=`Reach the protected ${passage} lane before entering the water.`;return;}
      result = RESULTS.SAVED;
      saved++;
      x = 50;
      y = 88;
      keys.clear();
      api.audio.play();
      if (saved === 3) {
        result = RESULTS.SUCCESS;
        stopped = true;
        api.win(
          "turtle",
          0,
          "Hatchling guardian",
          "Three baby turtles reached the lagoon safely.",
        );
        return;
      }
      feedback.textContent = `${saved}/3 hatchlings safe. Solve the next rescue task.`;
      task();
      queueMicrotask(() => {
        const prompt = root.querySelector(".game-prompt");
        if (prompt) {
          prompt.tabIndex = -1;
          prompt.focus();
        }
      });
    }
    turtle.style.left = x + "%";
    turtle.style.top = y + "%";
    turtle.setAttribute(
      "aria-label",
      `Hatchling ${saved + 1}, ${Math.round(100 - y)} percent toward water`,
    );
  }
  function frame(now) {
    raf = null;
    if (stopped || document.hidden) return;
    tick(now);
    if (!calm && !stopped) raf = requestAnimationFrame(frame);
  }
  function schedule() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    keys.clear();
    last = performance.now();
    if (!document.hidden) {
      tick(last);
      if (!calm && !stopped) raf = requestAnimationFrame(frame);
    }
  }
  function move(direction) {
    if (result !== RESULTS.CLEARED || root.querySelector(".worked-feedback"))
      return;
    if (direction === "left") x = Math.max(3, x - 9);
    if (direction === "right") x = Math.min(97, x + 9);
    if (direction === "up") y = Math.max(10, y - 8);
    tick(performance.now());
  }
  root
    .querySelectorAll("[data-move]")
    .forEach((b) => (b.onclick = () => move(b.dataset.move)));
  beach.addEventListener("keydown", (e) => {
    if (isInteractive(e.target) || document.activeElement !== beach) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      if (calm)
        move({ ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up" }[e.key]);
      else keys.add(e.key);
    }
  });
  beach.addEventListener("keyup", (e) => keys.delete(e.key));
  beach.addEventListener("blur", () => keys.clear());
  const blur = () => keys.clear();
  addEventListener("blur", blur);
  const motionChange = () => {
    calm = api.state.untimed || preference.matches;
    schedule();
  };
  preference.addEventListener("change", motionChange);
  document.addEventListener("visibilitychange", schedule);
  task();
  schedule();
  return () => {
    stopped = true;
    if (raf) cancelAnimationFrame(raf);
    removeEventListener("blur", blur);
    document.removeEventListener("visibilitychange", schedule);
    preference.removeEventListener("change", motionChange);
  };
}
