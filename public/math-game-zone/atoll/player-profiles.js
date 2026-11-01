const ROOT='math-lagoon:v2:',REGISTRY='math-lagoon:players';
const parse=(s,f)=>{try{return JSON.parse(s)||f;}catch{return f;}};
export function currentPlayer(){try{const id=sessionStorage.getItem('math-lagoon:active-player');return id&&/^[a-zA-Z0-9-]{1,64}$/.test(id)?id:'default';}catch{return 'default';}}
export function playerStore(id=currentPlayer()){return id==='default'?ROOT:`${ROOT}profile:${id}:`;}
export function players(){try{return [{id:'default',name:'Original player'},...Object.entries(parse(localStorage.getItem(REGISTRY),{})).map(([id,name])=>({id,name:String(name).slice(0,40)}))];}catch{return [{id:'default',name:'Original player'}];}}
export function createPlayer(name){const id=crypto.randomUUID();const names=parse(localStorage.getItem(REGISTRY),{});names[id]=String(name||'New player').trim().slice(0,40)||'New player';localStorage.setItem(REGISTRY,JSON.stringify(names));return id;}
export function selectPlayer(id){if(!players().some(p=>p.id===id))throw new Error('Unknown player');sessionStorage.setItem('math-lagoon:active-player',id);}
export function exportProgress(){const prefix=playerStore(),entries={};for(let n=0;n<localStorage.length;n++){const key=localStorage.key(n);if(key?.startsWith(prefix)){const suffix=key.slice(prefix.length);if(suffix==='base'||suffix.startsWith('event:')||suffix.startsWith('setting:'))entries[suffix]=localStorage.getItem(key);}}return {format:'math-lagoon-player',version:1,entries};}
export function importProgress(data){
  if(data?.format!=='math-lagoon-player'||data.version!==1||!data.entries||typeof data.entries!=='object'||Array.isArray(data.entries))throw new Error('Choose a Math Lagoon progress file.');
  const entries=Object.entries(data.entries);if(entries.length>30000)throw new Error('This progress file is too large.');
  for(const [key,value] of entries){if(!/^(base|event:[a-zA-Z0-9-]+|setting:(grade|sail|hull|muted|untimed))$/.test(key)||typeof value!=='string')throw new Error('The progress file has an invalid entry.');const record=JSON.parse(value);if(!record||typeof record!=='object')throw new Error('The progress file has invalid data.');}
  const id=crypto.randomUUID(),prefix=playerStore(id),written=[];
  try{for(const [key,value] of entries){localStorage.setItem(prefix+key,value);written.push(prefix+key);}const names=parse(localStorage.getItem(REGISTRY),{});names[id]='Imported player';localStorage.setItem(REGISTRY,JSON.stringify(names));}
  catch(error){written.forEach(key=>localStorage.removeItem(key));throw error;}
  return id;
}
export function playerControls(root,notify){
  const section=document.createElement('section');section.className='player-controls';const h=document.createElement('h3');h.textContent='Players and progress files';const note=document.createElement('p');note.textContent='Each player has separate progress on this browser. Import creates a new player and keeps existing saves.';
  const label=document.createElement('label');label.textContent='Active player';const select=document.createElement('select');select.setAttribute('aria-label','Active player');for(const p of players()){const option=document.createElement('option');option.value=p.id;option.textContent=p.name;option.selected=p.id===currentPlayer();select.append(option);}label.append(select);
  const switcher=document.createElement('button');switcher.type='button';switcher.className='option';switcher.textContent='Switch player';switcher.onclick=()=>{try{selectPlayer(select.value);location.reload();}catch{notify('The player could not be selected.');}};
  const name=document.createElement('input');name.type='text';name.maxLength=40;name.setAttribute('aria-label','New player nickname');name.placeholder='Player nickname';
  const create=document.createElement('button');create.type='button';create.className='option';create.textContent='Create separate player';create.onclick=()=>{try{selectPlayer(createPlayer(name.value));location.reload();}catch{notify('The player could not be saved. Check browser storage.');}};
  const backup=document.createElement('button');backup.type='button';backup.className='option';backup.textContent='Download progress file';backup.onclick=()=>{const blob=new Blob([JSON.stringify(exportProgress(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='math-lagoon-progress.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Progress file to import');
  const restore=document.createElement('button');restore.type='button';restore.className='option';restore.textContent='Import as new player';restore.onclick=async()=>{if(!file.files?.[0]){notify('Choose a progress file first.');return;}try{const data=JSON.parse(await file.files[0].text());selectPlayer(importProgress(data));location.reload();}catch(error){notify(error.message||'The progress file could not be imported.');}};
  section.append(h,note,label,switcher,name,create,backup,file,restore);root.append(section);
}
