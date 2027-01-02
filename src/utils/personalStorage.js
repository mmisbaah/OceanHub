import {WORKSHEET_KEY} from './worksheetProgress.js';
import {createStorageProvider} from './personalStorageProviders.js';
import {createProgressSync,storageOwner} from './personalStorageSync.js';
import {SESSION_KEY,readStorageSession,connectStorage,clearStorageSession,storageAccessToken} from './personalStorageAuth.js';

let state={ready:false,account:null,status:'',error:''},started=false,session=null,engine=null,provider=null,timer=null,epoch=0;
const listeners=new Set();
export const personalStorageState=()=>state;
export function subscribePersonalStorage(listener){listeners.add(listener);return()=>listeners.delete(listener);}
function publish(patch){state={...state,...patch};for(const listener of listeners)listener();}
function changed(){window.dispatchEvent(new Event('atollingo-storage-account-change'));}
export function worksheetStorageOwner(profile){return state.account?storageOwner(state.account):profile?.studentId||'guest';}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>{void syncPersonalStorage().catch(()=>{});},2000);}
function attach(value){
  epoch++;const generation=epoch;engine?.stop();clearTimeout(timer);session=value;
  const account={provider:value.provider,id:value.id,email:value.email};
  provider=createStorageProvider(value.provider,async()=>{
    const token=await storageAccessToken(value);if(generation!==epoch)return null;
    if(token)sessionStorage.setItem(SESSION_KEY,JSON.stringify(value));return token;
  });
  engine=createProgressSync({storage:localStorage,account,provider,onStatus:(status,error)=>{if(generation===epoch)publish({status,error});},onChange:()=>{if(generation===epoch)changed();}});
  publish({ready:true,account,error:'',status:'Connecting to your storage…'});changed();
}
export function startPersonalStorage(){
  if(started)return;started=true;
  let saved=null;try{saved=readStorageSession(sessionStorage);}catch{/* Guest practice works when session storage is blocked. */}
  if(saved){attach(saved);void syncPersonalStorage().catch(()=>{});}else publish({ready:true});
  window.addEventListener('atollingo-worksheet-saved',event=>{
    if(state.account&&event.detail?.learner===storageOwner(state.account)){publish({status:'Saved on this device. Waiting to sync…'});schedule();}
  });
  window.addEventListener('online',()=>{if(engine)void syncPersonalStorage().catch(()=>{});});
  window.addEventListener('focus',()=>{if(engine)void syncPersonalStorage().catch(()=>{});});
  window.addEventListener('storage',event=>{
    if(state.account&&event.key===`${WORKSHEET_KEY}:${storageOwner(state.account)}`){schedule();changed();}
  });
  setInterval(()=>{if(engine&&document.visibilityState==='visible')void syncPersonalStorage().catch(()=>{});},60000);
}
export async function signInToStorage(kind){
  const value=await connectStorage(kind);
  if(!readStorageSession({getItem:()=>JSON.stringify(value)}))throw Error('The storage account response was invalid.');
  // SDK/session tokens live in this tab session, never in the worksheet cache
  // or a backup. Closing the tab ends this application's sign-in session.
  sessionStorage.setItem(SESSION_KEY,JSON.stringify(value));attach(value);await syncPersonalStorage();
}
export async function syncPersonalStorage(){if(engine)return engine.sync();}
export async function copyBrowserWorksheets(owner){if(!engine)throw Error('Connect your storage account first.');return engine.copyFrom(owner);}
export async function personalStorageBackup(){if(!provider)throw Error('Connect your storage account first.');return provider.backup();}
export async function signOutOfStorage(){
  const previous=session;epoch++;clearTimeout(timer);engine?.stop();engine=null;provider=null;session=null;
  sessionStorage.removeItem(SESSION_KEY);publish({account:null,status:'Signed out. Saved worksheet copies remain on this device.',error:''});changed();
  await clearStorageSession(previous);
}
