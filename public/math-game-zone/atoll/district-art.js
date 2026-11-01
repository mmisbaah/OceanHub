import { renderProp } from "./prop-art.js";
import {outcomeSVG} from './world-outcomes.js';
const roofs=["#438ba1","#c57973","#c39b49","#6b8b65","#7b799b"];
export function districtBuilding(x,y,island,index,type,identity={}) {
  const roof=roofs[(island+index%2)%roofs.length];
  const widths={boatshed:130,longhouse:142,school:132,lab:128,pavilion:104,tower:68,stall:92,tent:110,clinic:130};
  const w=widths[type]||102;
  let body=`<rect x="${-w/2-10}" y="-24" width="${w+20}" height="102" rx="7" fill="#e6d4a7" stroke="#f9ebc9" stroke-width="4"/><rect x="${-w/2+5}" y="-3" width="${w}" height="67" fill="#244537" opacity=".2"/><rect x="${-w/2}" y="-12" width="${w}" height="70" fill="#f1e4c2"/>`;
  if(type==="tower") body+=`<path d="M-25 60L-20-8H20L25 60M-23 32H23" fill="#c5c2a3" stroke="#758576" stroke-width="4"/><rect x="-31" y="-12" width="62" height="28" fill="#8bc2bd" stroke="#f5e9cc" stroke-width="6"/><path d="M-43-13L0-43L43-13Z" fill="${roof}"/>`;
  else if(type==="pavilion" || type==="stall") body+=`<path d="M-43 60V4M43 60V4M-43 47H43" stroke="#7e6a49" stroke-width="7"/><path d="M-60 5L0-37L60 5L45 20H-45Z" fill="${type==="pavilion"?'#bb9c65':roof}" stroke="#8e7952" stroke-width="2"/>${type==="stall"?'<path d="M-48 20H48V37H-48Z" fill="#f6e8c2"/><path d="M-35 20V37M-10 20V37M15 20V37M40 20V37" stroke="#bf7562" stroke-width="12"/><rect x="-38" y="45" width="76" height="15" fill="#967345"/><g fill="#b6bc66"><circle cx="-23" cy="42" r="7"/><circle cx="0" cy="42" r="7"/><circle cx="23" cy="42" r="7"/></g>':'<path d="M-35 29H35M-35 37H35" stroke="#d7bd85" stroke-width="4"/>'}`;
  else if(type==="tent") body+=`<path d="M-60 55L0-42L60 55Z" fill="#c8ac6d" stroke="#78855e" stroke-width="4"/><path d="M-13 55L0-12L20 55Z" fill="#455f4f"/><path d="M-70 62L0-42L70 62" fill="none" stroke="#f8e6b7" stroke-width="2"/>`;
  else if(type==="lab" || type==="clinic" || type==="utility") body+=`<rect x="${-w/2-6}" y="-25" width="${w+12}" height="35" rx="3" fill="${roof}" stroke="#4e746f" stroke-width="3"/><path d="M${-w/2+4}-18H${w/2-4}M${-w/2+4}-7H${w/2-4}" stroke="#b4d1cf" stroke-width="2"/><rect x="${-w/2+8}" y="18" width="${w-16}" height="24" fill="#72b5b5" stroke="#f5ebcb" stroke-width="4"/><path d="M-26 18V42M0 18V42M26 18V42" stroke="#e4ead5" stroke-width="3"/>${type==='clinic'?'<path d="M-6-22H6V4H-6ZM-13-15H13V-3H-13Z" fill="#fff4df"/>':'<rect x="-23" y="-21" width="46" height="26" fill="#315875" stroke="#9dc7ce" stroke-width="2"/><path d="M-8-20V4M8-20V4M-22-9H22" stroke="#9dc7ce"/>'}`;
  else if(type==="greenhouse") body+=`<path d="M-58 6L0-33L58 6V50H-58Z" fill="#91c7ab" fill-opacity=".8" stroke="#eff4d4" stroke-width="4"/><path d="M-30-12V50M0-31V50M30-12V50M-55 15H55" stroke="#e9f3cd" stroke-width="3"/><g fill="#4b8a57"><circle cx="-30" cy="34" r="12"/><circle cx="0" cy="34" r="12"/><circle cx="30" cy="34" r="12"/></g>`;
  else {
    body+=`<path d="M${-w/2-8} 6L0-31L${w/2+8} 6V25H${-w/2-8}Z" fill="${type==='heritage'?'#a9a27b':roof}" stroke="#587466" stroke-width="2"/><path d="M0-29V23M${-w/2-5} 7H${w/2+5}" stroke="#ebedd080" stroke-width="2"/>`;
    body+=type==='boatshed'?'<rect x="-39" y="21" width="78" height="39" fill="#395e53"/><path d="M-33 45Q0 24 33 45L22 56H-22Z" fill="#ad8554"/>':`<path d="M-8 58V32H8V58" fill="#477f7c"/><g fill="#81b7b1" stroke="#f6edcf" stroke-width="3"><rect x="${-w/2+10}" y="32" width="21" height="18"/><rect x="${w/2-31}" y="32" width="21" height="18"/></g>`;
    if(type==='school')body+='<rect x="-33" y="-8" width="66" height="22" rx="3" fill="#f3e6bc"/><path d="M-20-3Q-8-7 0 0Q8-7 20-3V8Q8 4 0 10Q-8 4-20 8Z" fill="#417e90"/>';
    if(type==='cafe')body+='<path d="M-57 20H57V34H-57Z" fill="#f6e7bb"/><path d="M-40 20V34M-10 20V34M20 20V34M50 20V34" stroke="#b46b57" stroke-width="15"/><circle cx="-57" cy="53" r="12" fill="#ad8b56"/>';
    if(type==='workshop')body+='<path d="M-35 20L-20 36M-20 20L-35 36" stroke="#ead8a5" stroke-width="5"/><rect x="22" y="43" width="28" height="17" fill="#9b7c4e"/>';
  }
  if(type==='store')body+='<rect x="-37" y="14" width="74" height="17" fill="#ebdba8"/><path d="M-28 19H-12M0 19H27" stroke="#598778" stroke-width="3"/><rect x="-45" y="41" width="22" height="23" fill="#b99d65"/>';
  if(identity.placeId){
    // Each named place has a functional courtyard and a stable architectural variant.
    const equipment=identity.equipment;
    body+=`<g transform="translate(${index%2?-68:68} 32) scale(.38)">${renderProp(equipment)}</g>`;
    const roofStyle=identity.area%4;
    if(roofStyle===0)body+='<path d="M-38-13L0-40L38-13" fill="none" stroke="#e3d3a5" stroke-width="4"/>';
    if(roofStyle===1)body+='<rect x="-17" y="-24" width="34" height="20" fill="#a2c4b6" stroke="#f5e8bd" stroke-width="3"/>';
    if(roofStyle===2)body+='<path d="M-47 32H47M-42 31V60M42 31V60" stroke="#c3aa77" stroke-width="4"/>';
    if(roofStyle===3)body+='<path d="M-28-25H28L37-16H-37Z" fill="#d9c699"/>';
    const stage=identity.complete?(identity.grade||1):1;
    const stageArt=[
      '<path d="M-25 69H25" stroke="#ac9061" stroke-width="5"/>',
      '<path d="M-35 68H35M-28 68V57M28 68V57" stroke="#c8b075" stroke-width="5"/>',
      '<rect x="-40" y="-22" width="25" height="17" fill="#79adb1" stroke="#edf0c9" stroke-width="2"/>',
      '<path d="M28-21H49L54-5H24Z" fill="#416984" stroke="#acd5d2" stroke-width="2"/><path d="M39-20V-6M27-13H51" stroke="#acd5d2"/>',
      '<path d="M-45 63V46M45 63V46M-45 45H45" stroke="#9d8555" stroke-width="4"/><path d="M-40 44Q0 17 40 44" fill="#e0c98e"/>',
    ];body+=stageArt[stage-1];
  }
  if(identity.complete)body+='<path d="M48 18V-38" stroke="#8f794f" stroke-width="4"/><path d="M50-37H78V-15H50Z" fill="#5f9c71" stroke="#e4edbe" stroke-width="2"/><path d="M56-27L62-21L72-31" fill="none" stroke="#f9ecc0" stroke-width="3"/>';
  if(identity.complete)body+=outcomeSVG(['bubble','coral','market','treasure','turtle'][island]);
  return `<g data-building-type="${type}" ${identity.placeId?`data-place-id="${identity.placeId}" data-stage="${identity.grade}" data-project-complete="${!!identity.complete}"`:''} transform="translate(${x} ${y})">${body}</g>`;
}
export function districtProps(d) {
  const candidates=[[300,330],[495,385],[85,565],[705,115],[300,450],[505,600],[90,110],[710,580]];
  const spots=candidates.filter(([x,y])=>d.points.every(([a,b])=>Math.hypot(a-x,b-y)>130));
  return d.props.map((type,i)=>{
    const [x,y]=spots[i]||[75+i*300,110];const art=renderProp(type);
    return `<g data-local-item="${type}" transform="translate(${x} ${y})">${art}</g>`;
  }).join('');
}
