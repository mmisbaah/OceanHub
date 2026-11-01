import { islands, purchase } from "./state.js";
import {skillProgress} from './voyage-progress.js';
import {playerControls} from './player-profiles.js';
const items = [
  {
    id: "sail-white",
    name: "Classic lateen",
    type: "sail",
    value: "#fff8df",
    cost: 0,
    icon: "🤍",
  },
  {
    id: "sail-sunset",
    name: "Sunset sail",
    type: "sail",
    value: "#fb923c",
    cost: 25,
    icon: "🌅",
  },
  {
    id: "sail-lagoon",
    name: "Lagoon sail",
    type: "sail",
    value: "#5eead4",
    cost: 35,
    icon: "💎",
  },
  {
    id: "hull-wood",
    name: "Traditional wood",
    type: "hull",
    value: "#9b532e",
    cost: 0,
    icon: "🪵",
  },
  {
    id: "hull-coral",
    name: "Coral hull",
    type: "hull",
    value: "#e87579",
    cost: 30,
    icon: "🪸",
  },
  {
    id: "hull-indigo",
    name: "Midnight hull",
    type: "hull",
    value: "#6457d1",
    cost: 40,
    icon: "🌌",
  },
];
export function marketGame(root, api) {
  const s = api.state;
  let active=true;
  function render() {
    if(!active)return;
    root.innerHTML = `<p class="intro">Welcome to the island market. You have <b>${s.shells} shells</b>. Earn shells at the other islands, then buy and equip a new look. Each first completed mission earns a star; your passport records visited islands.</p><div class="shop-grid">${items
      .map((i) => {
        const owned = s.owned.includes(i.id),
          equipped = s[i.type] === i.value;
        return `<div class="shop-item"><span>${i.icon}</span><strong>${i.name}</strong><button class="primary" data-buy="${i.id}" ${equipped || (!owned && s.shells < i.cost) ? "disabled" : ""}>${equipped ? "Equipped ✓" : owned ? "Equip" : `🐚 ${i.cost} · Unlock`}</button></div>`;
      })
      .join(
        "",
      )}</div><h3>My island passport</h3><div class="passport-grid">${islands.map((i) => `<div class="passport-stamp ${s.completed.includes(i.id) ? "earned" : ""}"><span>${s.completed.includes(i.id) ? i.icon : "🔒"}</span>${i.name}</div>`).join("")}</div>`;
    const projects=Object.values(s.missions||{}).filter(m=>m.project);
    const progress=skillProgress(s);if(progress.length){const details=document.createElement('details');details.className='skill-progress';const summary=document.createElement('summary');summary.textContent=`Learning progress · Grade ${s.grade}`;const note=document.createElement('p');note.textContent='First-pass success records this session’s performance. It does not establish retained understanding. Try a different problem on another visit.';const table=document.createElement('table');table.className='shopping-list';table.innerHTML='<thead><tr><th scope="col">Skill</th><th scope="col">Completed</th><th scope="col">First pass</th><th scope="col">With help</th></tr></thead>';const body=document.createElement('tbody');for(const record of progress){const row=document.createElement('tr');for(const value of [record.label||record.skill,record.completed,record.firstPass,record.withHelp]){const td=document.createElement('td');td.textContent=String(value);row.append(td);}body.append(row);}table.append(body);details.append(summary,note,table);root.append(details);}
    if(projects.length){
      const section=document.createElement('section');section.className='project-passport';
      const h=document.createElement('h3');h.textContent=`My community projects · ${projects.length}`;section.append(h);
      const list=document.createElement('ul');
      for(const {project} of projects){const li=document.createElement('li');const title=document.createElement('strong');title.textContent=project.title;const p=document.createElement('p');p.textContent=`${project.place}: ${project.outcome}`;li.append(title,p);list.append(li);}section.append(list);root.append(section);
    }
    playerControls(root,api.notify);
    root.querySelectorAll("[data-buy]").forEach(
      (b) =>
        (b.onclick = async () => {
          const i = items.find((i) => i.id === b.dataset.buy);
          if (!(await purchase(s, i))) {
            api.notify?.(
              "Purchase could not be completed or saved. Your shells were not charged twice.",
            );
            return;
          }
          api.refresh();
          api.audio.play();
          render();
        }),
    );
  }
  render();
  return () => {active=false;};
}
