import { mountTaskInput } from "./task-input.js";
import { treasureRoute } from './mission-routes.js';
import { missionTasks } from "./missions.js";
export function treasureGame(root, api) {
  let step = 0;
  const puzzles = missionTasks(api.mission);
  const path = treasureRoute(api.mission);
  let choosing=false;
  function chooseRoute(){
    choosing=true;const from=path[step],to=path[step+1],direction=to%4>from%4?'east':to%4<from%4?'west':to>from?'south':'north';
    root.querySelector('.options,.task-workbench')?.remove();root.querySelector('.feedback').textContent=`Your calculation is checked. Choose the next tile: one step ${direction}.`;
    root.querySelectorAll('.tile').forEach((tile,i)=>{const x=i%4,y=Math.floor(i/4);if(Math.abs(x-from%4)+Math.abs(y-Math.floor(from/4))!==1)return;const b=document.createElement('button');b.type='button';b.className='route-choice';b.dataset.routeChoice=String(i);b.textContent='Sail here';b.setAttribute('aria-label',`Sail to row ${y+1}, column ${x+1}`);b.onclick=()=>{if(!choosing)return;if(i!==to){root.querySelector('.feedback').textContent=`That does not match the bearing. Choose the tile ${direction} of your boat.`;return;}choosing=false;step++;if(step===4)api.win('treasure',0,'Voyage complete',api.mission.brief.outcome);else render();};tile.append(b);});
    root.querySelector('.route-choice')?.focus();
  }
  function render() {
    const p = puzzles[step];
    root.innerHTML =
      '<p class="intro">Solve the clue, then sail one tile.</p><div class="logic-grid">' +
      Array.from(
        { length: 16 },
        (_, i) =>
          `<div class="tile ${path.slice(0, step + 1).includes(i) ? "visited" : ""} ${i === path[step] ? "current" : ""}">${i === path[step] ? "⛵" : i === path.at(-1) ? "🧰" : "🌊"}</div>`,
      ).join("") +
      `</div><div class="game-prompt">${api.questionText(p)}</div>${p.visual}<div class="options">${p.choices.map((n) => `<button class="option" data-answer="${n}">${n}</button>`).join("")}</div><div class="feedback" role="status">Clue ${step + 1} of 4</div>`;
    api.hintButton(p, root);
    const advance=()=>{api.audio.play();chooseRoute();};
    if(mountTaskInput(root,p,api,advance))return;
    root.querySelectorAll("[data-answer]").forEach(
      (b) =>
        (b.onclick = () => {
          if (api.check(p, Number(b.dataset.answer))) {
            api.audio.play();
            chooseRoute();
          } else {
            api.audio.play(false);
            root.querySelector(".feedback").textContent = p.hint;
          }
        }),
    );
  }
  render();
  return () => {};
}
