'use client';
import {useEffect,useState} from 'react';
import HubShell from '../components/HubShell';
import {onlineWorksheets,expandedWorksheets,legacyWorksheets} from '../data/onlineWorksheets';
import {getProfile} from '../utils/unifiedProgressTracker';
import {personalStorageState,startPersonalStorage,subscribePersonalStorage,worksheetStorageOwner} from '../utils/personalStorage';
import {answered,isCorrect,loadWorksheetBook,saveWorksheet,scoreWorksheet,validDraft} from '../utils/worksheetProgress';
import {funFor,scoreMessage,CORRECT_CHEERS,RETRY_CHEERS,SUBJECT_EMOJI} from '../utils/worksheetFun';
import './worksheet-expansion.css';
import './worksheet-fun.css';

function AnswerField({question:q,value,onChange,disabled,pictures}){
  if(q.type==='order')return <div className="worksheet-order">
    <p className="fun-word-bank"><span>Word bank:</span> {q.options.map((word,n)=><span className="fun-chip" key={n}>{word}</span>)}</p>
    <div className="worksheet-words">{q.answer.map((_,i)=><label key={i}><span className="fun-small-label">Word {i+1}</span>
      <select disabled={disabled} value={value?.[i]||''} onChange={e=>{
        const next=Array.from({length:q.answer.length},(_,n)=>value?.[n]||'');
        next[i]=e.target.value;onChange(next);
      }}><option value="">Choose…</option>{q.options.map((word,n)=><option key={n} value={word}>{word}</option>)}</select>
    </label>)}</div>
  </div>;
  if(q.type==='choice')return <div className="worksheet-choices fun-choices">{q.options.map((option,n)=><label key={option} className={value===option?'is-picked':''}>
    <input type="radio" name={q.id} value={option} checked={value===option} disabled={disabled} onChange={()=>onChange(option)}/>
    <span className="fun-letter" aria-hidden="true">{String.fromCharCode(65+n)}</span>{pictures&&<span className="fun-option-pic" aria-hidden="true">{pictures[n]}</span>}<span>{option}</span>
  </label>)}</div>;
  if(q.type==='match')return <label className="fun-answer"><span className="fun-small-label">Your match</span><select disabled={disabled} value={value||''} onChange={e=>onChange(e.target.value)}>
    <option value="">Choose a word…</option>{q.options.map(option=><option key={option}>{option}</option>)}
  </select></label>;
  const isNumber=q.type==='number';
  return <label className={`fun-answer ${isNumber?'fun-answer-number':''}`}><span className="fun-small-label">{isNumber?'Your answer':'Type your answer'}</span><input type="text" inputMode={isNumber?'decimal':'text'} autoComplete="off" spellCheck={false}
    maxLength={300} disabled={disabled} value={value||''} placeholder={isNumber?'?':'Type here'} onChange={e=>onChange(e.target.value)}/></label>;
}

function Counters({visual}){
  const dots=(n,key,crossFrom=Infinity)=><span className="fun-group" key={key}>{Array.from({length:n},(_,i)=><span key={i} className={i>=crossFrom?'is-away':''}>{visual.emoji}</span>)}</span>;
  let body;
  if(visual.kind==='add')body=<>{dots(visual.groups[0],'a')}<b aria-hidden="true">+</b>{dots(visual.groups[1],'b')}</>;
  else if(visual.kind==='take')body=dots(visual.total,'t',visual.total-visual.away);
  else body=visual.groups.map((n,i)=>dots(n,i));
  return <div className="fun-counters" role="img" aria-label={visual.label}>{body}</div>;
}

