// Keep each activity, including its help state, inside the available viewport.
// Reflow at normal text size first; scale only when a dense activity needs it.
export function fitMission(dialog, content) {
  const stage=document.createElement('div');stage.className='mission-stage';
  stage.append(...content.childNodes);content.append(stage);
  let frame=0;
  const fit=()=>{frame=0;if(!stage.isConnected)return;
    stage.style.zoom='1';
    stage.style.width=`${content.clientWidth-16}px`;
    const available=content.clientHeight-32;
    const natural=stage.scrollHeight;
    stage.style.zoom=String(Math.min(1,available/Math.max(1,natural)));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(fit);};
  const mutations=new MutationObserver(schedule);mutations.observe(stage,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});
  const resize=new ResizeObserver(schedule);resize.observe(content);
  window.visualViewport?.addEventListener('resize',schedule);
  schedule();
  return()=>{cancelAnimationFrame(frame);mutations.disconnect();resize.disconnect();window.visualViewport?.removeEventListener('resize',schedule);};
}
