'use client';
import {useState} from 'react';
import {appGroups} from '../data/appGroups';
import './app-islands.css';

const illustrations = {
  MathLagoon: 'mathlagoon', 'Math Explorer': 'explorer', 'Maths Worksheets': 'mathsheets',
  OceanLearn: 'english', OceanPlay: 'play', 'Atollingo Worksheets': 'worksheets', OceanArabic: 'arabic',
  'Math Market': 'mathmarket', RoboCalc: 'robocalc', 'Word Quest': 'wordquest',
  'Robot Rescue': 'robot', 'Code Quest': 'codequest', Colorwood: 'colorwood',
  Bloomora: 'bloomora',
};
const studioIcons = {
  'Science Lagoon':'science-lagoon', MathLagoon:'mathlagoon', 'Math Explorer':'math-explorer',
  'Math Lagoon Game Zone':'math-game-zone', OceanLearn:'english', OceanArabic:'arabic',
  'Solar System Scavenger Hunt':'solar-system', 'Island Habitat Rescue':'habitat-rescue',
  'Raindrop Adventure':'raindrop-adventure', 'Robot Rescue':'robot-rescue',
};
const subjectArt = {mathematics:'maths',science:'science',english:'english',arabic:'arabic'};
function StudioPicture({folder,name,size}) {
  return <picture><source type="image/webp" srcSet={`/assets/studio/${folder}/${name}-128.webp 128w, /assets/studio/${folder}/${name}-256.webp 256w`} sizes={`${size}px`}/><img src={`/assets/studio/${folder}/${name}-256.png`} alt="" width={size} height={size} decoding="async"/></picture>;
}

const appTypes = {
  'Math Lagoon Game Zone': ['learn','games'],
  'Science Lagoon Game Zone': ['games'],
  'Raindrop Adventure': ['games'],
  'Material Mission': ['games'],
  'Island Habitat Rescue': ['games'],
  'Solar System Scavenger Hunt': ['games'],
  'Science Lagoon': ['learn'],
  'Robot Rescue': ['games'], Colorworld: ['games'], Colorwood: ['games'], 'Code Quest': ['games'],
  'Math Market': ['games'], 'Word Quest': ['games'], RoboCalc: ['games'], Bloomora: ['games'],
  MathLagoon: ['learn','games'], 'Math Explorer': ['learn'], 'Maths Worksheets': ['worksheets'],
  OceanLearn: ['learn'], OceanPlay: ['games'], 'Atollingo Worksheets': ['worksheets'], OceanArabic: ['learn','games'],
};
const filters = [['learn','📚','Learning apps'],['games','🎮','Web games'],['worksheets','✏️','Worksheets'],['all','🏝️','All adventures']];
export default function AppIslands() {
  const [type,setType] = useState('learn');
  const groups = appGroups.map(group=>({...group,apps:group.apps.filter(([name])=>type==='all'||appTypes[name].includes(type))})).filter(group=>group.apps.length);
  const count = groups.reduce((total,group)=>total+group.apps.length,0);
  return <section id="apps" className="island-launcher" aria-labelledby="island-title">
    <div className="island-welcome">
      <div className="island-welcome-copy">
        <p className="eyebrow">WELCOME TO YOUR LEARNING ISLAND</p>
        <h1 id="island-title">Little explorers.<br/><em>Big discoveries.</em></h1>
        <p>Your home for learning apps, web games and printable adventures.</p>
        <a href="#island-subjects">Choose your adventure <span aria-hidden="true">↓</span></a>
      </div>
      <img className="island-greeter" src="/assets/apps/english.png" alt="A friendly dolphin welcomes you" width="140" height="140"/>
    </div>
    <div className="adventure-toolbar">
      <div><h2>What would you like to do?</h2><p>Choose a type, then pick a subject. Each card opens its own app.</p></div>
      <div className="adventure-filters" role="group" aria-label="Choose app type">{filters.map(([id,icon,label])=><button type="button" key={id} aria-pressed={type===id} onClick={()=>setType(id)}><span aria-hidden="true">{icon}</span> {label}</button>)}</div>
      <p className="adventure-count" role="status">{count} {count===1?'app':'apps'} to explore · Open directly, no hub sign-in needed</p>
    </div>
    <div id="island-subjects" className="island-subjects">
      {groups.map(group => <section className={`subject-island island-${group.id}`} key={group.id} aria-labelledby={`apps-${group.id}`}>
        <h2 id={`apps-${group.id}`} style={{display:'flex',alignItems:'center',gap:8}}>{subjectArt[group.id] && <StudioPicture folder="islands" name={subjectArt[group.id]} size={40}/>} {group.title}</h2>
        <div className="island-apps">
          {group.apps.map(([name,description,href,icon]) => <a className="island-app" href={href} key={name}>
            <div className="island-app-picture">
              {studioIcons[name] ? <StudioPicture folder="icons" name={studioIcons[name]} size={88}/> : illustrations[name] ? <img src={`/assets/apps/${illustrations[name]}.png`} alt="" width="88" height="88" decoding="async"/> : <strong style={{fontSize:48}} aria-hidden="true">{icon}</strong>}
            </div>
            <div className="island-app-copy"><h3>{name}</h3><p>{description}</p><small className="app-domain">{new URL(href).hostname}</small><span className="island-open">{type==='games'?'Play now':type==='worksheets'?'Open worksheets':'Open app'} <span aria-hidden="true">→</span></span></div>
          </a>)}
        </div>
      </section>)}
    </div>
  </section>;
}
