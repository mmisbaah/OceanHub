'use client';
import {useEffect,useState} from 'react';
import HubShell from '../components/HubShell';
import {getProfiles,getProfile,downloadText} from '../utils/unifiedProgressTracker';
import {loadWorksheetBook} from '../utils/worksheetProgress';
import {makeWorksheetTransfer} from '../utils/worksheetTransfer';
import {personalStorageState,subscribePersonalStorage,startPersonalStorage,signInToStorage,signOutOfStorage,syncPersonalStorage,copyBrowserWorksheets,personalStorageBackup,worksheetStorageOwner} from '../utils/personalStorage';
import {configuredProviders,prepareSignIn} from '../utils/personalStorageAuth';
import './personal-storage.css';

export default function PersonalStoragePage(){
  const [state,setState]=useState(personalStorageState),[providers,setProviders]=useState({}),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  const [learners,setLearners]=useState([]),[selected,setSelected]=useState('guest'),[confirmed,setConfirmed]=useState(false);
  useEffect(()=>{
    const unsubscribe=subscribePersonalStorage(()=>setState(personalStorageState()));startPersonalStorage();setState(personalStorageState());
    for(const kind of ['google','microsoft'])if(configuredProviders()[kind])void prepareSignIn(kind).then(()=>setProviders(previous=>({...previous,[kind]:true}))).catch(error=>setError(error.message));
    try{const values=[{id:'guest',name:'Guest'},...getProfiles().map(p=>({id:p.studentId,name:p.displayName}))].map(p=>({...p,count:Object.keys(loadWorksheetBook(localStorage,p.id)).length}));setLearners(values);setSelected(getProfile()?.studentId||'guest');}catch{setError('Existing browser work could not be read. It has not been changed.');}
    return unsubscribe;
  },[]);
  async function run(action){setBusy(true);setError('');setMessage('');try{await action();}catch(error){setError(error.message);}finally{setBusy(false);}}
  const label=kind=>kind==='google'?'Google Drive':'Microsoft OneDrive',configured=configuredProviders();
  const enabled=Object.keys(configured).filter(kind=>configured[kind]);
  return <HubShell><div className="personal-storage stack"><header><p className="eyebrow">YOUR WORK. YOUR STORAGE.</p><h1>Continue on any device</h1><p>Connect your Google account with Google Drive. Your worksheet answers save in your own private app folder and in this browser.</p><p>Use the same Google account on your next device. A Google account can use Gmail, a school address or another email linked to Google.</p></header>
    {(error||state.error)&&<p role="alert" className="storage-warning">{error||state.error}</p>}{message&&<p role="status">{message}</p>}
    {!state.ready?<p role="status">Loading your saved session…</p>:state.account?<>
      <section className="panel stack"><h2>Your {label(state.account.provider)} account</h2><p>{state.account.email}</p><p role="status">{state.status}</p><div className="row"><a className="primary" href="/worksheets">Continue worksheets →</a><button disabled={busy} onClick={()=>run(()=>syncPersonalStorage())}>Sync now</button><button disabled={busy||!providers[state.account.provider]} onClick={()=>run(()=>signInToStorage(state.account.provider))}>Reconnect storage</button><button disabled={busy} onClick={()=>run(()=>signOutOfStorage())}>Sign out</button></div><p>Storage sessions can expire. Your answers keep saving on this device; reconnect to upload them. Sign out on shared devices. Other learning activities and classroom data stay device-only.</p></section>
      <section className="panel stack"><h2>Keep your existing worksheet progress</h2><p>Copy only your own Guest or learner worksheets into this storage account. The original browser work and other learners stay unchanged.</p><label>Browser learner<select value={selected} onChange={e=>{setSelected(e.target.value);setConfirmed(false);}}>{learners.map(p=><option key={p.id} value={p.id}>{p.name} · {p.count} saved worksheets</option>)}</select></label><label className="storage-checkbox"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> This is my work and I want to copy it to {state.account.email}.</label><button className="primary" disabled={busy||!confirmed||!learners.find(p=>p.id===selected)?.count} onClick={()=>run(async()=>{await copyBrowserWorksheets(selected);setMessage('Worksheets copied to your own storage. The original browser work is unchanged.');})}>Copy my saved worksheets</button><p>For different attempts on the same worksheet, the newer attempt is shown and the highest score is kept. Replaced device attempts and copied originals are retained in private backup files.</p></section>
      <section className="panel stack"><h2>Keep an independent backup</h2><div className="row"><button disabled={busy} onClick={()=>run(async()=>downloadText('atollingo-device-worksheets.json',makeWorksheetTransfer(localStorage,worksheetStorageOwner(null),'My worksheets')))}>Download device worksheet backup</button><button disabled={busy} onClick={()=>run(async()=>downloadText('atollingo-storage-worksheets.json',JSON.stringify(await personalStorageBackup(),null,2)))}>Download storage & history backup</button></div><p>Backups contain worksheet answers. Keep them private. Disconnecting or clearing browser data does not delete your provider’s saved files.</p></section>
    </>:<section className="panel stack"><h2>Choose your storage account</h2><p>Students can use their existing Google account. A parent or teacher can help with Google’s sign-in and permission screen.</p><div className="row">{enabled.map(kind=><button key={kind} className="primary" disabled={busy||!providers[kind]} onClick={()=>run(()=>signInToStorage(kind))}>Continue with {label(kind)}</button>)}</div>{!enabled.length&&<p className="storage-warning">Google sign-in is temporarily unavailable. Your existing browser worksheets remain available.</p>}<a href="/worksheets">Keep practising in this browser →</a><p>Only Atollingo’s app-folder storage and basic account identity are requested. Your inbox and unrelated files are outside this connection. <a href="/about-our-content">Read about your information.</a></p></section>}
  </div></HubShell>;
}
