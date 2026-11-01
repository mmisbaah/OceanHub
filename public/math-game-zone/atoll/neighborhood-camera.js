// Expand the world around the village instead of stretching its buildings.
export function neighborhoodCamera(map){
  const svg=map.querySelector('.neighborhood-art');
  const buttons=[...map.querySelectorAll('[data-mission]')].map(el=>({el,x:parseFloat(el.style.left)*8,y:parseFloat(el.style.top)*8}));
  function resize(){const {width:w,height:h}=map.getBoundingClientRect();if(!w||!h)return;
    const scale=Math.min(w/720,h/1000),vw=w/scale,vh=h/scale,x=(800-vw)/2,y=-120;
    svg.setAttribute('viewBox',`${x} ${y} ${vw} ${vh}`);
    for(const p of buttons){p.el.style.left=`${(p.x-x)/vw*100}%`;p.el.style.top=`${(p.y-y)/vh*100}%`;}
  }
  const observer=new ResizeObserver(resize);observer.observe(map);resize();return()=>observer.disconnect();
}
