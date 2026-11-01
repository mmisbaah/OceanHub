import {missionTasks} from './missions.js';
export function bubbleCollection(root,api){
  const tasks=missionTasks(api.mission);let round=0,caught=0,active=true;
  function render(){if(!active)return;const q=tasks[round];root.replaceChildren();root.dataset.bubbleCollect='true';
    const prompt=document.createElement('div');prompt.className='game-prompt';prompt.textContent=api.questionText(q);
    const info=document.createElement('p');info.className='intro';info.textContent='Catch the right number of fish.';
    const tray=document.createElement('div');tray.className='fish-collection';tray.setAttribute('role','status');
    const paint=()=>{tray.replaceChildren();const label=document.createElement('strong');label.textContent=`Your collection: ${caught} fish`;tray.append(label);for(let i=0;i<caught;i++){const fish=document.createElementNS('http://www.w3.org/2000/svg','svg');fish.setAttribute('viewBox','0 0 50 30');fish.setAttribute('aria-hidden','true');fish.innerHTML='<path d="M10 15Q25-4 45 15Q25 34 10 15L1 4V26Z" fill="#81c3c2"/><circle cx="35" cy="12" r="2" fill="#204b5a"/>';tray.append(fish);}};
    const add=document.createElement('button');add.type='button';add.className='primary';add.textContent='Catch one fish';add.dataset.catchFish='true';add.onclick=()=>{if(caught<30){caught++;paint();}};
    const remove=document.createElement('button');remove.type='button';remove.className='option';remove.textContent='Release one fish';remove.onclick=()=>{caught=Math.max(0,caught-1);paint();};
    const check=document.createElement('button');check.type='button';check.className='primary';check.textContent='Check my collection';check.onclick=()=>{if(api.check(q,caught)){round++;caught=0;if(round===tasks.length)api.win('bubble',0,'Collection complete',api.mission.brief.outcome);else render();}};
    const progress=document.createElement('p');progress.className='intro';progress.textContent=`Collection ${round+1} of ${tasks.length}`;root.append(prompt,info,tray,add,remove,check,progress);api.hintButton(q,root);paint();
  }render();return()=>{active=false;};
}
