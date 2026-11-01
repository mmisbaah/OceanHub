import {answerStep,estimateTolerance,toolFor} from './task-model.js';
export function mountTaskInput(root,q,api,onCorrect) {
  const mode=q.model?.interaction||toolFor(q.skill,api.mission.grade);
  if(mode==='choices')return false;
  const options=root.querySelector('.options');
  if(!options)return false;
  let value=0,touched=false,refining=false;
  const max=Math.max(...q.choices)*1.5+10, step=answerStep(q.answer);
  const form=document.createElement('form');form.className='task-workbench';form.dataset.tool=mode;
  const label=document.createElement('label');label.textContent=mode==='entry'?'Enter the checked quantity':mode==='tokens'?'Build the checked quantity with counters':mode==='estimate'?'Estimate, then refine the checked quantity':'Place the checked quantity on the number line';
  const field=document.createElement('input');field.type=mode==='entry'?'number':'range';field.min='0';field.max=String(Math.ceil(max));field.step=String(step);field.value=mode==='entry'?'':'0';field.required=true;field.setAttribute('aria-label',label.textContent);
  const display=document.createElement('output');display.textContent='0';
  const counters=document.createElement('div');counters.className='counter-visual';counters.setAttribute('role','group');counters.setAttribute('aria-label','Built quantity');
  const paint=()=>{
    display.textContent=`${value} ${q.model?.units||''}`;
    if(mode!=='tokens')return;
    counters.replaceChildren();let remaining=Math.round(value*100);
    for(const [amount,label] of [[10000,'100'],[1000,'10'],[100,'1'],[10,'0.1'],[1,'0.01']]){
      const n=Math.floor(remaining/amount);remaining%=amount;if(!n)continue;
      const group=document.createElement('div');group.className='counter-group';
      const caption=document.createElement('strong');caption.textContent=`${n} × ${label}`;group.append(caption);
      for(let i=0;i<Math.min(n,20);i++){const counter=document.createElement('span');counter.className='quantity-counter';counter.textContent=label;group.append(counter);}counters.append(group);
    }
  };
  const read=()=>{touched=true;value=Number(field.value);paint();};field.addEventListener('input',read);
  label.append(field);form.append(label,display);
  if(mode==='tokens'){
    form.append(counters);
    field.type='hidden';const tools=document.createElement('div');tools.className='options';
    for(const amount of [...new Set([step,step*10,1,10,100,-step])]){const b=document.createElement('button');b.type='button';b.className='option';b.textContent=`${amount>0?'+':''}${Math.round(amount*100)/100}`;b.onclick=()=>{touched=true;value=Math.max(0,Math.round((value+amount)*100)/100);field.value=String(value);paint();};tools.append(b);}
    const reset=document.createElement('button');reset.type='button';reset.className='option';reset.textContent='Start again';reset.onclick=()=>{touched=true;value=0;field.value='0';paint();};tools.append(reset);form.append(tools);
  }
  if(mode==='numberline'||mode==='estimate'){
    const scale=document.createElementNS('http://www.w3.org/2000/svg','svg');scale.setAttribute('viewBox','0 0 320 58');scale.setAttribute('role','img');scale.setAttribute('aria-label',`Number line from zero to ${Math.ceil(max)}`);
    scale.innerHTML='<path d="M15 17H305" stroke="#d6e9c6" stroke-width="3"/>'+Array.from({length:5},(_,i)=>`<path d="M${15+i*72.5} 10V24" stroke="#f0d398" stroke-width="2"/><text x="${15+i*72.5}" y="45" text-anchor="middle" fill="#eef2ce" font-size="13">${Math.round(Math.ceil(max)*i/4*100)/100}</text>`).join('');form.append(scale);
  }
  const submit=document.createElement('button');submit.type='submit';submit.className='primary';submit.textContent='Check my plan';form.append(submit);
  const feedback=document.createElement('p');feedback.setAttribute('role','status');form.append(feedback);
  if(mode==='estimate'){submit.textContent='Check my estimate';feedback.textContent=`An estimate within ${q.model?.estimate?.tolerance??estimateTolerance(q.answer)} ${q.model?.units||'items'} is reasonable. Then calculate exactly.`;}
  form.onsubmit=e=>{
    e.preventDefault();if(!touched){feedback.textContent='Choose or enter your answer first.';field.focus();return;}
    if(mode==='estimate'&&!refining){
      const estimate={...q,id:q.id+':estimate',scoring:{mode:'estimate',tolerance:q.model?.estimate?.tolerance??estimateTolerance(q.answer)}};
      if(api.check(estimate,Number(field.value))){refining=true;touched=false;field.type='number';field.value='';label.firstChild.textContent='Now calculate the exact quantity';field.setAttribute('aria-label','Exact quantity');submit.textContent='Check exact answer';feedback.textContent='Your estimate is reasonable. Now find the exact answer.';queueMicrotask(()=>field.focus());}
      return;
    }
    if(api.check(q,Number(field.value)))onCorrect();
  };
  options.replaceWith(form);return true;
}
