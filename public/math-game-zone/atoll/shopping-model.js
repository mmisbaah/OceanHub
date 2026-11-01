import {hintStages} from './task-model.js';
export const money=cents=>`MVR ${(cents/100).toFixed(2)}`;
export function shoppingScenario(grade){
  const data=[
    [['Coconut',2,300],['Banana',1,200]],
    [['Coconut',3,400],['Mango',2,500]],
    [['Coconut',4,600],['Banana',3,300],['Coir spool',2,400]],
    [['Coconut',3,350],['Banana',2,225],['Water bottle',2,175]],
    [['Coconut',4,750],['Mango',3,625],['Coir spool',2,850]],
  ][grade-1];
  const items=data.map(([name,quantity,unitCents],i)=>({id:`goods-${i}`,name,quantity,unitCents,stock:quantity+3}));
  const subtotal=items.reduce((n,p)=>n+p.quantity*p.unitCents,0),discount=grade===5?Math.round(subtotal*.1):0,total=subtotal-discount;
  const tender=Math.ceil((total+1)/1000)*1000;
  return {grade,items,subtotal,discount,total,tender,change:tender-total,units:items.reduce((n,p)=>n+p.quantity,0),discountPercent:grade===5?10:0};
}
export function basketMatches(scenario,basket){return scenario.items.every(p=>basket[p.id]===p.quantity)&&Object.keys(basket).every(id=>scenario.items.some(p=>p.id===id));}
export function basketDiagnostic(s,b){const p=s.items.find(p=>(b[p.id]||0)!==p.quantity);if(!p)return 'Check the shopping list.';return (b[p.id]||0)>p.quantity?`There are too many ${p.name.toLowerCase()} items. Compare the basket with the list.`:`Some ${p.name.toLowerCase()} items are missing. Compare the basket with the list.`;}
export function shoppingTasks(m){
  const s=shoppingScenario(m.grade),list=s.items.map(p=>`${p.quantity} ${p.name.toLowerCase()} at ${money(p.unitCents)} each`).join(', ');
  const defs=[
    ['count',`Pack ${list}. How many items are in the completed basket?`,s.units,s.items.map(p=>p.quantity).join(' + '),'Use the shopping list to build the basket, one kind of item at a time.','items',s.items.map(p=>p.quantity)],
    ['decimalMoney',`Find the bill for ${list}.${s.discount?` Apply a ${s.discountPercent}% discount, rounded to the nearest laari.`:''}`,s.total/100,`(${s.items.map(p=>`${p.quantity} × ${p.unitCents/100}`).join(' + ')}${s.discount?` − ${s.discount/100}`:''})`,'Multiply each price by its quantity, then combine the costs.','MVR',s.items.flatMap(p=>[p.quantity,p.unitCents/100])],
    ['coins',`The bill is ${money(s.total)}. Build the customer's ${money(s.tender)} payment with the available coins and notes.`,s.tender/100,String(s.tender/100),'Combine denominations until they equal the stated payment.','MVR',[s.tender/100]],
    ['change',`The customer paid ${money(s.tender)} for a bill of ${money(s.total)}. Build the change to return.`,s.change/100,`${s.tender/100} − ${s.total/100}`,'Separate the bill from the payment. Return the part that remains.','MVR',[s.tender/100,s.total/100]],
  ];
  const diagram=index=>`<svg class="math-model" viewBox="0 0 320 160" role="img" aria-label="${index<2?'Shopping groups and unit prices':'Payment and bill comparison'}"><rect width="320" height="160" rx="12" fill="#153f50"/>${index<2?s.items.map((p,i)=>`<text x="12" y="${25+i*45}" fill="#f0ead1" font-size="12">${p.name} · ${p.quantity} at ${money(p.unitCents)}</text>${Array.from({length:p.quantity},(_,n)=>`<rect x="${15+n*42}" y="${32+i*45}" width="32" height="18" rx="4" fill="#e0c885"/>`).join('')}`).join(''):`<text x="15" y="25" fill="#f0ead1" font-size="13">Payment: ${money(s.tender)}</text><rect x="15" y="35" width="280" height="25" fill="#dfc885"/><text x="15" y="85" fill="#f0ead1" font-size="13">Bill: ${money(s.total)}</text><rect x="15" y="95" width="${280*s.total/s.tender}" height="25" fill="#7fb8ad"/><text x="160" y="145" text-anchor="middle" fill="#f0ead1" font-size="13">The part left over is the change.</text>`}</svg>`;
  return defs.map(([skill,rawText,answer,expression,hint,units,operands],index)=>({id:`${m.id}:r${index}`,skill,rawText,shortText:rawText,text:`${m.brief?.place||'Coconut stall'} · ${m.brief?.stage||'Shopping'}: ${rawText}`,answer,hint,choices:[answer,answer+1,Math.max(0,answer-(answer>=1?1:.1)),answer+2].filter((v,i,a)=>a.indexOf(v)===i),visual:diagram(index),steps:[hint,`Substitute the values: ${expression} = ${answer}.`,`Check the ${units} before completing this part.`],model:{objective:skill,units,interaction:index===0?'basket':index===1?'entry':'money',operands,scoring:{mode:'exact'},hintStages:hintStages(skill)},context:m.brief?.objective}));
}
export const denominations=[10000,5000,2000,1000,500,200,100,50,25,10,5,1];
