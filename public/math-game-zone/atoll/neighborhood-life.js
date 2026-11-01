import {motionPhase,actorPose} from './actor-motion.js';
function person(color) {
  const legs='<g class="actor-steps" stroke="#4d5650" stroke-width="4" stroke-linecap="round"><path class="actor-leg-left" d="M-4 8V16"/><path class="actor-leg-right" d="M4 8V16"/></g>';
  const shadow='<ellipse cy="16" rx="10" ry="4" fill="#224f4130"/>';
  const torso=`<ellipse cy="2" rx="8" ry="10" fill="${color}"/>`;
  const front=`${shadow}${legs}${torso}<path d="M-9-2L-12 7M9-2L12 7" stroke="#bf926b" stroke-width="4" stroke-linecap="round"/><circle cy="-10" r="6" fill="#c79771"/><path d="M-6-12Q0-21 6-12" fill="#4c4537"/><path d="M-3-9h1M2-9h1" stroke="#544c3b" stroke-width="1.5"/>`;
  const back=`${shadow}${legs}${torso}<circle cy="-10" r="6" fill="#4c4537"/><path d="M-5-1H5V8H-5Z" fill="#a8b894" stroke="#6e8c77" stroke-width="1.5"/>`;
  const side=`${shadow}${legs}<ellipse cy="2" rx="6" ry="10" fill="${color}"/><path d="M0-2L3 8" stroke="#bf926b" stroke-width="4" stroke-linecap="round"/><circle cx="1" cy="-10" r="6" fill="#c79771"/><path d="M-5-10Q-5-21 5-14L0-11V-5H-4Z" fill="#4c4537"/><path d="M6-12L9-9L5-8" fill="#c79771"/><circle cx="5" cy="-11" r="1" fill="#4d4c3b"/>`;
  return `<g data-pose="south">${front}</g><g data-pose="north">${back}</g><g data-pose="east">${side}</g><g data-pose="west" transform="scale(-1 1)">${side}</g>`;
}
const cat = `<path class="actor-tail" d="M-11 2Q-28-12-19-17" fill="none" stroke="#b88e5e" stroke-width="5" stroke-linecap="round"/><ellipse rx="13" ry="7" fill="#d4b184"/><path d="M5-6L6-14L13-9L20-13L20-3Z" fill="#d4b184"/><ellipse cx="13" cy="-2" rx="9" ry="8" fill="#d4b184"/><path d="M-5-6V5M0-6V5" stroke="#9b7954" stroke-width="2"/><circle cx="13" cy="-5" r="1.4" fill="#355954"/><path d="M-9 5V10M7 5V10" stroke="#b88e5e" stroke-width="4"/>`;
function catPoses(side,color) {
  const vertical=`<path class="actor-tail" d="M0 10Q13 24 5 30" fill="none" stroke="#b88e5e" stroke-width="4" stroke-linecap="round"/><ellipse rx="7" ry="13" fill="${color}"/><path d="M-8-12L-8-26L-1-21L7-26L8-12Z" fill="${color}"/><ellipse cy="-16" rx="9" ry="8" fill="${color}"/><path d="M-6-3H6M-6 3H6" stroke="#9b7954" stroke-width="2"/><circle cx="-4" cy="-18" r="1.3" fill="#355954"/><circle cx="4" cy="-18" r="1.3" fill="#355954"/>`;
  return `<g data-pose="east">${side}</g><g data-pose="west" transform="scale(-1 1)">${side}</g><g data-pose="north">${vertical}</g><g data-pose="south" transform="rotate(180)">${vertical}</g>`;
}
const bird = `<ellipse rx="9" ry="4" fill="#f5f5df"/><path class="actor-wing" d="M-2-2Q-10-30-25-24L-8 3Z M-2 2Q-10 30-25 24L-8-3Z" fill="#f1f4df" stroke="#7d9d94" stroke-width="1.2"/><path d="M8-2L16 0L8 2M-8-2L-20-8L-17 0L-20 8L-8 2" fill="#c7cfb6"/>`;
const fish = (color) => `<path class="actor-tail" d="M-8 0L-21-10L-20 10Z" fill="${color}"/><ellipse rx="15" ry="6" fill="${color}"/><path d="M0-4L-6-12L9-4M-1 4L-5 11L9 4" fill="${color}" opacity=".75"/><circle cx="10" cy="-1" r="1.5" fill="#244d59"/><path d="M3-5Q-1 0 3 5" fill="none" stroke="#e2f6dc" stroke-width="2"/>`;
function moving(type, path, duration, offset, art, scale=1,behavior='travel') {
  return `<g data-actor="${type}" data-behavior="${behavior}" data-route="${path}" data-duration="${duration}" data-offset="${offset}" data-facing="south"><g class="actor-heading"><g transform="scale(${scale})">${art}</g></g></g>`;
}
export function lifeProfile(d){
  const index=d.islandIndex*4+d.number-1;
  return {index,people:3+index%5,cats:1+index%3,birds:1+index%4,fish:3+index%7,shift:(index*17)%95,speed:34+index,catPattern:index%4,birdType:index%3,fishType:index%4};
}
export function neighborhoodLifeSVG(d,layer='all') {
  const p=lifeProfile(d);
  const streets=d.road.split(/(?=M)/).filter(p=>p.trim().startsWith('M'));
  const workItems=[
    '<rect x="5" y="-2" width="12" height="14" rx="2" fill="#f2dfa7"/><path d="M8 2H14M8 6H14" stroke="#5d8e88"/>',
    '<ellipse cx="12" cy="8" rx="9" ry="7" fill="#bd9d65"/><path d="M5 6Q12-10 20 6" stroke="#e5d2a1" stroke-width="2" fill="none"/>',
    '<path d="M11 12V-13M6-13H18" stroke="#ac996f" stroke-width="4"/>',
    '<rect x="7" y="1" width="12" height="10" fill="#84b6ac"/><path d="M19 2L28-4" stroke="#84b6ac" stroke-width="4"/>',
    '<path d="M7 4L17-2L22 9L12 15Z" fill="#b6d4c2" stroke="#6f9f93"/>',
  ];
  const walkers=Array.from({length:p.people},(_,i)=>moving("person",streets[i%streets.length],p.speed+i*7,(i*11+d.number*9)%30,person(["#f1ce84","#adcfcd","#db9c80","#b2c78a","#8aadc2"][(i+p.index)%5])+workItems[(i+p.index)%5],1.25,i===0?'walk':i%2?'deliver':'work-patrol')).join('');
  const catColors=['#d4b184','#d6d5c5','#858b80','#b99d83'];
  const cats=Array.from({length:p.cats},(_,i)=>{
    const color=catColors[(p.catPattern+i)%4];
    const art=catPoses(cat.replaceAll('#d4b184',color)+`<path d="M-5-5L-2 4M1-5L4 4" stroke="${p.catPattern%2?'#ede5c5':'#9f805a'}" stroke-width="3"/>`,color);
    return moving('cat',streets[(i+1)%streets.length],55+p.index+i*9,18+i*27,art,1+i*.12,i===0?'stroll':'explore-rest');
  }).join('');
  const birds=Array.from({length:p.birds},(_,i)=>moving("bird",`M-45 ${80+i*135+p.shift}Q${210+p.index*5} ${90+i*75+p.shift} ${430+p.index*3} ${70+i*150+p.shift}T850 ${130+i*145+p.shift}`,28+p.index+i*7,6+i*9,`<g transform="scale(${1+p.birdType*.15} ${1-p.birdType*.12})">${bird}</g>`,1.15,i===0?'fly':i%2?'perch-flight':'flock')).join('');
  const fishes=Array.from({length:p.fish},(_,i)=>moving("fish",i%2?`M${510+p.index} ${745+i*3}Q${630+p.index*2} ${765+i*2} 775 ${750+i*3}Q650 ${790-i} ${510+p.index} ${745+i*3}`:`M${25+p.index} ${745+i*3}Q${110+p.index*3} ${770+i*2} 205 ${750+i*3}Q120 ${790-i} ${25+p.index} ${745+i*3}`,20+p.index+i*3,i*5,`<g transform="scale(${1+p.fishType*.12} ${1-p.fishType*.08})">${fish(['#d2dfad','#719fa3','#a4c4b6','#c9c78c'][(i+p.index)%4])}${p.fishType%2?'<path d="M-3-5V5M3-5V5" stroke="#ecedc9" stroke-width="2"/>':''}</g>`,.95,'school')).join('');
  return `<g class="neighborhood-life" pointer-events="none">${layer==='all'||layer==='ground'?walkers+cats:''}${layer==='all'||layer==='sky-water'?birds+fishes:''}</g>`;
}

