import { landmarks } from "./landmarks.js";
import { missionGroups } from './island-map.js';
const TAU = Math.PI * 2;
const profiles = {
  bubble: {phase:1.3, width:1, length:1, trees:1050, palms:70},
  coral: {phase:3.7, width:1.13, length:.94, trees:900, palms:57},
  market: {phase:5.1, width:1.08, length:.96, trees:560, palms:45},
  treasure: {phase:7.8, width:.91, length:1.02, trees:1600, palms:95},
  turtle: {phase:9.3, width:1.16, length:.9, trees:1200, palms:80},
};
function blob(c, x, y, rx, ry, seed) {
  c.beginPath();
  for (let n = 0; n <= 160; n++) {
    const a = (n / 160) * TAU,
      r = 1 + 0.045 * Math.sin(a * 5 + seed) + 0.025 * Math.sin(a * 9 + seed);
    const px = x + Math.cos(a) * rx * r,
      py = y + Math.sin(a) * ry * r;
    n ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}
export function paintIsland(canvas, id, transparentOcean = false) {
  const profile=profiles[id];
  const c = canvas.getContext("2d"),
    w = 900,
    h = 1380;
  canvas.width = w;
  canvas.height = h;
  let seed = 1234 + Math.floor(profile.phase * 891);
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const palette = {
      bubble: "#3c9db4",
      coral: "#c98d86",
      market: "#bb975d",
      treasure: "#648e66",
      turtle: "#769784",
    },
    roof = palette[id];
  let g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#086380");
  g.addColorStop(0.45, "#3cc5c4");
  g.addColorStop(1, "#07617b");
  c.fillStyle = g;
  if(!transparentOcean)c.fillRect(0, 0, w, h);
  c.save();
  c.translate(450, 675);
  c.rotate(-0.075);
  for (const [rx, ry, color] of [
    [370, 610, "#1da9af"],
    [343, 585, "#64cebf"],
    [319, 557, "#a9e0cb"],
    [294, 535, "#f5edce"],
  ]) {
    blob(c, 0, 0, rx*profile.width, ry*profile.length, profile.phase);
    c.fillStyle = color;
    c.fill();
  }
  c.restore();
  for (let n = 0; n < 650; n++) {
    const a = rng() * TAU,
      d = 1.05 + rng() * 0.2,
      x = 450 + Math.cos(a) * 290 * d,
      y = 675 + Math.sin(a) * 540 * d;
    blob(c, x, y, 3 + rng() * 10, 2 + rng() * 6, n);
    c.fillStyle = ["#297e7555", "#698f7844", "#b2c49b55"][n % 3];
    c.fill();
  }
  // Long natural white sand tongue, like the sand spits on Maldivian islands.
  c.beginPath();
  c.moveTo(420, 1110);
  c.bezierCurveTo(540, 1180, 500, 1260, 350, 1315);
  c.quadraticCurveTo(456, 1200, 338, 1130);
  c.fillStyle = "#f8efd5";
  c.fill();
  blob(c, 440, 650, 244, 462, 7);
  c.fillStyle = "#456f41";
  c.fill();
  for (let n = 0; n < profile.trees; n++) {
    const a = rng() * TAU,
      d = Math.sqrt(rng()),
      x = 440 + Math.cos(a) * 235 * d,
      y = 650 + Math.sin(a) * 448 * d;
    const rad = 4 + rng() * 13;
    c.beginPath();
    c.arc(x, y, rad, 0, TAU);
    c.fillStyle = ["#2a563b", "#38683c", "#517c42", "#688b4c", "#7c9854"][
      n % 5
    ];
    c.fill();
  }
  const hubs=missionGroups(id).map(g=>[g.x*1.5,g.y*1.5]);
  c.beginPath();c.moveTo(450,1220);let lastY=1220;
  for(const [x,y] of [...hubs].reverse()){c.quadraticCurveTo(450,(lastY+y)/2,x,y);lastY=y;}
  c.lineWidth=12;c.strokeStyle="#d6c79e";c.stroke();
  for (let i = 0; i < 4; i++) {
    const [x, y] = hubs[i];
    blob(c, x, y, 60, 43, i);
    c.fillStyle = "#e4d7af";
    c.fill();
    c.save();
    c.translate(x + 20, y - 25);
    c.rotate(0.17);
    c.fillStyle = "#183a3340";
    c.fillRect(-21, -8, 50, 36);
    c.fillStyle = roof;
    c.fillRect(-25, -16, 50, 31);
    c.strokeStyle = "#eadbb780";
    c.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      c.beginPath();
      c.moveTo(-25, -14 + k * 4);
      c.lineTo(25, -14 + k * 4);
      c.stroke();
    }
    c.restore();
    if (id === "coral" || id === "turtle") {
      c.beginPath();
      c.ellipse(x - 15, y + 12, 21, 12, 0, 0, TAU);
      c.fillStyle = "#479e9e";
      c.fill();
      c.strokeStyle = "#afbb9f";
      c.lineWidth = 4;
      c.stroke();
    }
  }
  for (let n = 0; n < profile.palms; n++) {
    const a = rng() * TAU,
      d = Math.sqrt(rng()),
      x = 440 + Math.cos(a) * 220 * d,
      y = 650 + Math.sin(a) * 430 * d;
    if (hubs.some(([hx, hy]) => Math.hypot(x - hx, y - hy) < 70)) continue;
    const size = 20 + rng() * 21;
    c.save();
    c.translate(x, y);
    c.rotate(rng() * TAU);
    c.shadowColor = "#163c3444";
    c.shadowOffsetX = 9;
    c.shadowOffsetY = 12;
    c.shadowBlur = 3;
    for (let k = 0; k < 9; k++) {
      c.save();
      c.rotate((k * TAU) / 9);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(size * 0.5, -size * 0.45, size, 0);
      c.quadraticCurveTo(size * 0.5, -size * 0.08, 0, 0);
      c.fillStyle = k % 2 ? "#4d8245" : "#366f41";
      c.fill();
      c.shadowBlur = 0;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = 0;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(size * 0.5, -size * 0.16, size, 0);
      c.strokeStyle = "#a5b77777";
      c.lineWidth = 0.8;
      c.stroke();
      for (let f = 1; f < 6; f++) {
        const xx = (size * f) / 7;
        c.beginPath();
        c.moveTo(xx, -size * 0.12);
        c.lineTo(xx + size * 0.12, -size * 0.08 + f);
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  // Settlements sit in real clearings, with branching sandy lanes and shaded yards.
  const house = (x,y,color,angle=0) => {
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle="#e7dcb7";c.fillRect(-38,-29,76,65);
    c.strokeStyle="#f9efd3";c.lineWidth=3;c.strokeRect(-38,-29,76,65);
    c.fillStyle="#193f3440";c.fillRect(-20,-12,52,38);
    c.fillStyle="#f5e8c8";c.fillRect(-25,-20,50,38);
    c.fillStyle=color;c.fillRect(-29,-24,58,34);
    c.strokeStyle="#fff1cb80";c.lineWidth=1;
    for(let k=0;k<8;k++){c.beginPath();c.moveTo(-25+k*7,-22);c.lineTo(-25+k*7,8);c.stroke();}
    c.fillStyle="#6fa9a0";c.fillRect(-18,13,10,8);c.fillRect(9,13,10,8);
    c.fillStyle="#855e3c";c.fillRect(-4,11,8,16);c.restore();
  };
  hubs.forEach(([x,y],area)=>{
    blob(c,x,y,118+(id==="market"?15:0),85,area+profile.phase);
    c.fillStyle=id==="treasure"?"#c7ca9b":"#e6d8af";c.fill();
    c.strokeStyle="#bdaa80";c.lineWidth=23;c.beginPath();c.moveTo(x-105,y+30);c.bezierCurveTo(x-40,y-30,x+35,y+60,x+110,y+5);c.stroke();
    c.strokeStyle="#f4e6bd";c.lineWidth=17;c.stroke();
    const colors=id==="market"?["#c57968","#d5aa54","#598c94"]:[roof,"#b6aa78",roof];
    [[-69,-37],[28,-43],[70,44],[-40,54]].forEach(([dx,dy],i)=>house(x+dx,y+dy,colors[(i+area)%3],(area%2?.12:-.12)));
    if(id==="coral" || (id==="turtle" && area%2===1)){
      c.strokeStyle="#b5bca1";c.lineWidth=5;c.fillStyle="#52b4b4";
      c.beginPath();c.ellipse(x+15,y+22,29,20,0,0,TAU);c.fill();c.stroke();
      if(id==="coral"){c.strokeStyle="#efb5aa";c.lineWidth=3;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+k*10,y+30);c.lineTo(x+k*10,y+13);c.stroke();}}
    }
    if(id==="treasure" && area===0){c.fillStyle="#aab497";c.fillRect(x-22,y+5,12,35);c.fillRect(x+10,y+5,12,35);c.fillRect(x-25,y,50,10);}
    if(id==="turtle" && area%2===0){c.strokeStyle="#a68b5f";c.lineWidth=3;c.strokeRect(x-12,y+3,42,35);c.fillStyle="#f9ebc7";for(let k=0;k<3;k++){c.beginPath();c.arc(x+k*10,y+20,4,0,TAU);c.fill();}}
    if(id==="bubble" && area===2){c.fillStyle="#eee3bc";c.fillRect(x-9,y-10,18,43);c.fillStyle=roof;c.fillRect(x-19,y-15,38,12);}
  });
  // One larger landmark gives each island an unmistakable identity on arrival.
  landmarks(c,{id},440,665,105);
  if(id==="market"){
    c.strokeStyle="#b8c4ae";c.lineWidth=15;c.beginPath();c.moveTo(445,1260);c.lineTo(625,1260);c.lineTo(625,1190);c.stroke();
    for(let n=0;n<4;n++)house(385+n*42,1120,["#ca9760","#ae7770","#719a90"][n%3]);
  }
  c.fillStyle = "#8e6a46";
  c.fillRect(436, 1200, 20, 110);
  c.strokeStyle = "#d4b487";
  c.lineWidth = 2;
  for (let y = 1200; y < 1310; y += 8) {
    c.beginPath();
    c.moveTo(433, y);
    c.lineTo(459, y);
    c.stroke();
  }
  c.strokeStyle = "#ffffff55";
  c.lineWidth = 2;
  for (let n = 0; n < 3; n++) {
    c.save();
    c.translate(450, 675);
    c.rotate(-0.075);
    blob(c, 0, 0, (305 + n * 12)*profile.width, (548 + n * 13)*profile.length, profile.phase);
    c.stroke();
    c.restore();
  }
}
