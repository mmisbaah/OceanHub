const round=value=>Math.round(value*1000)/1000;
const number=(prompt,answer,explanation)=>({type:'number',prompt,answer:String(round(answer)),explanation});

function calculation(grade,level,i){
  if(grade===1){
    if(level===0){const a=1+i,b=2+i%3;return number(`${a} + ${b} = ?`,a+b,`Count on ${b} from ${a}: ${a+b}.`);}
    if(level===1){const a=10+i,b=2+i%4;return i%2===0?number(`${a} − ${b} = ?`,a-b,`Take ${b} away from ${a}: ${a-b}.`):number(`What number fills the gap? ___ + ${b} = ${a}`,a-b,`${a-b} + ${b} = ${a}.`);}
    const a=4+i%5,b=3+i%3,c=1+i%2;
    return i%2===0?number(`${a} + ${b} + ${c} = ?`,a+b+c,`First ${a}+${b}=${a+b}; then add ${c} to get ${a+b+c}.`):number(`${a} + ${b} − ${c} = ?`,a+b-c,`First ${a}+${b}=${a+b}; then subtract ${c} to get ${a+b-c}.`);
  }
  if(grade===2){
    if(level===0){const a=21+10*(i%4),b=11+i;return number(`${a} + ${b} = ?`,a+b,`Add tens and ones: ${a}+${b}=${a+b}.`);}
    if(level===1){const a=27+3*i,b=18+2*i;return i%2===0?number(`${a} + ${b} = ?`,a+b,`Regroup the ones when needed: ${a}+${b}=${a+b}.`):number(`${76+i} − ${23+(i*3)%17} = ?`,76+i-(23+(i*3)%17),`Subtract the tens and ones carefully to get ${76+i-(23+(i*3)%17)}.`);}
    const a=2+i%4,b=2+(i*3)%4;
    if(i%3===0)return number(`${24+i} + ${13+i%5} − ${5+i%4} = ?`,24+i+13+i%5-(5+i%4),`Add first, then subtract: ${24+i+13+i%5} − ${5+i%4} = ${24+i+13+i%5-(5+i%4)}.`);
    return i%3===1?number(`${a} × ${b} = ?`,a*b,`${a} equal groups of ${b} make ${a*b}.`):number(`${a*b} ÷ ${a} = ?`,b,`${a*b} shared into ${a} equal groups gives ${b} in each.`);
  }
  if(grade===3){
    if(level===0){const a=3+i,b=4+i%4;return number(`${a} × ${b} = ?`,a*b,`${a} groups of ${b} make ${a*b}.`);}
    if(level===1){const a=246+17*i,b=128+9*i;return i%2===0?number(`${a} + ${b} = ?`,a+b,`Align hundreds, tens and ones: ${a+b}.`):number(`${a+300} − ${b} = ?`,a+300-b,`Regroup place values as needed: ${a+300-b}.`);}
    const a=3+i%6,b=12+i;
    return i%2===0?number(`${a} × ${b} + ${i+7} = ?`,a*b+i+7,`Multiply first: ${a*b}; then add ${i+7} to get ${a*b+i+7}.`):number(`${a*b} ÷ ${a} + ${i+4} = ?`,b+i+4,`Divide first: ${b}; then add ${i+4} to get ${b+i+4}.`);
  }
  if(grade===4){
    if(level===0){const a=round(2.3+i*.4),b=round(1.2+i*.1);return number(`${a} + ${b} = ?`,a+b,`Align decimal places: ${a}+${b}=${round(a+b)}.`);}
    if(level===1){const a=round(3.65+i*.23),b=round(1.48+i*.07);return i%2===0?number(`${a} + ${b} = ?`,a+b,`Write equal decimal places and add: ${round(a+b)}.`):number(`${round(a+4)} − ${b} = ?`,a+4-b,`Align decimal places before subtracting: ${round(a+4-b)}.`);}
    const a=round(2.5+i*.25),b=2+i%4;
    return i%2===0?number(`${a} × ${b} = ?`,a*b,`${b} groups of ${a} total ${round(a*b)}.`):number(`Three quarters of ${24+4*i} = ?`,(24+4*i)/4*3,`Divide by 4, then multiply by 3: ${(24+4*i)/4} × 3 = ${(24+4*i)/4*3}.`);
  }
  if(level===0){const total=40+20*i,pct=i%2===0?25:50;return number(`${pct}% of ${total} = ?`,total*pct/100,`${pct}% means ${pct}/100; ${total} × ${pct}/100 = ${total*pct/100}.`);}
  if(level===1){const a=round(2.4+i*.3),b=3+i%4;return i%2===0?number(`${a} × ${b} = ?`,a*b,`Multiply ${a} by ${b}: ${round(a*b)}.`):number(`${15+5*i}% of ${200+20*i} = ?`,(15+5*i)*(200+20*i)/100,`Multiply ${(15+5*i)/100} by ${200+20*i}: ${round((15+5*i)*(200+20*i)/100)}.`);}
  const whole=160+20*i,pct=10+5*(i%5);
  return i%2===0?number(`Increase ${whole} by ${pct}%. What is the new value?`,whole*(1+pct/100),`The increase is ${whole*pct/100}; add it to ${whole} to get ${round(whole*(1+pct/100))}.`):number(`Decrease ${whole} by ${pct}%. What is the new value?`,whole*(1-pct/100),`The decrease is ${whole*pct/100}; subtract it from ${whole} to get ${round(whole*(1-pct/100))}.`);
}

