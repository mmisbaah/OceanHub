import { mountTaskInput } from "./task-input.js";
import { missionTasks } from "./missions.js";
import {shoppingGame} from './shopping-game.js';
export function marketMission(root, api) {
  if(api.mission.number===1)return shoppingGame(root,api);
  const tasks=missionTasks(api.mission);
  let round = 0;
  function render() {
    const q = tasks[round];
    root.innerHTML = `<p class="intro">Market mission ${api.mission.number} · Grade ${api.mission.grade}. Complete four transactions. All amounts are in Maldivian rufiyaa.</p><div class="market-scene">🥥 🧺 🐚 🪙</div><div class="game-prompt">${api.questionText(q)}</div>${q.visual}<div class="options">${q.choices.map((c, i) => `<button class="option" data-pick="${i}">${c}</button>`).join("")}</div><div class="feedback" role="status">Transaction ${round + 1} of 4</div>`;
    api.hintButton(q, root);
    const advance=()=>{api.audio.play();round++;if(round===4)api.win('market',0,'Order ready',api.mission.brief.outcome);else render();};
    if(mountTaskInput(root,q,api,advance))return;
    root.querySelectorAll("[data-pick]").forEach(
      (b) =>
        (b.onclick = () => {
          if (api.check(q, q.choices[Number(b.dataset.pick)])) {
            api.audio.play();
            round++;
            if (round === 4)
              api.win(
                "market",
                0,
                "Market mission complete",
                "All four transactions are correct.",
              );
            else render();
          } else {
            api.audio.play(false);
            root.querySelector(".feedback").textContent = q.hint;
          }
        }),
    );
  }
  render();
  return () => {};
}