function QuestionCard({sheet,q,i,value,onChange,checked}){
  const fun=funFor(sheet,q,i),done=answered(q,value),right=checked&&isCorrect(q,value);
  const state=checked?(right?'worksheet-correct':'worksheet-review'):(done?'is-answered':'');
  return <fieldset className={`worksheet-question fun-question ${state}`}>
    <legend><span className="fun-number" aria-hidden="true">{checked?(right?'✓':'!'):(done?'✓':i+1)}</span><span className="worksheet-sr">Question {i+1}. </span>{fun.story||q.prompt}</legend>
    <p className="fun-cue" aria-hidden="true"><span className="fun-guide">{fun.picture.emoji}</span>{fun.cue}</p>
    {fun.equation&&<p className="fun-equation" aria-hidden="true">{fun.equation}</p>}
    {fun.visual&&<Counters visual={fun.visual}/>}
    <AnswerField question={q} value={value} onChange={onChange} disabled={checked} pictures={fun.choicePictures}/>
    {checked&&<p className="worksheet-feedback"><strong>{right?CORRECT_CHEERS[i%CORRECT_CHEERS.length]:RETRY_CHEERS[i%RETRY_CHEERS.length]}</strong> {right?'':q.explanation}{right&&q.explanation?<span className="fun-why"> {q.explanation}</span>:null}</p>}
  </fieldset>;
}

function StarBar({done,total,checked,correct}){
  const filled=checked?correct:done;
  return <div className="fun-stars" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={filled}
    aria-label={checked?`${correct} of ${total} correct`:`${done} of ${total} answered`}>
    {Array.from({length:total},(_,i)=><span key={i} className={i<filled?'is-on':''} aria-hidden="true">★</span>)}
  </div>;
}