const tracks=new Map();
function sampleRoute(route) {
  if(tracks.has(route))return tracks.get(route);
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',route);
  const length=path.getTotalLength();
  const points=Array.from({length:513},(_,i)=>{const p=path.getPointAtLength(length*i/512);return {x:p.x,y:p.y};});
  if(tracks.size>=256)tracks.delete(tracks.keys().next().value);
  tracks.set(route,points);return points;
}
// One capped frame loop per visible village. Cached route samples provide both
// positions and facing, including the actual direction of a return journey.
export function mountNeighborhoodLife(root,{calm=false}={}) {
  const svg=root.querySelector('.neighborhood-art'),map=root.querySelector('.neighborhood-map');
  const button=root.querySelector('[data-pause-life]'),preference=matchMedia('(prefers-reduced-motion: reduce)');
  const actors=[...svg.querySelectorAll('[data-actor]')].map(el=>({el,heading:el.querySelector('.actor-heading'),type:el.dataset.actor,behavior:el.dataset.behavior,duration:Number(el.dataset.duration),offset:Number(el.dataset.offset),track:sampleRoute(el.dataset.route),pose:{facing:'south',angle:0}}));
  let onScreen=true,userPaused=false,stopped=false,paused=true,raf=null,elapsed=0,last=0,painted=0;
  function draw(seconds){
    svg.dataset.actorTime=String(seconds);
    for(const a of actors){
      const phase=motionPhase(seconds,a.duration,a.offset,a.behavior,a.type);
      const pose=actorPose(a.track,phase,a.pose);a.pose=pose;
      a.el.setAttribute('transform',`translate(${pose.x} ${pose.y})`);
      a.el.dataset.facing=pose.facing;a.el.dataset.moving=String(pose.moving);a.el.dataset.travelSign=String(phase.sign);
      a.heading.setAttribute('transform',a.type==='person'||a.type==='cat'?'rotate(0)':`rotate(${pose.angle})`);
    }
  }
  function frame(now){
    raf=null;if(stopped||paused)return;
    elapsed+=Math.max(0,(now-last)/1000);last=now;
    if(now-painted>=1000/30){draw(elapsed);painted=now;}
    raf=requestAnimationFrame(frame);
  }
  function update(){
    if(stopped)return;
    const forced=preference.matches||calm;
    paused=document.hidden||!onScreen||forced||userPaused;
    map.dataset.lifePaused=String(paused);
    if(raf!==null){cancelAnimationFrame(raf);raf=null;}
    // Preserve the existing SVG lifecycle contract for other decorative SVG effects.
    if(paused)svg.pauseAnimations();else{svg.unpauseAnimations();last=performance.now();painted=last;raf=requestAnimationFrame(frame);}
    if(button){button.disabled=forced;button.setAttribute('aria-pressed',String(userPaused||forced));button.textContent=forced?'Village life · still':userPaused?'▶ Play village life':'Ⅱ Pause village life';button.setAttribute('aria-label',forced?'Village life is still for reduced motion or calm mode':userPaused?'Play village life':'Pause village life');}
  }
  const toggle=()=>{userPaused=!userPaused;update();};
  const observer=new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;update();});
  draw(0);observer.observe(map);document.addEventListener('visibilitychange',update);preference.addEventListener('change',update);button?.addEventListener('click',toggle);update();
  const dispose=()=>{stopped=true;if(raf!==null)cancelAnimationFrame(raf);raf=null;svg.pauseAnimations();map.dataset.lifePaused='true';observer.disconnect();document.removeEventListener('visibilitychange',update);preference.removeEventListener('change',update);button?.removeEventListener('click',toggle);};
  // Deterministic scene scrubbing also lets browser regressions test both journey legs.
  dispose.seek=seconds=>{if(stopped)return;elapsed=Math.max(0,seconds);last=performance.now();draw(elapsed);};
  return dispose;
}
