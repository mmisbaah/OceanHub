import {shoppingScenario,shoppingTasks,basketMatches,basketDiagnostic,denominations,money} from './shopping-model.js';
export function shoppingGame(root,api){
  const scenario=shoppingScenario(api.mission.grade),tasks=shoppingTasks(api.mission);
  const basket=Object.fromEntries(scenario.items.map(p=>[p.id,0])),shelves={...basket};
  let stage=0,cash=0,active=true;
  const icons=scenario.items.map(p=>({Coconut:"🥥",Banana:"🍌",Mango:"🥭","Coir spool":"🧶","Water bottle":"💧"}[p.name]));
  const list=()=>`<table class="shopping-list"><caption>Shopping list</caption><thead><tr><th scope="col">Item</th><th scope="col">Need</th><th scope="col">Price each</th></tr></thead><tbody>${scenario.items.map(p=>`<tr><th scope="row">${p.name}</th><td>${p.quantity}</td><td>${money(p.unitCents)}</td></tr>`).join('')}</tbody></table>`;
  function resetView(prompt){root.replaceChildren();root.dataset.shopStage=['basket','bill','payment','change','stock'][stage];const h=document.createElement('div');h.className='game-prompt';h.textContent=prompt;root.append(h);const progress=document.createElement('p');progress.className='intro';progress.textContent=`Shopping project · Step ${stage+1} of 5`;root.append(progress);}
  function receipt(){const box=document.createElement('section');box.className='shopping-receipt';box.setAttribute('aria-label','Receipt');box.innerHTML=`<h3>Village receipt</h3>${list()}<p>Subtotal: ${money(scenario.subtotal)}</p>${scenario.discount?`<p>Discount ${scenario.discountPercent}%: ${money(scenario.discount)} · rounded to the nearest laari</p>`:''}<strong>Bill: ${money(scenario.total)}</strong><p>Customer payment: ${money(scenario.tender)}</p>`;return box;}
  function controls(q,host,done){const check=document.createElement('button');check.type='button';check.className='primary';check.textContent='Check my plan';check.onclick=done;host.append(check);api.hintButton(q,host);}
  function render(){
    if(!active)return;
    const q=tasks[Math.min(stage,3)];
    if(stage===0){
      resetView('Pack the requested items into the basket.');const table=document.createElement('div');table.innerHTML=list();root.append(table);
      const goods=document.createElement('div');goods.className='shopping-goods';const contents=document.createElement('div');contents.className='basket-contents';contents.setAttribute('role','status');
      const update=()=>{contents.replaceChildren();for(const [i,p] of scenario.items.entries()){const row=document.createElement('div');row.className='basket-row';row.setAttribute('aria-label',`${p.name}: ${basket[p.id]} in basket`);const title=document.createElement('strong');title.textContent=`${p.name} · ${basket[p.id]}`;row.append(title);const stockLabel=root.querySelector(`[data-remaining-stock="${p.id}"]`);if(stockLabel)stockLabel.textContent=`${p.stock-basket[p.id]} left in supplier stock · ${money(p.unitCents)} each`;for(let n=0;n<basket[p.id];n++){const item=document.createElement('span');item.textContent=icons[i];item.setAttribute('aria-hidden','true');row.append(item);}contents.append(row);}};
      for(const [i,p] of scenario.items.entries()){const card=document.createElement('section');card.className='shopping-product';const name=document.createElement('h3');name.textContent=p.name;card.append(name);const available=document.createElement('p');available.dataset.remainingStock=p.id;available.textContent=`${p.stock} in stock · ${money(p.unitCents)} each`;card.append(available);
        for(const delta of [1,-1]){const b=document.createElement('button');b.type='button';b.className='option';b.textContent=delta===1?`Add ${p.name}`:`Remove ${p.name}`;b.dataset.goods=p.id;b.dataset.delta=String(delta);b.onclick=()=>{basket[p.id]=Math.max(0,Math.min(p.stock,basket[p.id]+delta));update();};card.append(b);}goods.append(card);}
      root.append(goods,contents);update();controls(q,root,()=>{const valid=basketMatches(scenario,basket);const task=valid?q:{...q,model:{...q.model,hintStages:[basketDiagnostic(scenario,basket),q.model.hintStages[1]]}};if(api.check(task,valid?q.answer:q.answer+1)){stage++;render();}});return;
    }
    if(stage===1){
      resetView('Calculate the bill for your basket.');const table=document.createElement('div');table.innerHTML=list()+ (scenario.discount?`<p>Apply ${scenario.discountPercent}% off the subtotal. Round the discount to the nearest laari.</p>`:'');root.append(table);
      const form=document.createElement('form');form.className='shopping-bill';const label=document.createElement('label');label.textContent='Bill in MVR';const input=document.createElement('input');input.type='number';input.step='.01';input.min='0';input.required=true;input.setAttribute('aria-label','Bill in MVR');label.append(input);const submit=document.createElement('button');submit.type='submit';submit.className='primary';submit.textContent='Check my plan';form.append(label,submit);form.onsubmit=e=>{e.preventDefault();if(api.check(q,Number(input.value))){stage++;cash=0;render();}};root.append(form);api.hintButton(q,root);return;
    }
    if(stage===2||stage===3){
      resetView(stage===2?`Build the customer's ${money(scenario.tender)} payment.`:'Build the correct change for the customer.');root.append(receipt());
      const tray=document.createElement('div');tray.className='money-tray';tray.setAttribute('role','status');const denominationButtons=document.createElement('div');denominationButtons.className='money-denominations';
      const paint=()=>{tray.textContent=`${stage===2?'Payment':'Change'} tray: ${money(cash)}`;};
      for(const amount of denominations.filter(n=>n<=scenario.tender)){const b=document.createElement('button');b.type='button';b.className='option money-piece';b.textContent=money(amount);b.dataset.denom=String(amount);b.setAttribute('aria-label',`Add ${money(amount)} ${amount>=500?'note':'coin'}`);b.onclick=()=>{if(cash+amount<=scenario.tender*2){cash+=amount;paint();}};denominationButtons.append(b);}
      const reset=document.createElement('button');reset.type='button';reset.className='option';reset.textContent='Empty tray';reset.onclick=()=>{cash=0;paint();};root.append(tray,denominationButtons,reset);paint();controls(q,root,()=>{if(api.check(q,cash/100)){stage++;cash=0;render();}});return;
    }
    resetView('Stock the village shop with your completed order.');root.append(receipt());const stock=document.createElement('div');stock.className='shop-shelves';const status=document.createElement('p');status.setAttribute('role','status');
    const update=()=>{status.textContent=`${Object.values(shelves).reduce((a,b)=>a+b,0)} / ${scenario.units} items on the shelves.`;};
    for(const [i,p] of scenario.items.entries()){const shelf=document.createElement('section');shelf.className='shop-shelf';const h=document.createElement('h3');h.textContent=p.name;shelf.append(h);const art=document.createElement('div');shelf.append(art);const b=document.createElement('button');b.type='button';b.className='option';b.textContent=`Stock ${p.name}`;b.dataset.stock=p.id;b.onclick=()=>{if(shelves[p.id]>=p.quantity)return;shelves[p.id]++;const item=document.createElement('span');item.textContent=icons[i];art.append(item);update();if(shelves[p.id]===p.quantity)b.disabled=true;};shelf.append(b);stock.append(shelf);}
    const finish=document.createElement('button');finish.type='button';finish.className='primary';finish.textContent='Open the stocked shop';finish.onclick=()=>{if(!basketMatches(scenario,shelves)){status.textContent='Place every item on its shelf before opening the shop.';return;}api.win('market',0,'Shop stocked',api.mission.brief.outcome);};root.append(stock,status,finish);update();
  }
  render();return ()=>{active=false;};
}
