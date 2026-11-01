import {missionTasks} from './missions.js';
export function coralConstruction(root,api){
  const tasks=missionTasks(api.mission);let round=0,active=true;
  function render(){if(!active)return;const q=tasks[round],numbers=(q.rawText.match(/\d+(?:\.\d+)?/g)||[]).map(Number),width=numbers[0],height=numbers[1];const selected=new Set();
    root.replaceChildren();root.dataset.coralBuild='true';const prompt=document.createElement('div');prompt.className='game-prompt';prompt.textContent=api.questionText(q);
    const guide=document.createElement('p');guide.className='intro';guide.textContent='Restore the measured rectangle with one-square-metre reef tiles. Select tiles with touch, a mouse, or Enter/Space.';
    const board=document.createElement('div');board.className='reef-construction';board.style.setProperty('--columns',Math.min(width,20));board.setAttribute('role','group');board.setAttribute('aria-label',`Reef rectangle ${width} metres by ${height} metres`);
    const status=document.createElement('p');status.setAttribute('role','status');const paint=()=>{status.textContent=`${selected.size} square metres restored.`;};
    // Mission area dimensions are small integer rectangles; no fractional unit cells.
    for(let i=0;i<width*height;i++){const tile=document.createElement('button');tile.type='button';tile.className='reef-tile';tile.setAttribute('aria-label',`Restore reef tile ${i+1}`);tile.setAttribute('aria-pressed','false');tile.onclick=()=>{if(selected.has(i))selected.delete(i);else selected.add(i);tile.setAttribute('aria-pressed',String(selected.has(i)));tile.textContent=selected.has(i)?'✦':'';paint();};board.append(tile);}
    const row=document.createElement('button');row.type='button';row.className='option';row.textContent=`Restore the next row · ${width} square metres`;row.onclick=()=>{for(let y=0;y<height;y++){const start=y*width;if(Array.from({length:width},(_,x)=>start+x).every(i=>selected.has(i)))continue;for(let x=0;x<width;x++){const i=start+x;selected.add(i);board.children[i].setAttribute('aria-pressed','true');board.children[i].textContent='✦';}break;}paint();};
    const check=document.createElement('button');check.type='button';check.className='primary';check.textContent='Check the reef area';check.onclick=()=>{if(api.check(q,selected.size)){round++;if(round===tasks.length)api.win('coral',0,'Reef restored',api.mission.brief.outcome);else render();}};
    root.append(prompt,guide,row,status,check,board);api.hintButton(q,root);paint();
  }render();return()=>{active=false;};
}
