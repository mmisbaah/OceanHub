import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createStorageProvider,snapshot,GOOGLE_SCOPES,MICROSOFT_SCOPES} from '../src/utils/personalStorageProviders.js';
import {createProgressSync,storageOwner} from '../src/utils/personalStorageSync.js';
import {readStorageSession,SESSION_KEY,configuredProviders} from '../src/utils/personalStorageAuth.js';
import {legacyWorksheets,expandedWorksheets} from '../src/data/onlineWorksheets.js';
import {WORKSHEET_KEY,saveWorksheet,loadWorksheetBook} from '../src/utils/worksheetProgress.js';
const memory=()=>{const rows=new Map();return {rows,getItem:key=>rows.get(key)||null,setItem:(key,value)=>rows.set(key,value)};};
const oldSheet=legacyWorksheets[0],newSheet=expandedWorksheets[0];
const draft=(answers,at,extra={})=>({version:1,answers,checked:false,best:0,attempts:0,updatedAt:at,...extra});
function cloud(){
  const files=new Map(),requests=[];let counter=0,offline=false;
  const fetcher=async(input,options={})=>{
    if(offline)throw Error('Offline');
    const url=new URL(input),method=options.method||'GET',token=options.headers.Authorization;
    assert.ok(token?.startsWith('Bearer '));requests.push({url:input,method,token});
    const owner=token.slice(7);let own=files.get(owner);if(!own){own=new Map();files.set(owner,own);}
    const result=data=>Response.json(data);
    if(url.pathname==='/drive/v3/files')return result({files:[...own.values()].map(f=>({id:f.id,name:f.name,modifiedTime:String(f.stamp)}))});
    if(url.pathname==='/v1.0/me/drive/special/approot/children')return result({value:[...own.values()].map(f=>({id:f.id,name:f.name,lastModifiedDateTime:String(f.stamp)}))});
    const readId=url.pathname.match(/\/(?:drive\/v3\/files|drive\/items)\/([^/]+)/)?.[1];
    if(method==='GET'&&readId){const f=own.get(readId);return f?new Response(f.raw):new Response('Missing',{status:404});}
    if(method==='POST'&&url.pathname==='/upload/drive/v3/files'){
      const boundary=options.headers['Content-Type'].split('boundary=')[1],parts=options.body.split('--'+boundary);
      const metadata=JSON.parse(parts[1].split('\r\n\r\n')[1].trim()),raw=parts[2].split('\r\n\r\n')[1].trim();
      assert.deepEqual(metadata.parents,['appDataFolder']);const id='f'+(++counter);own.set(id,{id,name:metadata.name,raw,stamp:counter});return result({id});
    }
    if(method==='PATCH'&&url.pathname.startsWith('/upload/drive/v3/files/')){
      const id=url.pathname.split('/').at(-1),file=own.get(id);assert.ok(file,'updates only an existing session file');file.raw=options.body;file.stamp=++counter;return result({id});
    }
    if(method==='PUT'&&url.pathname.startsWith('/v1.0/me/drive/special/approot:/')){
      const name=decodeURIComponent(url.pathname.split('approot:/')[1].split(':/content')[0]),previous=[...own.values()].find(f=>f.name===name),id=previous?.id||'f'+(++counter);
      own.set(id,{id,name,raw:options.body,stamp:++counter});return result({id});
    }
    throw Error('Unexpected test request '+method+' '+url.pathname);
  };
  return {files,requests,fetcher,set offline(value){offline=value;}};
}