export default function OnlineWorksheetsPage(){
  const [session,setSession]=useState({ready:false,learner:'guest',name:'Guest',book:{}});
  const [selected,setSelected]=useState(''),[collection,setCollection]=useState('full');
  const [grade,setGrade]=useState(''),[subject,setSubject]=useState(''),[format,setFormat]=useState('');
  const [difficulty,setDifficulty]=useState(''),[query,setQuery]=useState('');
  const [notice,setNotice]=useState(''),[storageError,setStorageError]=useState(''),[saveStatus,setSaveStatus]=useState('');
  const [storageAccount,setStorageAccount]=useState(personalStorageState);

  useEffect(()=>{
    function refresh(){
      let profile=null,book={};
      try{profile=getProfile();}catch{/* Guest practice remains available without profile storage. */}
      try{book=loadWorksheetBook(localStorage,worksheetStorageOwner(profile));setStorageError('');}
      catch{setStorageError('Saved work could not be loaded. You can practise, but keep this page open until browser storage is available.');}
      setSession({ready:true,learner:worksheetStorageOwner(profile),name:personalStorageState().account?'My storage account':profile?.displayName||'Guest',book});
      setSaveStatus('');setNotice('');
    }
    startPersonalStorage();refresh();
    const unsubscribe=subscribePersonalStorage(()=>setStorageAccount(personalStorageState()));
    setStorageAccount(personalStorageState());
    const q=new URLSearchParams(location.search),initial=onlineWorksheets.find(w=>w.id===q.get('sheet'));
    setSelected(initial?.id||'');
    setCollection(initial&&!initial.difficulty?'earlier':'full');
    setGrade(['1','2','3','4','5'].includes(q.get('grade'))?q.get('grade'):'');
    window.addEventListener('atollingo-change',refresh);window.addEventListener('storage',refresh);window.addEventListener('atollingo-storage-account-change',refresh);
    return()=>{unsubscribe();window.removeEventListener('atollingo-change',refresh);window.removeEventListener('storage',refresh);window.removeEventListener('atollingo-storage-account-change',refresh);};
  },[]);

  const sheet=onlineWorksheets.find(w=>w.id===selected);
  const storageHref='/account?returnTo='+encodeURIComponent(sheet?sheet.href:'/worksheets');
  const raw=sheet&&session.book[sheet.id],draft=sheet&&validDraft(sheet,raw)?raw:null;
  const answers=draft?.answers||{},checked=!!draft?.checked;
  const attempted=sheet?sheet.questions.filter(q=>answered(q,answers[q.id])).length:0;
  const correct=sheet?scoreWorksheet(sheet,answers):0;
  const available=collection==='full'?expandedWorksheets:legacyWorksheets;
  const filtered=available.filter(w=>(!grade||w.gradeLevel===Number(grade))&&(!subject||w.subject===subject)
    &&(!format||w.format===format)&&(!difficulty||w.difficulty===difficulty)
    &&`${w.title} ${w.subject} ${w.format} ${w.difficulty||''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const completedIn=worksheets=>worksheets.filter(w=>validDraft(w,session.book[w.id])&&session.book[w.id].best===w.questions.length).length;

  function open(id){
    const w=onlineWorksheets.find(w=>w.id===id);
    setSelected(id);setNotice('');setSaveStatus('');
    if(w)setCollection(w.difficulty?'full':'earlier');
    history.replaceState(null,'',w?w.href:'/worksheets');window.scrollTo({top:0,behavior:'instant'});
  }
  function chooseCollection(value){setCollection(value);setFormat('');setDifficulty('');}
  function clearFilters(){setGrade('');setSubject('');setFormat('');setDifficulty('');setQuery('');}
  function persist(nextAnswers,nextChecked=false,countAttempt=false){
    let book;
    try{
      book=saveWorksheet(localStorage,session.learner,session.book,sheet,nextAnswers,nextChecked,countAttempt);
      setStorageError('');setSaveStatus('Saved in this browser.');
    }catch{
      book=saveWorksheet({setItem(){}},session.learner,session.book,sheet,nextAnswers,nextChecked,countAttempt);
      setStorageError('Your latest answers are only on this open page. Browser storage is unavailable or full. Enable storage and use Save again before leaving.');
      setSaveStatus('');
    }
    setSession({...session,book});
  }
  function change(q,value){persist({...answers,[q.id]:value});setNotice('');}
  function check(e){
    e.preventDefault();
    if(attempted!==sheet.questions.length){setNotice('Answer every question first, then check!');return;}
    persist(answers,true,true);
    requestAnimationFrame(()=>document.querySelector('.fun-score')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'}));
    setNotice(correct===sheet.questions.length?'All correct! 🎉':'Read the tips under each question, then try the tricky ones again.');
  }
  function retry(){
    const next=Object.fromEntries(sheet.questions.filter(q=>isCorrect(q,answers[q.id])).map(q=>[q.id,answers[q.id]]));
    persist(next);setNotice('Your right answers are kept. Have another go at the rest!');
  }

  const storagePanel=<>
      <section className="worksheet-storage-callout" aria-labelledby="worksheet-storage-title">
        <span className="storage-free">Free with your Google account</span>
        <h2 id="worksheet-storage-title">Keep your answers on any device</h2>
        {storageAccount.account?<><p>Connected as <strong>{storageAccount.account.email}</strong>. Your worksheet answers save in this browser and sync to your Google Drive.</p><a className="primary" href={storageHref}>Copy earlier browser progress</a> <a href={storageHref}>Manage my storage</a></>:<><p>Your answers currently save in this browser. Connect Google to take them with you.</p><a className="primary" href={storageHref}>Sign in with Google · Free</a></>}
        <ol><li>Sign in with Google on this device.</li><li>Choose your Guest or learner work, then copy your saved worksheets.</li><li>On another device, sign in with the same Google account to continue.</li></ol>
        <p className="muted">Copying keeps your original browser progress. Only copy your own work. No subscription needed.</p>
      </section>
      {storageAccount.account&&<p role="status">{storageAccount.status} {storageAccount.error&&<a href="/account">Reconnect or retry storage sync.</a>}</p>}
  </>;
  return <HubShell><div className="online-worksheets">
    {sheet&&storageError&&<p className="worksheet-warning" role="alert">{storageError}</p>}
    {!sheet&&<header className="worksheet-intro">
      <p className="eyebrow">YOUR ONLINE WORKSHEET ISLAND</p><h1>Fill it in. Find out. Grow.</h1>
      <p>Grades 1–5 · {expandedWorksheets.length} full worksheets · Easy, Medium and Hard · 5–10 questions each</p>
      <p><a className="primary" href="/worksheets/my">My Worksheets · Continue saved work →</a></p>
      <p>Practising as <strong>{session.name}</strong> · {completedIn(expandedWorksheets)} full worksheets completed · {completedIn(legacyWorksheets)} earlier practices completed</p>
      {storagePanel}
      {storageError&&<p className="worksheet-warning" role="alert">{storageError}</p>}
    </header>}
    {!session.ready?<p role="status">Loading your worksheets…</p>:sheet?
      <section className="worksheet-workspace" aria-labelledby="worksheet-title">
        <div className="worksheet-tools"><button onClick={()=>open('')}>← All online worksheets</button><button onClick={()=>window.print()}>Print worksheet</button></div>
        <div className={`panel fun-sheet fun-${(sheet.subject||'').toLowerCase()}`}>
          <header className="fun-sheet-head">
            <span className="fun-sheet-emoji" aria-hidden="true">{SUBJECT_EMOJI[sheet.subject]||'✏️'}</span>
            <div>
              <p className="eyebrow">Grade {sheet.gradeLevel} · {sheet.subject} · {sheet.difficulty||'Quick practice'}</p>
              <h1 id="worksheet-title">{sheet.title}</h1>
              <p>{sheet.questions.length} questions · about {sheet.estimatedMinutes||sheet.questions.length+2} minutes. Answer them all, then tap <strong>Check my answers</strong>. Your work saves as you go.</p>
            </div>
          </header>
          <StarBar done={attempted} total={sheet.questions.length} checked={checked} correct={correct}/>
          {!sheet.difficulty&&<p className="worksheet-preserved">This is your original quick practice. Its questions and saved results are unchanged.</p>}
          {sheet.passage&&<div className="worksheet-passage fun-passage"><p className="fun-passage-title"><span aria-hidden="true">📜</span> Read the story first</p><blockquote>{sheet.passage}</blockquote></div>}
          {sheet.wordBank&&<div className="worksheet-passage fun-word-bank"><span>Word bank:</span> {sheet.wordBank.map(w=><span className="fun-chip" key={w}>{w}</span>)}<p className="muted">Use these words to answer the questions.</p></div>}
          {checked&&(()=>{const m=scoreMessage(correct,sheet.questions.length);return <div className={`fun-score ${correct===sheet.questions.length?'is-perfect':''}`}><span className="fun-score-emoji" aria-hidden="true">{m.emoji}</span><div><p className="fun-score-number">{correct} of {sheet.questions.length} correct</p><p>{m.text}</p></div></div>;})()}
          <form onSubmit={check}>
            <div className="worksheet-questions">{sheet.questions.map((q,i)=><QuestionCard key={`${sheet.id}-${q.id}`} sheet={sheet} q={q} i={i} value={answers[q.id]} onChange={value=>change(q,value)} checked={checked}/>)}</div>
            <div className="worksheet-actions">
              <button className="primary fun-check" type="submit" disabled={checked||attempted!==sheet.questions.length}>Check my answers <span aria-hidden="true">✨</span></button>
              {checked&&correct<sheet.questions.length&&<button type="button" className="primary" onClick={retry}>Try the tricky ones again <span aria-hidden="true">🔁</span></button>}
              {checked&&correct===sheet.questions.length&&<button type="button" className="primary" onClick={()=>open('')}>Pick another worksheet <span aria-hidden="true">→</span></button>}
              <button type="button" onClick={()=>persist(answers,checked)}>Save my work</button>
            </div>
            <p className="worksheet-result" role="status">{checked?`${correct} of ${sheet.questions.length} correct`:`${attempted} of ${sheet.questions.length} answered`}{!checked&&attempted<sheet.questions.length?` · ${sheet.questions.length-attempted} to go!`:''}{saveStatus?` · ${saveStatus}`:''}{notice?` ${notice}`:''}</p>
            {draft?.attempts>0&&<p className="muted">Best so far: {draft.best} of {sheet.questions.length} ★ · Tries: {draft.attempts}</p>}
          </form>
        </div>
        <aside className="fun-grownups" aria-label="For grown-ups: save progress">{storagePanel}</aside>
        <p className="worksheet-print-note">Name: ____________________ Date: ____________________</p>
        <p className="muted">Supplemental practice using the hub’s existing grades. Educator review pending.</p>
      </section>:<>
        <section className="panel worksheet-collections" aria-label="Worksheet collection">
          <div className="row">
            <button aria-pressed={collection==='full'} onClick={()=>chooseCollection('full')}>Full worksheets ({expandedWorksheets.length})</button>
            <button aria-pressed={collection==='earlier'} onClick={()=>chooseCollection('earlier')}>Earlier quick practice ({legacyWorksheets.length})</button>
          </div>
          <p>{collection==='full'?'Choose Easy (5 questions), Medium (8 questions) or Hard (10 questions). Each grade includes maths, English and science.':'Your original three-question worksheets, links, answers and best results are still here. New full worksheets have their own saved progress.'}</p>
        </section>
        <section className="panel worksheet-filters" aria-label="Find online worksheets">
          <label>Search worksheets<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try sentences, numbers or science"/></label>
          <label>Grade<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="">All grades</option>{[1,2,3,4,5].map(g=><option key={g} value={g}>Grade {g}</option>)}</select></label>
          <label>Subject<select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All subjects</option>{['Mathematics','English','Science'].map(s=><option key={s}>{s}</option>)}</select></label>
          {collection==='full'&&<label>Difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">All difficulties</option>{['Easy','Medium','Hard'].map(d=><option key={d}>{d}</option>)}</select></label>}
          <label>Worksheet type<select value={format} onChange={e=>setFormat(e.target.value)}><option value="">All types</option>{[...new Set(available.map(w=>w.format))].map(f=><option key={f}>{f}</option>)}</select></label>
          <button onClick={clearFilters}>Clear filters</button>
        </section>
        <p role="status">{filtered.length} online worksheets found</p>
        <div className="worksheet-grid">{filtered.map(w=>{
          const d=validDraft(w,session.book[w.id])?session.book[w.id]:null;
          const started=d&&Object.values(d.answers).some(v=>Array.isArray(v)?v.some(Boolean):!!v);
          return <article className="panel worksheet-card" key={w.id}>
            <p className="eyebrow">Grade {w.gradeLevel} · {w.subject} · {w.difficulty||'Earlier quick practice'}</p>
            <h2>{w.title}</h2><p>{w.format} · {w.questions.length} questions · About {w.estimatedMinutes} minutes</p>
            <p className="worksheet-card-progress">{d?.best===w.questions.length?'✓ Completed':started?'◐ In progress':'Ready to try'}{d?.attempts>0?` · Best ${d.best}/${w.questions.length}`:''}</p>
            <a href={w.href} className="primary" onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();open(w.id);}}>
              {started?'Continue worksheet':'Start worksheet'} →<span className="worksheet-sr"> Grade {w.gradeLevel} {w.difficulty||''}: {w.title}</span>
            </a>
          </article>;
        })}</div>
        {!filtered.length&&<p>No worksheets match yet. Clear a filter to see more.</p>}
        <aside className="panel"><h2>Explore your existing worksheet collections</h2>
          <p>The seven English levels and five maths skill levels are still available.</p>
          <div className="row"><a href="https://worksheets.atollingo.com/">English levels 1–7 →</a><a href="https://worksheets.mathlagoon.com/">Maths skill levels 1–5 →</a><a href="/library?type=Worksheet">Full worksheet library →</a></div>
        </aside>
      </>}
  </div></HubShell>;
}
