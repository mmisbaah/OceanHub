// Progress goes directly from this browser to the student's selected provider.
// Public OAuth application IDs are deployment configuration, never client secrets.
import {validateWorksheetBook,mergeWorksheetBooks,TRANSFER_LIMIT} from './worksheetTransfer.js';

export const GOOGLE_SCOPES='openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.appdata';
export const MICROSOFT_SCOPES=['Files.ReadWrite.AppFolder'];
const CURRENT='atollingo-current-',ARCHIVE='atollingo-archive-';
const GOOGLE='https://www.googleapis.com',GRAPH='https://graph.microsoft.com';
export function snapshot(book){return {kind:'atollingo-personal-progress',version:1,updatedAt:new Date().toISOString(),book:validateWorksheetBook(book)};}
function parseSnapshot(raw){
  if(raw.length>TRANSFER_LIMIT)throw Error('A saved progress file is too large. Your device copy is unchanged.');
  let data;try{data=JSON.parse(raw);}catch{throw Error('A saved progress file is damaged. Your device copy is unchanged.');}
  if(data?.kind!=='atollingo-personal-progress'||data.version!==1)throw Error('A saved progress file is not supported.');
  validateWorksheetBook(data.book);return data.book;
}
async function digest(text){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');}
export function createStorageProvider(provider,getToken,fetcher=fetch){
  if(!['google','microsoft'].includes(provider))throw Error('Choose a supported storage provider.');
  const sessionName=CURRENT+crypto.randomUUID()+'.json',cache=new Map(),archived=new Set();let currentId=null;
  async function request(url,options={}){
    const parsed=new URL(url),allowed=provider==='google'?GOOGLE:GRAPH;
    if(parsed.origin!==allowed)throw Error('Unexpected storage endpoint.');
    const token=await getToken();if(!token){const error=Error('Reconnect your storage account to sync. Your answers stay on this device.');error.status=401;throw error;}
    const response=await fetcher(url,{...options,headers:{...options.headers,Authorization:'Bearer '+token},cache:'no-store'});
    if(!response.ok){const error=Error(response.status===401?'Reconnect your storage account to sync.':response.status===403?'Storage access was denied. Your school may need to allow this app.':response.status===429?'Storage is busy. Retry shortly.':'Storage could not save your work. Check your connection and storage space.');error.status=response.status;throw error;}
    return response;
  }
  async function list(prefix=CURRENT){
    let files=[],next=provider==='google'
      ?GOOGLE+'/drive/v3/files?'+new URLSearchParams({spaces:'appDataFolder',q:`trashed = false and name contains '${prefix}'`,fields:'nextPageToken,files(id,name,modifiedTime)',pageSize:'1000'})
      :GRAPH+'/v1.0/me/drive/special/approot/children?'+new URLSearchParams({'$select':'id,name,lastModifiedDateTime','$top':'200'});
    while(next){
      const data=await(await request(next)).json();files.push(...(provider==='google'?data.files||[]:data.value||[]));
      if(files.length>10000)throw Error('This account has many progress sessions. Download a backup and contact support before continuing.');
      if(provider==='google'){
        const token=data.nextPageToken;next=token?GOOGLE+'/drive/v3/files?'+new URLSearchParams({spaces:'appDataFolder',q:`trashed = false and name contains '${prefix}'`,fields:'nextPageToken,files(id,name,modifiedTime)',pageSize:'1000',pageToken:token}):null;
      }else next=data['@odata.nextLink']||null;
    }
    return files.filter(file=>typeof file.name==='string'&&file.name.startsWith(prefix)&&file.name.endsWith('.json')).sort((a,b)=>a.id.localeCompare(b.id));
  }
  async function readFile(file){
    const stamp=file.modifiedTime||file.lastModifiedDateTime;
    const cached=cache.get(file.id);if(cached&&cached.stamp===stamp)return cached.book;
    const url=provider==='google'?`${GOOGLE}/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`:`${GRAPH}/v1.0/me/drive/items/${encodeURIComponent(file.id)}/content`;
    const response=await request(url);if(Number(response.headers.get('content-length')||0)>TRANSFER_LIMIT)throw Error('A saved progress file is too large.');
    // Bound streamed content too; metadata and Content-Length are not trusted.
    const reader=response.body.getReader(),parts=[];let size=0;
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>TRANSFER_LIMIT){await reader.cancel();throw Error('A saved progress file is too large.');}parts.push(value);}
    const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
    const book=parseSnapshot(new TextDecoder().decode(bytes));cache.set(file.id,{stamp,book});return book;
  }
  async function readAll(){
    const files=await list();const books=new Array(files.length);
    let cursor=0;await Promise.all(Array.from({length:Math.min(4,files.length)},async()=>{while(cursor<files.length){const i=cursor++;books[i]=await readFile(files[i]);}}));
    return books.reduce((book,next)=>mergeWorksheetBooks(book,next),{});
  }
  async function upload(name,book,id=null){
    const raw=JSON.stringify(snapshot(book));if(new TextEncoder().encode(raw).length>TRANSFER_LIMIT)throw Error('This progress file is too large. Download a backup before continuing.');
    if(provider==='microsoft'){
      const result=await request(`${GRAPH}/v1.0/me/drive/special/approot:/${encodeURIComponent(name)}:/content`,{method:'PUT',headers:{'Content-Type':'application/json'},body:raw});return (await result.json()).id;
    }
    if(id){await request(`${GOOGLE}/upload/drive/v3/files/${encodeURIComponent(id)}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:raw});return id;}
    const boundary='atollingo_'+crypto.randomUUID();
    const body=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,parents:['appDataFolder'],mimeType:'application/json'})}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${raw}\r\n--${boundary}--`;
    return (await(await request(`${GOOGLE}/upload/drive/v3/files?uploadType=multipart&fields=id`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body})).json()).id;
  }
  async function archive(book){
    validateWorksheetBook(book);if(!Object.keys(book).length)return;
    const fingerprint=await digest(JSON.stringify(book));if(archived.has(fingerprint))return;
    const name=ARCHIVE+fingerprint+'.json';
    if(!(await list(ARCHIVE)).some(file=>file.name===name))await upload(name,book);
    archived.add(fingerprint);
  }
  async function backup(){
    const current=await readAll(),files=await list(ARCHIVE),archives=[];
    for(const file of files)archives.push({name:file.name,book:await readFile(file)});
    return {kind:'atollingo-personal-storage-backup',version:1,provider,exportedAt:new Date().toISOString(),book:current,archives};
  }
  return {readAll,archive,backup,async write(book){currentId=await upload(sessionName,book,currentId);}};
}
