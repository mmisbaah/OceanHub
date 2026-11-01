import { districtLayouts } from "./district-layouts.js";
import { districtBuilding, districtProps } from "./district-art.js";
import { neighborhoodLifeSVG } from "./neighborhood-life.js";
import { landscapes,landscapeSVG } from './district-landscape.js';
// Fictional places inspired by Maldivian inhabited islands, not replicas of real sites.
export const districts = {
  bubble: [
    ["Fisherfolk lane", "A working waterfront with boat sheds and sandy home lanes.", "harbor", ["Boat shed", "Bait house", "Net workshop", "Fish landing", "Harbor school"]],
    ["Tidepool village", "Whitewashed courtyard homes around a sheltered tide pool.", "pool", ["Pool keeper", "Shell classroom", "Coir workshop", "Shore house", "Tide station"]],
    ["Lookout heights", "A curving coastal road leads to the reef observation tower.", "lookout", ["Lookout tower", "Chart house", "Signal hut", "Ocean library", "Weather station"]],
    ["Lagoon-side homes", "Palm-shaded homes and a beach pavilion face the blue lagoon.", "crescent", ["Lagoon school", "Sail loft", "Beach pavilion", "Ferry office", "Seafarer house"]],
  ],
  coral: [
    ["Nursery waterfront", "A nursery boardwalk joins coral tanks and marine workshops.", "boardwalk", ["Nursery lab", "Fragment house", "Water station", "Dive store", "Reef classroom"]],
    ["Garden courtyards", "Garden lanes weave between shaded homes and restoration beds.", "garden", ["Garden school", "Seed house", "Planter workshop", "Field station", "Garden pavilion"]],
    ["Science quarter", "A compact research village with a central sampling courtyard.", "square", ["Reef laboratory", "Sample store", "Ocean classroom", "Research house", "Survey office"]],
    ["Restoration hamlet", "A quiet cove with coral growing frames and a curved shore lane.", "cove", ["Restoration hall", "Reef nursery", "Dive house", "Water lab", "Volunteer home"]],
  ],
  market: [
    ["Coconut avenue", "A village market among coconut palms and produce gardens.", "avenue", ["Coconut stall", "Fruit shop", "Coir house", "Palm workshop", "Market school"]],
    ["Harbor bazaar", "Ferry arrivals meet colorful shops along the quay.", "quay", ["Ferry office", "Fish market", "Sail shop", "Island café", "Trading store"]],
    ["Village square", "Shops, homes and a community pavilion surround a paved square.", "plaza", ["Trading hall", "Cloth shop", "Village café", "Craft house", "Community hall"]],
    ["Artisan lanes", "Narrow lanes connect craft courtyards and shaded shopfronts.", "lanes", ["Shell craft shop", "Lacquer studio", "Mat workshop", "Coir store", "Artisan school"]],
  ],
  treasure: [
    ["Heritage quarter", "Old stone walls and sandy courtyards surround a heritage garden.", "heritage", ["Heritage house", "Archive room", "Stone workshop", "History school", "Garden pavilion"]],
    ["Navigator village", "A compass court links mapmakers and a coastal signal tower.", "compass", ["Chart workshop", "Compass house", "Signal tower", "Navigator school", "Voyage archive"]],
    ["Expedition hamlet", "An explorer village with field shelters beside a palm trail.", "camp", ["Field station", "Supply house", "Map shelter", "Explorer school", "Camp pavilion"]],
    ["Grove courtyards", "A green village of walled gardens and winding paths.", "grove", ["Grove school", "Garden house", "Story pavilion", "Keeper cottage", "Discovery hall"]],
  ],
  turtle: [
    ["Nesting village", "Homes sit back from a protected beach and marked nesting areas.", "dunes", ["Ranger house", "Nest watch", "Beach classroom", "Visitor pavilion", "Dune station"]],
    ["Rescue quarter", "A sanctuary village arranged around rehabilitation pools.", "rescue", ["Rescue clinic", "Pool station", "Care house", "Marine school", "Sanctuary office"]],
    ["Hatchling hamlet", "Low wooden walkways keep foot traffic clear of the hatchling route.", "trail", ["Hatchling school", "Trail shelter", "Ranger station", "Care cottage", "Beach pavilion"]],
    ["Sanctuary waterfront", "A sheltered bay with a visitor center and protected lagoon.", "sanctuary", ["Visitor center", "Lagoon clinic", "Watch house", "Conservation school", "Sanctuary hall"]],
  ],
};

