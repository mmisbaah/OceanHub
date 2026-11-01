import {Wildlife} from './wildlife.js';
export function explorationOcean(dialog){
  const canvas=document.createElement('canvas');canvas.className='exploration-ocean';canvas.setAttribute('aria-hidden','true');dialog.prepend(canvas);
  const toggle=document.createElement('button');toggle.type='button';toggle.className='ocean-motion option';toggle.textContent='Ⅱ Ocean life';toggle.setAttribute('aria-label','Pause ocean animations');toggle.setAttribute('aria-pressed','false');dialog.append(toggle);
  const ctx=canvas.getContext('2d'),life=new Wildlife(),rays=new Wildlife(),pod=new Wildlife(),motion=matchMedia('(prefers-reduced-motion: reduce)');
  rays.animals=rays.animals.filter(a=>a.kind==='manta');pod.animals=pod.animals.filter(a=>a.kind==='dolphin'||a.kind==='turtle');
  let frame=0,last=0,time=0,paused=false,width=1,height=1;
  const active=()=>dialog.open&&dialog.classList.contains('island-expanded')&&!document.hidden;
  function draw(){
    const c=ctx,w=width,h=height;
    c.clearRect(0,0,w,h);const g=c.createRadialGradient(w*.5,h*.5,20,w*.5,h*.5,Math.max(w,h)*.8);g.addColorStop(0,'#8ee8d7');g.addColorStop(.45,'#42c6cf');g.addColorStop(1,'#159ab7');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.lineWidth=1;c.strokeStyle='#c7fff21c';
    for(let i=0;i<24;i++){const y=(i*h/22+Math.sin(time*.15+i)*12+h)%h;c.beginPath();for(let x=0;x<=w;x+=20){const yy=y+Math.sin(x*.012+time*.3+i)*7;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}
    // Marine animals stay beneath the island artwork; birds pass above the water.
    const lane=Math.max(60,w*.23);
    c.save();c.translate(0,h*.1);rays.draw(c,lane,h*.85,time,[],false);c.restore();
    c.save();c.translate(w-lane,h*.1);pod.draw(c,lane,h*.85,time,[],false);c.restore();
    life.draw(c,w,h,time,[],true);
    canvas.dataset.frame=String(Math.round(time*100));
  }
  function tick(now){frame=0;if(!active())return;if(now-last>=40){time+=Math.min((now-last)/1000,.08);last=now;draw();}if(!paused&&!motion.matches)frame=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(frame);frame=0;canvas.hidden=!active();toggle.hidden=!active();if(!active())return;const r=dialog.getBoundingClientRect();width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);last=performance.now();draw();if(!paused&&!motion.matches)frame=requestAnimationFrame(tick);}
  toggle.onclick=()=>{paused=!paused;toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Resume ocean animations':'Pause ocean animations');toggle.textContent=paused?'▶ Ocean life':'Ⅱ Ocean life';sync();};
  new ResizeObserver(sync).observe(dialog);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open','class']});
  document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);sync();
}