for(const kind of ['google','microsoft'])test(`${kind}: personal app storage resumes on another device and keeps browser learners and accounts separate`,async()=>{
  const service=cloud(),a=memory(),b=memory(),account={provider:kind,id:'student-1'},owner=storageOwner(account);
  const pa=createStorageProvider(kind,()=>kind+'-account-one',service.fetcher),pb=createStorageProvider(kind,()=>kind+'-account-one',service.fetcher);
  const source=saveWorksheet(a,'existing-learner',{},oldSheet,{q1:'12',q2:'7',q3:'14'},true,true),raw=a.getItem(WORKSHEET_KEY+':existing-learner');
  a.setItem(WORKSHEET_KEY+':another-child',raw);
  const sa=createProgressSync({storage:a,account,provider:pa}),sb=createProgressSync({storage:b,account,provider:pb});
  await sa.copyFrom('existing-learner');assert.equal(a.getItem(WORKSHEET_KEY+':existing-learner'),raw);assert.equal(a.getItem(WORKSHEET_KEY+':another-child'),raw);
  await sb.sync();assert.deepEqual(loadWorksheetBook(b,owner),source);
  saveWorksheet(b,owner,source,newSheet,{q1:'8'});await sb.sync();await sa.sync();assert.equal(loadWorksheetBook(a,owner)[newSheet.id].answers.q1,'8');
  assert.equal(loadWorksheetBook(a,owner)[oldSheet.id].best,3);assert.equal(loadWorksheetBook(a,owner)[oldSheet.id].attempts,1);
  const other=createStorageProvider(kind,()=>kind+'-other-account',service.fetcher);assert.deepEqual(await other.readAll(),{});
  assert.ok((await pa.backup()).archives.some(item=>JSON.stringify(item.book)===JSON.stringify(source)));
  const names=[...service.files.get(kind+'-account-one').values()].map(f=>f.name);assert.ok(names.every(n=>/^atollingo-(current|archive)-/.test(n)));
  assert.ok(service.requests.every(r=>!r.url.includes('/mail')&&!r.url.includes('access_token')));
});

for(const kind of ['google','microsoft'])test(`${kind}: concurrent snapshots and offline retry preserve drafts, scores and conflicting originals`,async()=>{
  const service=cloud(),a=memory(),b=memory(),account={provider:kind,id:'same-student'},owner=storageOwner(account),key=WORKSHEET_KEY+':'+owner;
  const pa=createStorageProvider(kind,()=>kind+'-account',service.fetcher),pb=createStorageProvider(kind,()=>kind+'-account',service.fetcher);
  const sa=createProgressSync({storage:a,account,provider:pa}),sb=createProgressSync({storage:b,account,provider:pb});
  const first={[oldSheet.id]:draft({q1:'12'},'2027-01-01T10:00:00.000Z',{best:3,attempts:2})};
  const second={[oldSheet.id]:draft({q1:'9'},'2027-01-01T11:00:00.000Z')};a.setItem(key,JSON.stringify(first));b.setItem(key,JSON.stringify(second));
  await Promise.all([sa.sync(),sb.sync()]);assert.equal([...service.files.get(kind+'-account').values()].filter(f=>f.name.startsWith('atollingo-current-')).length,2);
  await sa.sync();assert.equal(loadWorksheetBook(a,owner)[oldSheet.id].answers.q1,'9');assert.equal(loadWorksheetBook(a,owner)[oldSheet.id].best,3);
  const backup=await pa.backup();assert.ok(backup.archives.some(item=>item.book[oldSheet.id]?.answers.q1==='12'));
  service.offline=true;saveWorksheet(a,owner,loadWorksheetBook(a,owner),newSheet,{q1:'4'});await assert.rejects(sa.sync(),/Offline/);assert.equal(loadWorksheetBook(a,owner)[newSheet.id].answers.q1,'4');
  service.offline=false;await sa.sync();await sb.sync();assert.equal(loadWorksheetBook(b,owner)[newSheet.id].answers.q1,'4');
});

test('all 40 original worksheets retain exact IDs, answers and results when copied into personal storage',async()=>{
  const storage=memory(),service=cloud();let source={};
  for(const sheet of legacyWorksheets)source=saveWorksheet(storage,'guest',source,sheet,Object.fromEntries(sheet.questions.map(q=>[q.id,q.answer])),true,true);
  const raw=storage.getItem(WORKSHEET_KEY+':guest'),account={provider:'google',id:'all-originals'};
  const engine=createProgressSync({storage,account,provider:createStorageProvider('google',()=> 'test-all-originals',service.fetcher)});await engine.copyFrom('guest');
  assert.equal(storage.getItem(WORKSHEET_KEY+':guest'),raw);assert.deepEqual(engine.book(),source);assert.deepEqual(await createStorageProvider('google',()=> 'test-all-originals',service.fetcher).readAll(),source);
});