export function neighborhoodFor(id, number, grade=1) {
  const [name, description, kind, buildings] = districts[id][number - 1];
  const islandIndex = Object.keys(districts).indexOf(id);
  const layout=districtLayouts[kind],dockX=landscapes[kind][0];
  const road=layout.road.replace(/^M390 755/,`M${dockX} 755Q${dockX} 680 390 650`);
  return { name, description, kind, buildings, ...layout,road,dockX,islandIndex, number, grade,placeIds:buildings.map((_,i)=>`${id}:area${number}:place${i+1}`) };
}
const roofColors = ["#438ba1", "#c57973", "#c39b49", "#6b8b65", "#7b799b"];
function palm(x,y,s=1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M8 32Q-4 5 0-7" fill="none" stroke="#997343" stroke-width="7"/><g fill="#397d50" stroke="#235e42" stroke-width="1.4">${Array.from({length:7},(_,i)=>`<path transform="rotate(${i*51})" d="M0 0Q-33-29-45 0Q-20-7 0 0Q-10-27 3-37Q12-15 0 0Z"/>`).join("")}</g><circle r="5" fill="#c7aa60"/></g>`;
}
export function dhoniSVG(sail="#fff8df", hull="#9b532e") {
  return `<g class="moored-dhoni"><path d="M-25 7Q0 27 30 0Q20 38-21 27Z" fill="${hull}" stroke="#553b29" stroke-width="2"/><path d="M29 1Q44-15 36-28Q34-34 30-27" fill="none" stroke="${hull}" stroke-width="5" stroke-linecap="round"/><path d="M-3 13V-58" stroke="#786443" stroke-width="3"/><path d="M-6-54L-37 8H-6Z M1-51L29 8H1Z" fill="${sail}" stroke="#b8c9ba" stroke-width="1.4"/><path d="M-21 21L20 12" stroke="#eac78b" stroke-width="2"/></g>`;
}
export function neighborhoodSVG(d, sail, hull) {
  const color = roofColors[d.islandIndex];
  const coast = `M0 645Q155 ${510+d.number*12} 315 640T800 570V800H0Z`;
  const route = d.road;
  let features = "";
  if (["pool","rescue","sanctuary","cove"].includes(d.kind))
    features += `<ellipse cx="380" cy="355" rx="85" ry="57" fill="#d6dfcb" stroke="#ffefd0" stroke-width="12"/><ellipse cx="380" cy="355" rx="70" ry="43" fill="#56b7b4"/><path d="M330 355Q380 330 430 355" fill="none" stroke="#c2f4e0" stroke-width="3"/>`;
  else if (["square","plaza","compass","heritage"].includes(d.kind))
    features += `<rect x="315" y="285" width="150" height="130" rx="20" fill="#d3c7aa" stroke="#f9edcf" stroke-width="7"/><path d="M390 302L410 350L390 396L370 350Z" fill="${color}"/><path d="M330 350H450M390 295V405" stroke="#f5efda" stroke-width="3"/>`;
  else if (["garden","grove","avenue"].includes(d.kind))
    features += Array.from({length:6},(_,i)=>`<rect x="${320+(i%2)*78}" y="${280+Math.floor(i/2)*40}" width="65" height="28" rx="5" fill="#759958" stroke="#ead6a2" stroke-width="5"/><path d="M${330+(i%2)*78} ${294+Math.floor(i/2)*40}h45" stroke="#b3c976" stroke-width="4"/>`).join("");
  else if (["lookout","trail","dunes"].includes(d.kind))
    features += `<path d="M315 405Q400 220 460 410" fill="none" stroke="#bca472" stroke-width="20"/><path d="M315 405Q400 220 460 410" fill="none" stroke="#f9e8b8" stroke-width="13" stroke-dasharray="3 5"/>`;
  else features += `<ellipse cx="390" cy="350" rx="76" ry="51" fill="#d5c49a"/><path d="M340 350H440M390 320V385" stroke="#f7e8bc" stroke-width="14"/>`;
  if (["nursery","boardwalk","cove"].includes(d.kind))
    features += `<g stroke="#ecb2a0" stroke-width="5">${[0,1,2].map(i=>`<path d="M${565+i*60} 711v-35m0 18l-12-12m12 4l12-13"/>`).join("")}</g>`;
  if (["dunes","trail","sanctuary"].includes(d.kind))
    features += `<g fill="#6c8f60" stroke="#e5d6a7" stroke-width="2">${[0,1,2,3].map(i=>`<ellipse cx="${110+i*38}" cy="${615+i%2*15}" rx="10" ry="14"/><circle cx="${110+i*38}" cy="${596+i%2*15}" r="5"/>`).join("")}</g>`;
  // Recognizable local uses make districts differ beyond their roof colours.
  if(d.kind==="harbor") features+=`<g stroke="#477c74" stroke-width="2"><path d="M310 306H465V390H310Z" fill="#c3b98b"/>${[0,1,2,3,4,5].map(i=>`<path d="M${310+i*30} 306V390M310 ${306+i*16}H465"/>`).join("")}</g><path d="M324 340Q385 310 450 340Q410 385 350 367Z" fill="#a47348" stroke="#72533d" stroke-width="4"/>`;
  if(d.kind==="lookout") features+=`<path d="M365 398L375 296H411L424 398M372 342H418M367 376H422" fill="#d4c69e" stroke="#8c7851" stroke-width="5"/><path d="M355 295L393 265L432 295Z" fill="${color}"/><rect x="369" y="297" width="48" height="25" fill="#a0d2c5" stroke="#756f54" stroke-width="4"/>`;
  if(d.kind==="heritage") features+=`<g fill="#a5ae96" stroke="#718475" stroke-width="3"><path d="M350 386V310H370V386Z M410 386V310H430V386Z"/><path d="M340 310Q390 265 440 310V323H420Q390 295 360 323H340Z"/></g>`;
  if(d.kind==="camp") features+=`<path d="M320 390L360 305L402 390Z" fill="#dfbe7d" stroke="#7e8059" stroke-width="4"/><path d="M355 390L361 338L377 390Z" fill="#546d53"/><path d="M400 383L437 318L473 383Z" fill="#c29d69" stroke="#7e8059" stroke-width="4"/>`;
  if(d.kind==="crescent") features+=`<g stroke="#7c6a43" stroke-width="5"><path d="M340 397V337M435 397V337M333 380H443"/><path d="M325 337L386 295L450 337Z" fill="#be9d62"/></g><path d="M342 350H434M346 360H430" stroke="#d8c090" stroke-width="4"/>`;
  if(d.kind==="lanes") features+=`<rect x="332" y="300" width="115" height="85" rx="4" fill="#cfad6c" stroke="#f5e1ad" stroke-width="5"/>${[0,1,2,3,4,5,6].map(i=>`<path d="M${340+i*16} 307V378M339 ${308+i*10}H439" stroke="${i%2?'#96784b':'#ead396'}" stroke-width="5"/>`).join("")}`;
  if(d.kind==="rescue") features+=`<rect x="345" y="340" width="70" height="25" fill="#f9f1d7"/><rect x="367" y="318" width="25" height="70" fill="#f9f1d7"/>`;
  if(d.kind==="quay") features+=`<path d="M85 625H715" stroke="#a3b7a5" stroke-width="24"/><path d="M85 625H715" stroke="#e2d3ad" stroke-width="14"/>`;
  return `<svg class="neighborhood-art" viewBox="0 0 800 800" aria-hidden="true">${landscapeSVG(d)}<path d="${route}" fill="none" stroke="#bdad83" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/><path d="${route}" fill="none" stroke="#efe0b5" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>${d.points.map(([x,y])=>`<path d="M${x} ${y+65}V${y+95}" stroke="#f4e7c4" stroke-width="13"/>`).join("")}${features}${[[70,100],[310,72],[700,120],[65,340],[735,320],[70,550],[715,550],[300,420],[485,85]].map(([x,y],i)=>palm(x+(d.number*13+i*7)%25,y,.7+(i%3)*.1)).join("")}${neighborhoodLifeSVG(d,"ground")}${districtProps(d)}${d.points.map(([x,y],i)=>districtBuilding(x,y,d.islandIndex,i,d.types[i],{placeId:d.placeIds[i],grade:d.grade,area:d.number,equipment:d.props[i%d.props.length],complete:d.completedPlaces?.[i]})).join("")}<path d="M${d.dockX} 660V775M${d.dockX-15} 660V775M${d.dockX+15} 660V775" stroke="#8d724e" stroke-width="8"/><path d="${Array.from({length:7},(_,i)=>`M${d.dockX-16} ${670+i*15}H${d.dockX+16}`).join(" ")}" stroke="#d6b88b" stroke-width="5"/><path d="M${d.dockX-15} 748L${d.dockX-108} 745" stroke="#f4e9bf" stroke-width="2"/><g transform="translate(${d.dockX-110} 735) scale(1.1)">${dhoniSVG(sail,hull)}</g>${neighborhoodLifeSVG(d,"sky-water")}</svg>`;
}
