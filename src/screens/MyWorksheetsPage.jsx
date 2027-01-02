'use client';
import {useEffect,useState} from 'react';
import HubShell from '../components/HubShell';
import {onlineWorksheets} from '../data/onlineWorksheets';
import {getProfile} from '../utils/unifiedProgressTracker';
import {loadWorksheetBook,validDraft,answered,scoreWorksheet} from '../utils/worksheetProgress';
import {personalStorageState,startPersonalStorage,subscribePersonalStorage,worksheetStorageOwner} from '../utils/personalStorage';
import './online-worksheets.css';
import './my-worksheets.css';

export default function MyWorksheetsPage(){
  const [view,setView]=useState({ready:false,name:'Guest',book:{},error:''});
  const [account,setAccount]=useState(personalStorageState),[filter,setFilter]=useState('all');
  useEffect(()=>{
    function refresh(){
      let profile=null;try{profile=getProfile();}catch{/* Guest worksheets remain available. */}
      const current=personalStorageState();setAccount(current);
      const name=current.account?current.account.email:profile?.displayName||'Guest';
      try{setView({ready:true,name,book:loadWorksheetBook(localStorage,worksheetStorageOwner(profile)),error:''});}
      catch{setView({ready:true,name,book:{},error:'Your saved worksheets could not be read. They have not been changed. Try again when browser storage is available.'});}
    }
    startPersonalStorage();const unsubscribe=subscribePersonalStorage(refresh);refresh();
    const events=['atollingo-change','atollingo-storage-account-change','atollingo-worksheet-saved','storage'];
    for(const event of events)window.addEventListener(event,refresh);
    return()=>{unsubscribe();for(const event of events)window.removeEventListener(event,refresh);};
  },[]);
  const saved=onlineWorksheets.filter(sheet=>validDraft(sheet,view.book[sheet.id])).map(sheet=>({sheet,draft:view.book[sheet.id]}))
    .sort((a,b)=>(Date.parse(b.draft.updatedAt)||0)-(Date.parse(a.draft.updatedAt)||0)||a.sheet.id.localeCompare(b.sheet.id));
  const unfinished=saved.filter(({draft})=>!draft.checked),checked=saved.filter(({draft})=>draft.checked);
  const shown=filter==='unfinished'?unfinished:filter==='checked'?checked:saved;
  const hidden=Object.keys(view.book).length-saved.length;
  const accountHref='/account?returnTo=%2Fworksheets%2Fmy';
  return <HubShell><div className="online-worksheets my-worksheets">
    <header className="worksheet-intro"><p className="eyebrow">YOUR NEXT STEP STARTS HERE</p><h1>My Worksheets</h1><p>Find your saved answers and pick up where you left off.</p><p>Showing work for <strong>{view.name}</strong>. {account.account?'Your connected Google account has its own worksheet collection.':'Choose your learner in the header to see their work. Guest work stays under Guest.'}</p><div className="worksheet-actions"><a className="primary" href="/worksheets">Find new worksheets →</a><a href={accountHref}>{account.account?'Copy earlier browser progress or manage storage':'Sign in with Google · Free'}</a></div><p>Free to use. {account.account?'Sign in with the same Google account on another device to find these worksheets.':'To continue on another device, sign in and copy your existing Guest or learner worksheets on this device first.'} Your original browser progress stays unchanged.</p>{account.account&&<p role="status">{account.status}</p>}{account.error&&<p role="alert" className="worksheet-warning">{account.error} <a href={accountHref}>Reconnect storage</a></p>}</header>
    {!view.ready?<p role="status">Loading your saved worksheets…</p>:view.error?<p role="alert" className="worksheet-warning">{view.error}</p>:<>
      <div className="my-worksheet-filters" role="group" aria-label="Show saved worksheets">{[['all','All saved',saved.length],['unfinished','Unfinished',unfinished.length],['checked','Checked',checked.length]].map(([value,label,count])=><button key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label} ({count})</button>)}</div>
      <p role="status">{shown.length} {filter==='unfinished'?'unfinished':filter==='checked'?'checked':'saved'} worksheets · Most recently saved first</p>
      {!shown.length&&<section className="panel stack"><h2>{saved.length?'No worksheets in this view yet':'Your saved worksheets will appear here'}</h2><p>{saved.length?'Choose another view to find your saved work.':'Open a worksheet and answer a question to start saving. If you worked on another device, sign in with the same Google account. Earlier browser work must first be copied from the device where you answered it.'}</p><a href="/worksheets">Explore worksheets →</a></section>}
      <div className="worksheet-grid">{shown.map(({sheet,draft})=>{const count=sheet.questions.filter(q=>answered(q,draft.answers[q.id])).length;const date=new Date(draft.updatedAt);return <article key={sheet.id} className="panel worksheet-card"><p className="eyebrow">Grade {sheet.gradeLevel} · {sheet.subject} · {sheet.difficulty||'Earlier quick practice'}</p><h2>{sheet.title}</h2><p>{sheet.format} · {sheet.questions.length} questions</p><p className="worksheet-card-progress">{draft.checked?`Checked · ${scoreWorksheet(sheet,draft.answers)} of ${sheet.questions.length} correct`:`Unfinished · ${count} of ${sheet.questions.length} answered`}</p>{draft.attempts>0&&<p>Best result: {draft.best} of {sheet.questions.length}</p>}<p>Last saved: {Number.isNaN(date.getTime())?'Date unavailable':<time dateTime={date.toISOString()}>{date.toLocaleString()}</time>}</p><a className="primary" href={sheet.href} aria-label={`${draft.checked?'Review':'Continue'} Grade ${sheet.gradeLevel}: ${sheet.title}`}>{draft.checked?'Review worksheet →':'Continue worksheet →'}</a></article>;})}</div>
      {hidden>0&&<p className="worksheet-warning">{hidden} older or unreadable saved entries could not be displayed. They remain saved and have not been changed.</p>}
    </>}
  </div></HubShell>;
}
