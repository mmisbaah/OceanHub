// Short, structured transfer checks stay on the same skill and avoid the answer
// just revealed. No large round-index offsets inflate early-grade quantities.
export function parallelPractice(q,grade=1){
  function build(a){const b=3;let text,answer;
    switch(q.skill){
      case 'count':case 'add':case 'addLarge':text=`Start with ${a} counters and add ${b} more. How many counters?`;answer=a+b;break;
      case 'subtract':case 'budget':case 'profit':text=`There are ${a+b} items. Set aside ${b}. How many remain?`;answer=a;break;
      case 'change':text=`Pay MVR ${a+b} for an item costing MVR ${b}. How much change in MVR?`;answer=a;break;
      case 'missing':answer=a+b;text=`${a} + ? = ${a+answer}`;break;
      case 'multiply':case 'basket':case 'coins':text=`There are ${a} groups of ${b} counters. How many altogether?`;answer=a*b;break;
      case 'decimalMultiply':text=`Multiply ${a}.5 by 2.`;answer=(a+.5)*2;break;
      case 'divide':case 'share':case 'unitPrice':text=`Share ${a*b} counters equally among ${b} groups. How many in each group?`;answer=a;break;
      case 'fraction':text=`Find one third of ${a*3}.`;answer=a;break;
      case 'place':text=`What is the value of the tens digit in ${a*10+b}?`;answer=a*10;break;
      case 'skip':text=`Continue the pattern: ${a}, ${a+b}, ${a+2*b}, ?`;answer=a+3*b;break;
      case 'grow':text=`Continue the pattern: ${a}, ${a*2}, ${a*4}, ?`;answer=a*8;break;
      case 'area':text=`A rectangle is ${a} m by ${b} m. Find its area in square metres.`;answer=a*b;break;
      case 'perimeter':text=`A rectangle is ${a} m by ${b} m. Find its perimeter in metres.`;answer=2*(a+b);break;
      case 'missingSide':text=`A rectangle has area ${a*b} square metres and width ${b} m. Find its length.`;answer=a;break;
      case 'sides':case 'corners':{const n=q.answer===3?4:3;text=`Count the ${q.skill==='sides'?'sides':'corners'} of a ${n===4?'square':'triangle'}.`;answer=n;break;}
      case 'symmetry':answer=q.answer===3?4:3;text=`How many lines of symmetry does ${answer===4?'a square':'an equilateral triangle'} have?`;break;
      case 'equalParts':text=`A tile has ${a*2} equal pieces. How many make one half?`;answer=a;break;
      case 'rightAngles':text=`How many degrees are ${a} quarter turns?`;answer=a*90;break;
      case 'triangle':text=`Two triangle angles are ${a*10} degrees and 30 degrees. Find the third angle.`;answer=150-a*10;break;
      case 'volume':text=`A tank measures ${a} m by 3 m by 2 m. Find its volume in cubic metres.`;answer=a*6;break;
      case 'scale':text=`A map uses 1 cm for ${a} m. What distance does 3 cm represent?`;answer=a*3;break;
      case 'percent':text=`Find 20% of ${a*10}.`;answer=a*2;break;
      case 'discount':text=`Take 10% off MVR ${a*10}. What is the new price in MVR?`;answer=a*9;break;
      case 'decimalAdd':case 'decimalMoney':text=`Add ${a}.50 and 1.25.`;answer=a+1.75;break;
      case 'equation':text=`Solve 2x + 3 = ${2*a+3}. What is x?`;answer=a;break;
      case 'distance':text=`Travel 3 metres each minute for ${a} minutes. How far in metres?`;answer=a*3;break;
      case 'ratio':text=`Shares are in the ratio 1:3. The first share is ${a}. What is the second?`;answer=a*3;break;
      case 'speed':text=`Travel ${a*3} km in 3 hours. Find the speed in km/h.`;answer=a;break;
      default:text=`Combine ${a} items and 3 items. How many?`;answer=a+3;
    }return {id:q.id+':practice',skill:q.skill,text,rawText:text,shortText:text,answer};
  }
  for(let attempt=0;attempt<5;attempt++){const task=build(Math.min(grade+2,7)+attempt);if(task.answer!==q.answer)return task;}
  throw new Error(`Cannot construct a distinct practice task for ${q.skill}`);
}