function problem(grade,level,i){
  const names=['Aisha','Hassan','Mina','Ali','Sara','Ibrahim','Nisha','Riza','Mariyam','Adam'];
  const items=['shells','pencils','mangoes','beads','cards','bottles','seeds','cups','stones','books'];
  const who=names[i],item=items[i];
  if(grade===1){const a=3+i%5,b=2+i%3,c=1+i%2;
    if(level===0)return number(`${who} has ${a} ${item} and finds ${b} more. How many now?`,a+b,`${a}+${b}=${a+b} ${item}.`);
    if(level===1)return number(`${who} has ${a+b+4} ${item} and gives away ${b}. How many remain?`,a+4,`${a+b+4}−${b}=${a+4} ${item}.`);
    return number(`${who} has ${a} ${item}, receives ${b} more, then gives away ${c}. How many remain?`,a+b-c,`${a}+${b}=${a+b}; ${a+b}−${c}=${a+b-c} ${item}.`);
  }
  if(grade===2){const a=24+4*i,b=12+2*i;
    if(level===0)return number(`${who} counts ${a} ${item} in one box and ${b} in another. How many altogether?`,a+b,`${a}+${b}=${a+b} ${item}.`);
    if(level===1)return number(`${who} starts with ${a+b} ${item}. ${b+3} are used. How many are left?`,a-3,`${a+b}−${b+3}=${a-3} ${item}.`);
    const groups=2+i%4,each=3+i%3;return i%2===0?number(`${who} packs ${groups} bags with ${each} ${item} in each. How many ${item}?`,groups*each,`${groups}×${each}=${groups*each}.`):number(`${who} shares ${groups*each} ${item} equally among ${groups} children. How many each?`,each,`${groups*each}÷${groups}=${each}.`);
  }
  if(grade===3){const groups=3+i%6,each=4+i%5;
    if(level===0)return number(`${who} arranges ${groups} rows of ${each} ${item}. How many ${item} altogether?`,groups*each,`${groups}×${each}=${groups*each}.`);
    if(level===1)return number(`${who} sorts ${136+13*i} ${item} before lunch and ${158+7*i} after lunch. How many altogether?`,294+20*i,`${136+13*i}+${158+7*i}=${294+20*i}.`);
    return number(`${who} receives ${groups} boxes of ${each+8} ${item}, then uses ${i+9}. How many remain?`,groups*(each+8)-i-9,`${groups}×${each+8}=${groups*(each+8)}; subtract ${i+9} to get ${groups*(each+8)-i-9}.`);
  }
  if(grade===4){const length=8+i,width=3+i%4;
    if(level===0)return number(`An island garden is ${length} m long and ${width} m wide. What is its area in square metres?`,length*width,`Area = length × width = ${length}×${width}=${length*width}.`);
    if(level===1)return i%2===0?number(`A rectangular plot is ${length} m by ${width} m. What is its perimeter in metres?`,2*(length+width),`Perimeter = 2×(${length}+${width})=${2*(length+width)} m.`):number(`A ribbon is ${2+i} m long. ${35+5*i} cm is cut off. How many centimetres remain?`,(2+i)*100-(35+5*i),`${2+i} m = ${(2+i)*100} cm; subtract ${35+5*i} to get ${(2+i)*100-(35+5*i)} cm.`);
    return i%2===0?number(`A rectangular garden is ${length} m by ${width} m. A ${i+1} square metre pond takes up part of it. What planting area remains, in square metres?`,length*width-i-1,`Garden area = ${length*width}; subtract pond area ${i+1}: ${length*width-i-1}.`):number(`${who} buys ${2+i%3} kg of rice at ${round(12.5+i*.5)} rufiyaa per kg. How many rufiyaa does the rice cost?`,(2+i%3)*(12.5+i*.5),`Mass × price per kg = ${round((2+i%3)*(12.5+i*.5))} rufiyaa.`);
  }
  const price=200+40*i,discount=10+5*(i%4);
  if(level===0)return number(`A tank holds ${40+8*i} litres. It is one quarter full. How many litres are inside?`,(40+8*i)/4,`Divide the full capacity by 4: ${(40+8*i)/4} litres.`);
  if(level===1)return number(`A bag costs ${price} rufiyaa. It has a ${discount}% discount. What is its sale price in rufiyaa?`,price*(1-discount/100),`Discount = ${price*discount/100}; sale price = ${round(price*(1-discount/100))} rufiyaa.`);
  const reduced=price*(1-discount/100),delivery=15+i;
  return number(`A box costs ${price} rufiyaa. Take off ${discount}%, then add ${delivery} rufiyaa delivery. What is the final cost in rufiyaa?`,reduced+delivery,`After discount: ${round(reduced)}. Add ${delivery} delivery: ${round(reduced+delivery)} rufiyaa.`);
}

export function mathQuestions(grade,level,count,kind){
  return Array.from({length:count},(_,i)=>({id:`q${i+1}`,...(kind==='numbers'?calculation(grade,level,i):problem(grade,level,i))}));
}
