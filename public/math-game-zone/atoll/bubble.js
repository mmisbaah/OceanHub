import { missionTasks } from "./missions.js";
import {bubbleCollection} from './bubble-collection.js';
export function bubbleGame(root, api) {
  if(api.mission.skill==='count')return bubbleCollection(root,api);
  const tasks=missionTasks(api.mission);
  let hits = 0,
    interval,
    finished = false,
    current;
  root.innerHTML =
    '<p class="intro">Pop the answer · 5 catches</p><div class="game-prompt"></div><div class="progress-line"><div></div></div><div class="arena" aria-label="Rising number bubbles"></div><div class="feedback" role="status"></div>';
  const arena = root.querySelector(".arena"),
    prompt = root.querySelector(".game-prompt"),
    feedback = root.querySelector(".feedback");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let calm = api.state.untimed || preference.matches;
  arena.classList.toggle("stationary-bubbles", calm);
  function next() {
    arena.innerHTML = "";
    current = tasks[hits];
    prompt.textContent = api.questionText(current);
    root.querySelector(".question-support")?.remove();
    const support = document.createElement("div");
    support.className = "question-support";
    support.innerHTML = current.visual;
    prompt.after(support);
    api.hintButton(current, support);
    root.querySelector(".progress-line div").style.width = hits * 20 + "%";
    spawn();
  }
  function spawn() {
    if (finished||root.closest('#game-content')?.querySelector('.worked-feedback')) return;
    const values = current.choices;
    values.forEach((n, i) => {
      const button = document.createElement("button");
      button.className = "bubble";
      button.textContent = n;
      button.setAttribute("aria-label", `Pop ${n}`);
      button.style.left = 5 + i * 23 + "%";
      button.style.animationDelay = i * 0.55 + "s";
      button.onclick = () => {
        if (api.check(current, n)) {
          hits++;
          api.audio.play();
          if (hits === 5) {
            finished = true;
            clearInterval(interval);
            api.win(
              "bubble",
              25,
              "Bubble Bay explorer",
              "Five clever catches! Your shells are ready at the market.",
            );
          } else {
            feedback.textContent = `Great catch! ${hits}/5`;
            next();
          }
        } else {
          api.audio.play(false);
          // Keep alternatives available after the worked explanation.
          feedback.textContent = current.hint;
        }
      };
      if (!calm) button.addEventListener("animationend", () => button.remove());
      arena.append(button);
    });
  }
  const motionChange = () => {
    calm = api.state.untimed || preference.matches;
    arena.classList.toggle("stationary-bubbles", calm);
    arena.replaceChildren();
    spawn();
  };
  preference.addEventListener("change", motionChange);
  next();
  interval = setInterval(() => {
    if (!arena.children.length) spawn();
  }, 1000);
  return () => {
    finished = true;
    preference.removeEventListener("change", motionChange);
    clearInterval(interval);
  };
}
