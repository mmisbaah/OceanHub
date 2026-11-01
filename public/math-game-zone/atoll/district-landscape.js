export const landscapes={
  harbor:[245,'M0 612H300L340 667H570L610 615H800V800H0Z','#c8d0ae'],
  pool:[530,'M0 655Q140 555 290 658T570 650Q710 560 800 640V800H0Z','#c3d3a4'],
  lookout:[610,'M0 710Q260 620 440 660Q640 710 700 540L800 380V800H0Z','#9eb58a'],
  crescent:[190,'M0 535Q160 690 400 655Q610 540 800 620V800H0Z','#b8c79a'],
  boardwalk:[390,'M0 635H315L355 300H425L475 635H800V800H0Z','#8fc2ad'],
  garden:[570,'M0 700Q150 675 290 695T800 685V800H0Z','#d1d8a4'],
  square:[230,'M0 690H200L265 650H530L600 690H800V800H0Z','#b4c8b0'],
  cove:[600,'M0 655Q165 690 315 620Q440 535 565 640Q690 690 800 585V800H0Z','#acd1b8'],
  avenue:[320,'M0 695Q200 640 390 690T800 665V800H0Z','#c4d28e'],
  quay:[650,'M0 620H230V670H530V620H800V800H0Z','#c9c4a2'],
  plaza:[470,'M0 700L160 650H320L400 690H560L640 650H800V800H0Z','#d4cda5'],
  lanes:[210,'M0 660Q100 640 220 680L420 650L590 700L800 650V800H0Z','#b6c595'],
  heritage:[550,'M0 720Q200 660 380 700Q600 640 800 705V800H0Z','#acb68d'],
  compass:[275,'M0 670L195 610L390 690L585 610L800 670V800H0Z','#bdc6a4'],
  camp:[625,'M0 700Q90 610 240 690Q430 600 560 680Q690 710 800 630V800H0Z','#91ac78'],
  grove:[185,'M0 680Q170 725 350 665Q500 705 800 690V800H0Z','#8ea775'],
  dunes:[590,'M0 605Q160 555 350 645T800 600V800H0Z','#d9d0a2'],
  rescue:[280,'M0 695H250L310 655H490L550 695H800V800H0Z','#bdcdb2'],
  trail:[510,'M0 595Q220 635 350 690Q580 565 800 640V800H0Z','#b2bf8a'],
  sanctuary:[355,'M0 660Q125 590 300 690Q500 565 700 645L800 605V800H0Z','#a0c4a0'],
};
export function landscapeSVG(d){
  const [,coast,land]=landscapes[d.kind];
  const inland=['garden','grove','heritage','square','plaza'].includes(d.kind);
  const extendedCoast=coast.replace(/^M0 (\d+)/,(_,y)=>`M-3000 ${y}H0`).replace('V800H0Z','H3800V3800H-3000Z');
  let details='';
  if(inland)details=`<path d="M40 80Q180 145 320 65T760 100" stroke="#78965d" stroke-width="24" fill="none"/><path d="M65 600Q190 540 290 595" stroke="#bdc28c" stroke-width="16" fill="none"/>`;
  if(['quay','harbor','square','rescue'].includes(d.kind))details+='<path d="M55 615H245M555 615H745" stroke="#c5c2a6" stroke-width="16"/><path d="M60 614H240M560 614H740" stroke="#f0e1ba" stroke-width="6"/>';
  if(['dunes','trail','sanctuary'].includes(d.kind))details+='<path d="M40 580Q200 550 300 610M510 590Q650 550 760 605" fill="none" stroke="#e1d3a5" stroke-width="22" stroke-dasharray="55 13"/>';
  return `<g data-landscape="${d.kind}"><defs><mask id="land-${d.kind}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6800" height="6800"><rect x="-3000" y="-3000" width="6800" height="6800" fill="white"/><path d="${extendedCoast}" fill="black"/></mask></defs><rect x="-3000" y="-3000" width="6800" height="6800" fill="${land}" mask="url(#land-${d.kind})"/><path d="M-3000 -3000H3800V100H800V125Q570 ${65+d.number*15} 390 110T0 95H-3000Z" fill="#547e54"/><path d="${extendedCoast}" fill="none" stroke="#f3e2b6" stroke-width="42"/>${details}</g>`;
}
