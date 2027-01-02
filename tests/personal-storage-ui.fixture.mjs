import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
const dom=new JSDOM('<div id="root"></div>',{url:'https://atollingo.com/account',pretendToBeVisual:true});
for(const key of ['window','document','localStorage','sessionStorage','location','history','HTMLElement','Event','MouseEvent','CustomEvent'])globalThis[key]=dom.window[key];
globalThis.IS_REACT_ACT_ENVIRONMENT=true;window.scrollTo=()=>{};
const originalSetInterval=globalThis.setInterval,intervals=[];
globalThis.setInterval=(...args)=>{const id=originalSetInterval(...args);intervals.push(id);return id;};
const previous={version:1,answers:{q1:'12',q2:'7',q3:'14'},checked:true,best:3,attempts:2,updatedAt:'2027-01-01T12:00:00.000Z'};
const original=JSON.stringify({'online-g1-numbers':previous});localStorage.setItem('atollingo_worksheet_progress_v1:guest',original);
window.google={accounts:{oauth2:{
  hasGrantedAllScopes:()=>true,
  initTokenClient:options=>{
    assert.match(options.client_id,/\.apps\.googleusercontent\.com$/);assert.ok(options.scope.includes('drive.appdata'));
    return {requestAccessToken:()=>options.callback({access_token:'temporary-test-token',expires_in:3600})};
  }
}}};
const files=new Map();let counter=0;
globalThis.fetch=async(input,options={})=>{
 const url=new URL(input);assert.equal(options.headers.Authorization,'Bearer temporary-test-token');
 if(url.origin==='https://openidconnect.googleapis.com')return Response.json({sub:'ui-test-account',email:'test@example.test',email_verified:true});
 if(url.pathname==='/drive/v3/files')return Response.json({files:[...files.values()].map(f=>({id:f.id,name:f.name,modifiedTime:String(f.stamp)}))});
 if(url.pathname==='/upload/drive/v3/files'){
  const boundary=options.headers['Content-Type'].split('boundary=')[1],parts=options.body.split('--'+boundary),metadata=JSON.parse(parts[1].split('\r\n\r\n')[1].trim()),raw=parts[2].split('\r\n\r\n')[1].trim(),id='f'+(++counter);
  files.set(id,{id,name:metadata.name,raw,stamp:counter});return Response.json({id});
 }
 const id=url.pathname.split('/').at(-1),file=files.get(id);
 if(options.method==='PATCH'){file.raw=options.body;file.stamp=++counter;return Response.json({id});}
 assert.ok(file);return new Response(file.raw);
};
const {default:React,act}=await import('react');
const {createRoot}=await import('react-dom/client');
const {default:Account}=await import('../src/screens/PersonalStoragePage.jsx');
const {default:Worksheets}=await import('../src/screens/OnlineWorksheetsPage.jsx');
const root=createRoot(document.getElementById('root'));
const findButton=text=>[...document.querySelectorAll('button')].find(button=>button.textContent===text);
async function settle(){for(let i=0;i<60;i++)await act(async()=>{await Promise.resolve();});}
try{
 history.replaceState(null,'','/worksheets?sheet=online-g1-numbers');
 await act(async()=>root.render(React.createElement(Worksheets)));await settle();
 const signInLink=[...document.querySelectorAll('a')].find(a=>a.textContent==='Sign in with Google · Free');
 assert.ok(signInLink);assert.equal(new URL(signInLink.href).searchParams.get('returnTo'),'/worksheets?sheet=online-g1-numbers');
 assert.match(document.body.textContent,/Only copy your own work/);
 history.replaceState(null,'',signInLink.getAttribute('href'));
 await act(async()=>root.render(React.createElement(Account)));await settle();
 assert.match(document.body.textContent,/Choose your storage account/);assert.doesNotMatch(document.body.textContent,/Loading your saved session/);
 assert.ok(findButton('Continue with Google Drive'));assert.equal(findButton('Continue with Google Drive').disabled,false);assert.ok(!findButton('Continue with Microsoft OneDrive'));
 await act(async()=>findButton('Continue with Google Drive').click());await settle();
 assert.match(document.body.textContent,/test@example.test/);assert.match(document.body.textContent,/Guest · 1 saved worksheets/);
 assert.equal(findButton('Copy my saved worksheets').disabled,true);
 await act(async()=>document.querySelector('.storage-checkbox input').click());assert.equal(findButton('Copy my saved worksheets').disabled,false);
 await act(async()=>findButton('Copy my saved worksheets').click());await settle();
 assert.match(document.body.textContent,/Worksheets copied to your own storage/);assert.equal(localStorage.getItem('atollingo_worksheet_progress_v1:guest'),original);
 assert.match(document.body.textContent,/Your progress is ready to travel/);
 assert.equal([...document.querySelectorAll('a')].find(a=>a.textContent==='Return to my worksheet →').getAttribute('href'),'/worksheets?sheet=online-g1-numbers');
 assert.match(document.body.textContent,/same Google account/);
 assert.ok([...files.values()].some(file=>file.name.startsWith('atollingo-archive-')));assert.ok([...files.values()].some(file=>file.name.startsWith('atollingo-current-')));
 history.replaceState(null,'','/worksheets?sheet=online-g1-numbers');await act(async()=>root.render(React.createElement(Worksheets)));await settle();
 assert.match(document.body.textContent,/3 of 3 correct/);assert.equal(document.querySelector('.worksheet-question input').value,'12');assert.equal(document.querySelector('.worksheet-question input').disabled,true);
 assert.match(document.body.textContent,/Manage my storage/);
 history.replaceState(null,'','/account');await act(async()=>root.render(React.createElement(Account)));await settle();
 await act(async()=>findButton('Sign out').click());await settle();assert.match(document.body.textContent,/Choose your storage account/);assert.equal(sessionStorage.getItem('atollingo_personal_storage_session_v1'),null);
 assert.equal(localStorage.getItem('atollingo_worksheet_progress_v1:guest'),original);
 history.replaceState(null,'','/worksheets?sheet=online-g1-numbers');await act(async()=>root.render(React.createElement(Worksheets)));assert.match(document.body.textContent,/3 of 3 correct/);assert.match(document.body.textContent,/Guest/);
 history.replaceState(null,'','/account?returnTo=https://untrusted.example');await act(async()=>root.render(React.createElement(Account)));await settle();
 assert.equal([...document.querySelectorAll('a')].find(a=>a.textContent==='Keep practising in this browser →').getAttribute('href'),'/worksheets');
 console.log('Guest startup, Google sign-in, copy consent, progress preservation, account ownership and sign-out all pass with provider fixtures.');
}finally{await act(async()=>root.unmount());for(const id of intervals)clearInterval(id);globalThis.setInterval=originalSetInterval;dom.window.close();}
