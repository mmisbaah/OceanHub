import { applyMission, queueEvent } from "./state.js";
import { representation, workedSteps } from "./representations.js";
import { missionBrief } from "./mission-briefs.js";
import {taskModel} from './task-model.js';
import {shoppingTasks} from './shopping-model.js';
import {effectFor} from './world-outcomes.js';
const grades = {
  bubble: [
    ["count", "add", "subtract", "missing"],
    ["place", "add", "subtract", "skip"],
    ["multiply", "divide", "fraction", "missing"],
    ["addLarge", "divide", "decimalAdd", "fraction"],
    ["percent", "decimalMultiply", "fraction", "equation"],
  ],
  coral: [
    ["sides", "corners", "add", "subtract"],
    ["sides", "perimeter", "symmetry", "equalParts"],
    ["perimeter", "area", "missingSide", "fraction"],
    ["area", "perimeter", "rightAngles", "fraction"],
    ["triangle", "volume", "scale", "area"],
  ],
  market: [
    ["coins", "add", "change", "subtract"],
    ["coins", "basket", "change", "add"],
    ["basket", "unitPrice", "change", "multiply"],
    ["decimalMoney", "basket", "discount", "change"],
    ["discount", "profit", "budget", "unitPrice"],
  ],
  treasure: [
    ["skip", "missing", "add", "subtract"],
    ["skip", "place", "missing", "subtract"],
    ["skip", "multiply", "divide", "fraction"],
    ["grow", "decimalAdd", "area", "missing"],
    ["grow", "equation", "percent", "scale"],
  ],
  turtle: [
    ["count", "add", "subtract", "missing"],
    ["add", "subtract", "skip", "share"],
    ["share", "multiply", "fraction", "distance"],
    ["distance", "divide", "decimalAdd", "area"],
    ["ratio", "percent", "speed", "equation"],
  ],
};
const names = {
  count: "Count the lagoon",
  add: "Joining groups",
  subtract: "Taking away",
  missing: "Missing numbers",
  place: "Place value",
  skip: "Number trails",
  multiply: "Equal groups",
  divide: "Sharing equally",
  fraction: "Fractions of a group",
  addLarge: "Larger totals",
  decimalAdd: "Decimal discoveries",
  percent: "Percent puzzles",
  decimalMultiply: "Decimal products",
  equation: "Find the unknown",
  sides: "Shape sides",
  corners: "Shape corners",
  perimeter: "Reef boundaries",
  symmetry: "Lines of symmetry",
  equalParts: "Equal parts",
  area: "Reef tile areas",
  missingSide: "Missing lengths",
  rightAngles: "Quarter turns",
  triangle: "Triangle angles",
  volume: "Nursery volumes",
  scale: "Scale maps",
  coins: "Counting rufiyaa",
  change: "Giving change",
  basket: "Shopping baskets",
  unitPrice: "Price per item",
  decimalMoney: "Rufiyaa and laari",
  discount: "Market discounts",
  profit: "Trading profit",
  budget: "Budget planner",
  grow: "Growing patterns",
  share: "Food sharing",
  distance: "Rescue distances",
  ratio: "Rescue ratios",
  speed: "Time and speed",
};
export const missionKey = (id, grade, number) => `${id}:g${grade}:m${number}`;
export const taskCounts = Object.freeze({bubble:5,coral:3,market:4,treasure:4,turtle:3});
export function missionTasks(mission) {
  return Array.from({length:taskCounts[mission.game]},(_,round)=>questionFor(mission,round));
}
export function missions(id, grade) {
  if (!grades[id] || !Number.isInteger(grade) || grade < 1 || grade > 5)
    throw new Error("Unknown game or grade");
  return Array.from({ length: 20 }, (_, i) => ({
    id: missionKey(id, grade, i + 1),
    game: id,
    grade,
    number: i + 1,
    skill: grades[id][grade - 1][Math.floor(i / 5)],
    skillLabel:names[grades[id][grade-1][Math.floor(i/5)]],
    title: missionBrief(id,grade,i+1).title,
    brief: missionBrief(id,grade,i+1),
    contentRevision: 2,
    reward: 15 + grade * 5 + (i % 5) * 3,
  }));
}
function rawQuestionFor(m, round = 0) {
  let seed =
    (m.grade * 100003 +
      m.number * 997 +
      round * 73 +
      Object.keys(grades).indexOf(m.game) * 7919) >>>
    0;
  const rand = (min, max) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return min + (seed % (max - min + 1));
  };
  const v = (m.number - 1) % 5,
    max = [10, 50, 100, 500, 1000][m.grade - 1] + v * (m.grade === 1 ? 1 : 5),
    a = rand(2, Math.max(3, max)),
    b = rand(1, m.grade < 3 ? 9 : 12),
    n = rand(2, 5 + v),
    r = round + 1;
  let text, answer, hint;
  const set = (t, a, h) => {
    text = t;
    answer = Math.round(a * 100) / 100;
    hint = h;
  };
  switch (m.skill) {
    case "count":
      set(
        `There are ${n + r} ${m.game === "bubble" ? "fish" : "turtles"} and ${(v + 1) * (m.game === "bubble" ? 1 : 2)} more. How many altogether?`,
        n + r + (v + 1) * (m.game === "bubble" ? 1 : 2),
        "Count both groups together.",
      );
      break;
    case "add":
    case "addLarge":
      set(
        `${a} + ${b + r} = ?`,
        a + b + r,
        "Add the ones first, then the tens.",
      );
      break;
    case "subtract":
      set(
        `${a + b + r} − ${b + r} = ?`,
        a,
        "Take away the second number from the first.",
      );
      break;
    case "missing":
      set(
        `${a} + ? = ${a + b + r}`,
        b + r,
        "Subtract the known part from the total.",
      );
      break;
    case "place": {
      const tens = rand(1, 9),
        ones = rand(0, 9);
      set(
        `What is the value of the tens digit in ${tens * 10 + ones}?`,
        tens * 10,
        "The tens digit tells how many groups of ten.",
      );
      break;
    }
    case "skip": {
      const step = m.grade === 1 ? rand(1, 3) : rand(2, 4 + m.grade + v),
        start = rand(1, 10 + v);
      set(
        `Complete: ${start}, ${start + step}, ${start + 2 * step}, ?`,
        start + 3 * step,
        `Add ${step} at each step.`,
      );
      break;
    }
    case "grow": {
      const factor = rand(2, 3),
        start = rand(1, 6 + v);
      set(
        `Complete: ${start}, ${start * factor}, ${start * factor ** 2}, ?`,
        start * factor ** 3,
        `Multiply by ${factor} each time.`,
      );
      break;
    }
    case "multiply":
      set(
        `${n + r} × ${b} = ?`,
        (n + r) * b,
        `Add ${b} a total of ${n + r} times.`,
      );
      break;
    case "divide":
    case "share":
      set(
        `Share ${(n + r) * b} food pieces equally among ${n + r} turtles. How many each?`,
        b,
        `Divide ${(n + r) * b} by ${n + r}.`,
      );
      break;
    case "fraction": {
      const denominator = rand(2, 6),
        groups = rand(2, 8 + v);
      set(
        `What is 1/${denominator} of ${denominator * groups} shells?`,
        groups,
        `Divide the group by ${denominator}.`,
      );
      break;
    }
    case "decimalAdd":
    case "decimalMoney": {
      const x = rand(11, 99) / 10,
        y = rand(1, 49) / 10;
      set(
        m.skill === "decimalMoney"
          ? `An item costs MVR ${x.toFixed(2)} and a bag costs MVR ${y.toFixed(2)}. Total MVR?`
          : `${x.toFixed(1)} + ${y.toFixed(1)} = ?`,
        x + y,
        "Line up the decimal points, then add.",
      );
      break;
    }
    case "decimalMultiply": {
      const x = rand(11, 69) / 10;
      set(
        `${x.toFixed(1)} × ${n} = ?`,
        x * n,
        "Multiply as whole numbers, then restore the decimal place.",
      );
      break;
    }
    case "percent": {
      const p = [10, 20, 25, 50][rand(0, 3)],
        base = rand(2, 10 + v) * 20;
      set(
        `Find ${p}% of ${base}.`,
        (p * base) / 100,
        "Divide by 100, then multiply by the percentage.",
      );
      break;
    }
    case "equation":
      set(
        `Solve: ${n} × x + ${b} = ${n * (v + r + 2) + b}`,
        v + r + 2,
        `Subtract ${b}, then divide by ${n}.`,
      );
      break;
    case "sides":
    case "corners": {
      const shape = [
        ["triangle", 3],
        ["square", 4],
        ["pentagon", 5],
        ["hexagon", 6],
        ["octagon", 8],
      ][(v + round) % 5];
      set(
        m.grade === 2 && m.skill === "sides"
          ? `A ${shape[0]} has ${shape[1]} sides. Another tile has ${3 + (round % 3)} sides. How many sides altogether?`
          : `How many ${m.skill === "sides" ? "sides" : "corners"} does a ${shape[0]} have?`,
        shape[1] + (m.grade === 2 && m.skill === "sides" ? 3 + (round % 3) : 0),
        m.grade === 2
          ? "Add the sides of both shapes."
          : `Trace the edge of the ${shape[0]} and count carefully.`,
      );
      break;
    }
    case "symmetry": {
      const shape = [
        ["square", 4],
        ["rectangle that is not a square", 2],
        ["equilateral triangle", 3],
      ][(v + round) % 3];
      set(
        v >= 3
          ? `Two identical ${shape[0]} shapes each have ${shape[1]} lines of symmetry. How many lines altogether?`
          : `How many lines of symmetry does a ${shape[0]} have?`,
        shape[1] * (v >= 3 ? 2 : 1),
        "Count the folds that would make two matching halves.",
      );
      break;
    }
    case "equalParts":
      set(
        `A reef tile is split into ${n * 2} equal pieces. How many pieces make one half?`,
        n,
        "Divide the total number of pieces by two.",
      );
      break;
    case "perimeter":
      set(
        `A rectangular reef is ${n + r} m long and ${b + 1} m wide. Its perimeter in metres?`,
        2 * (n + r + b + 1),
        "Add length and width, then double.",
      );
      break;
    case "area":
      set(
        `A rectangular reef tile is ${n + r} m × ${b + 1} m. Its area in m²?`,
        (n + r) * (b + 1),
        "Multiply length by width.",
      );
      break;
    case "missingSide":
      set(
        `A rectangle has area ${(n + r) * b} m² and width ${b} m. Find its length in metres.`,
        n + r,
        "Divide area by width.",
      );
      break;
    case "rightAngles":
      set(
        `A dhoni makes ${n} quarter turns. How many degrees in total?`,
        n * 90,
        "A quarter turn is 90 degrees.",
      );
      break;
    case "triangle": {
      const x = rand(30, 70),
        y = rand(30, 60);
      set(
        `A triangle has angles ${x}° and ${y}°. Find the third angle.`,
        180 - x - y,
        "The three angles add up to 180 degrees.",
      );
      break;
    }
    case "volume":
      set(
        `A nursery tank is ${n} m × ${b} m × ${r + 1} m. Volume in m³?`,
        n * b * (r + 1),
        "Multiply length, width, and height.",
      );
      break;
    case "scale": {
      const scale = rand(2, 8),
        length = rand(2, 6 + v);
      set(
        `On a map, 1 cm represents ${scale} m. How many metres does ${length} cm represent?`,
        scale * length,
        "Multiply the map length by the scale.",
      );
      break;
    }
    case "coins":
      set(
        `${n + r} coins are worth MVR ${m.grade === 1 ? 1 : 2} each. Total MVR?`,
        (n + r) * (m.grade === 1 ? 1 : 2),
        "Add the value of every coin.",
      );
      break;
    case "change": {
      const price = m.grade === 1 ? rand(2, 12) : a,
        change = rand(1, 9 + v);
      set(
        `A coconut costs MVR ${price}. Pay MVR ${price + change}. Change in MVR?`,
        change,
        "Subtract the price from the amount paid.",
      );
      break;
    }
    case "basket":
      set(
        `Buy ${n + r} coconuts for MVR ${b + 1} each. Total MVR?`,
        (n + r) * (b + 1),
        "Multiply the number of items by the price.",
      );
      break;
    case "unitPrice":
      set(
        `${n} baskets cost MVR ${n * (b + 2)} altogether. Price of one basket in MVR?`,
        b + 2,
        "Divide total cost by the number of baskets.",
      );
      break;
    case "discount": {
      const p = m.grade === 4 ? 10 : [10, 20, 25, 50][rand(0, 3)],
        price = rand(2, 10 + v) * 20;
      set(
        `An item costs MVR ${price}. Take ${p}% off. New price in MVR?`,
        (price * (100 - p)) / 100,
        "Find the discount amount, then subtract it from the price.",
      );
      break;
    }
    case "profit":
      set(
        `Buy stock for MVR ${a} and sell it for MVR ${a + n * b}. Profit in MVR?`,
        n * b,
        "Profit = selling price minus buying cost.",
      );
      break;
    case "budget":
      set(
        `Your budget is MVR ${a + n * b}. Spend MVR ${a}. How much remains?`,
        n * b,
        "Subtract spending from the budget.",
      );
      break;
    case "distance":
      set(
        `A turtle swims ${n + r} metres each minute for ${b} minutes. Distance in metres?`,
        (n + r) * b,
        "Multiply distance per minute by minutes.",
      );
      break;
    case "ratio":
      set(
        `Food is shared in the ratio 1:${n}. The first group gets ${b} pieces. How many for the second group?`,
        n * b,
        `Multiply the first share by ${n}.`,
      );
      break;
    case "speed":
      set(
        `A rescue boat travels ${n * b} km in ${b} hours. Speed in km/h?`,
        n,
        "Divide distance by time.",
      );
      break;
    default:
      throw new Error("Unsupported skill " + m.skill);
  }
  const choices = [answer];
  const delta = Number.isInteger(answer) ? 1 : 0.1;
  for (const offset of [1, -1, 2, -2, 3, 4]) {
    const value = Math.round((answer + offset * delta) * 100) / 100;
    if (value >= 0 && !choices.includes(value)) choices.push(value);
    if (choices.length === 4) break;
  }
  for (let i = choices.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  const visual = representation(m.skill, text, answer, v);
  return {
    id: m.id + ":r" + round,
    skill: m.skill,
    text,
    answer,
    hint,
    choices,
    visual,
    steps: workedSteps(m.skill, text, answer, hint),
  };
}
const taskCache=new Map();
export function questionFor(m,round=0) {
  if(m.game==='market'&&m.number===1&&round<4)return shoppingTasks(m)[round];
  const brief=m.brief||missionBrief(m.game,m.grade,m.number);
  const key=`${m.id}/${m.skill}/v2`;
  if(!taskCache.has(key)) {
    const tasks=[],used=new Set();
    for(let index=0;index<taskCounts[m.game];index++) {
      let candidate=index,q=rawQuestionFor(m,candidate);
      while(used.has(JSON.stringify([q.text,q.answer]))||(m.game==='coral'&&tasks.some(t=>t.answer===q.answer))) {
        if(++candidate>200)throw new Error(`Cannot resolve unique tasks: ${m.id}`);
        q=rawQuestionFor(m,candidate);
      }
      used.add(JSON.stringify([q.text,q.answer]));
      tasks.push({...q,id:`${m.id}:r${index}`,rawText:q.text,text:`${brief.steps[index]} ${q.text}`,shortText:q.text,context:brief.objective,model:taskModel(q,m,index)});
    }
    taskCache.set(key,tasks);
  }
  if(round<taskCounts[m.game])return taskCache.get(key)[round];
  const q=rawQuestionFor(m,round);
  return {...q,rawText:q.text,text:`Additional practice at ${brief.place}: ${q.text}`,shortText:q.text,context:brief.objective,model:taskModel(q,m,round)};
}
const eventMission = ({id,game,grade,number,reward,title,contentRevision,brief})=>({id,game,grade,number,reward,title,contentRevision,project:brief?{artifactId:`${id}:project-v2`,title,place:brief.place,outcome:brief.outcome,worldEffect:effectFor(game)}:null});
export function recordMission(state, mission, metrics) {
  state.missions ||= {};
  const event = { type: "mission", mission:eventMission(mission), metrics: metrics || null };
  queueEvent(state, event);
  return applyMission(state, { ...event, id: state._pending.at(-1).id });
}

export function recordInterrupted(state, mission, metrics) {
  queueEvent(state, { type: "attempt", mission:eventMission(mission), metrics });
}
