'use client';
import {useEffect,useState} from 'react';
import {getProfile} from '../utils/unifiedProgressTracker';
import {loadWorksheetBook,validDraft} from '../utils/worksheetProgress';
import {onlineWorksheets,expandedWorksheets,legacyWorksheets} from '../data/onlineWorksheets';
import '../screens/online-worksheets.css';
export default function WorksheetSpotlight(){
  const [recent,setRecent]=useState(null);
  useEffect(()=>{function refresh(){try{const book=loadWorksheetBook(localStorage,getProfile()?.studentId||'guest');const sheet=onlineWorksheets.filter(w=>validDraft(w,book[w.id])).sort((a,b)=>String(book[b.id].updatedAt).localeCompare(String(book[a.id].updatedAt)))[0];setRecent(sheet||null);}catch{setRecent(null);}}refresh();window.addEventListener('atollingo-change',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('atollingo-change',refresh);window.removeEventListener('storage',refresh);};},[]);
  return <section className="panel worksheet-spotlight" aria-labelledby="online-worksheet-title"><div><p className="eyebrow">WRITE · CHECK · CONTINUE</p><h2 id="online-worksheet-title">Answer worksheets online</h2><p>{expandedWorksheets.length} full maths, English and science worksheets for Grades 1–5. Choose Easy, Medium or Hard, with 5–10 questions each.</p><p className="muted">Your {legacyWorksheets.length} earlier quick practices and saved results remain available. Answers save in this browser for your selected learner. Guest practice works too.</p></div><div className="stack"><a className="primary" href="/worksheets">Explore online worksheets →</a>{recent&&<a href={recent.href}>Continue Grade {recent.gradeLevel}{recent.difficulty?` ${recent.difficulty}`:''}: {recent.title} →</a>}<a href="/library?type=Worksheet">Browse the full worksheet library</a></div></section>;
}