test('missing tokens, denied access, storage failure and malformed cloud files cannot erase the device book',async()=>{
  const service=cloud(),storage=memory(),account={provider:'google',id:'safe'},key=WORKSHEET_KEY+':'+storageOwner(account),book={[oldSheet.id]:draft({q1:'12'},'2027-01-01T10:00:00.000Z')};storage.setItem(key,JSON.stringify(book));
  const unauthenticated=createProgressSync({storage,account,provider:createStorageProvider('google',()=>null,service.fetcher)});await assert.rejects(unauthenticated.sync(),/Reconnect/);assert.deepEqual(unauthenticated.book(),book);
  const denied=createProgressSync({storage,account,provider:createStorageProvider('google',()=> 'valid',async()=>new Response('',{status:403}))});await assert.rejects(denied.sync(),/denied/);assert.deepEqual(denied.book(),book);
  service.files.set('broken',new Map([['bad',{id:'bad',name:'atollingo-current-bad.json',stamp:1,raw:JSON.stringify({...snapshot({}),book:{unknown:{}}})}]]));
  const corrupted=createProgressSync({storage,account,provider:createStorageProvider('google',()=> 'broken',service.fetcher)});await assert.rejects(corrupted.sync(),/invalid saved/);assert.deepEqual(corrupted.book(),book);
  const blocked={...storage,setItem(){throw Error('Local storage full');}};const engine=createProgressSync({storage:blocked,account,provider:createStorageProvider('google',()=> 'valid',service.fetcher)});await assert.rejects(engine.sync(),/Local storage full/);assert.equal(storage.getItem(key),JSON.stringify(book));
});

test('pagination cannot send a token to another host and permissions remain limited to app folders',async()=>{
  let count=0;const provider=createStorageProvider('microsoft',()=> 'secret-token',async()=>{count++;return Response.json({value:[],'@odata.nextLink':'https://unexpected.example/collect'});});
  await assert.rejects(provider.readAll(),/Unexpected storage endpoint/);assert.equal(count,1);
  assert.ok(GOOGLE_SCOPES.includes('drive.appdata'));assert.ok(!GOOGLE_SCOPES.includes('gmail'));assert.deepEqual(MICROSOFT_SCOPES,['Files.ReadWrite.AppFolder']);
  const config=JSON.parse(await readFile(new URL('../personal-storage.config.json',import.meta.url),'utf8'));assert.equal(typeof config.googleClientId,'string');assert.equal(typeof config.microsoftClientId,'string');
});

test('tab sessions validate account identity and do not put OAuth tokens into worksheet snapshots or backups',async()=>{
  const storage=memory(),value={provider:'google',id:'student-123',email:'student@example.test',accessToken:'private-test-token',expiresAt:Date.now()+3600000};
  storage.setItem(SESSION_KEY,JSON.stringify(value));assert.deepEqual(readStorageSession(storage),value);
  for(const invalid of [{...value,provider:'other'},{...value,id:'../foreign'},{...value,accessToken:''},{...value,expiresAt:'tomorrow'}]){storage.setItem(SESSION_KEY,JSON.stringify(invalid));assert.equal(readStorageSession(storage),null);}
  assert.equal(readStorageSession({getItem(){throw Error('Storage blocked');}}),null);
  assert.ok(!JSON.stringify(snapshot({})).includes('private-test-token'));
});

test('the approved release enables Google only and needs no Microsoft registration',()=>{
  assert.deepEqual(configuredProviders(),{google:true,microsoft:false});
});

test('edits made while a cloud write is in flight are included in the next sync without losing the newer answers',async()=>{
  const storage=memory(),account={provider:'google',id:'in-flight'},owner=storageOwner(account),key=WORKSHEET_KEY+':'+owner;
  const first={[oldSheet.id]:draft({q1:'12'},'2027-01-01T10:00:00.000Z')};storage.setItem(key,JSON.stringify(first));let cloudBook={},writes=0;
  const provider={async readAll(){return cloudBook;},async archive(){},async write(book){cloudBook=book;if(writes++===0)storage.setItem(key,JSON.stringify({...first,[newSheet.id]:draft({q1:'8'},'2027-01-02T10:00:00.000Z')}));}};
  const engine=createProgressSync({storage,account,provider});await engine.sync();assert.equal(engine.book()[newSheet.id].answers.q1,'8');assert.equal(cloudBook[newSheet.id].answers.q1,'8');assert.equal(writes,2);
});
