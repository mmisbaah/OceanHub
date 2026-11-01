export function effectFor(game){return {bubble:'supplied-harbor',coral:'growing-reef',market:'stocked-shop',treasure:'discovery-display',turtle:'protected-passage'}[game];}
export function outcomeSVG(game){
  const art={
    market:'<path d="M-45 66H45M-40 43H40M-35 20H35" stroke="#9c7b4b" stroke-width="6"/><g fill="#c5bb70" stroke="#7d9658" stroke-width="2"><circle cx="-25" cy="34" r="9"/><circle cx="0" cy="34" r="9"/><circle cx="25" cy="34" r="9"/><circle cx="-16" cy="57" r="8"/><circle cx="16" cy="57" r="8"/></g>',
    coral:'<ellipse cy="45" rx="48" ry="26" fill="#62b8b6" stroke="#d9dab5" stroke-width="5"/><path d="M-20 55V25M-20 38L-32 29M-20 41L-9 30M12 57V20M12 35L28 25M12 43L0 33" stroke="#e6a49e" stroke-width="6" fill="none" stroke-linecap="round"/>',
    bubble:'<path d="M-42 57Q0 80 41 48L28 68H-25Z" fill="#a17a4e"/><path d="M0 52V-9M-3-6L-32 48H-3Z" fill="#efe7c8" stroke="#b5beac" stroke-width="2"/><path d="M7-4L34 46H7Z" fill="#e6f2d7" stroke="#aebbad" stroke-width="2"/>',
    treasure:'<path d="M-42 59V27H42V59Z" fill="#b8a679" stroke="#e1d6b2" stroke-width="4"/><path d="M-29 50L-9 33L9 48L28 32" fill="none" stroke="#6c9b8e" stroke-width="4"/><circle cx="29" cy="32" r="5" fill="#e5bd74"/>',
    turtle:'<path d="M-35 65V15M35 65V15M-43 16H43L0-9Z" fill="#d5c28b" stroke="#a68b59" stroke-width="4"/><path d="M-26 61H26" stroke="#a0c7a0" stroke-width="15"/><g fill="#6a9b6c"><ellipse cx="-14" cy="58" rx="6" ry="8"/><ellipse cx="10" cy="58" rx="6" ry="8"/></g>',
  };
  return `<g data-earned-outcome="${effectFor(game)}">${art[game]||''}</g>`;
}
