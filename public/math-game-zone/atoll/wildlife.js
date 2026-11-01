// Top-down articulated wildlife, with independent paths and gait cycles.
const TAU = Math.PI * 2;
function ellipse(c, x, y, rx, ry, color, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fillStyle = color;
  c.fill();
}
function manta(c, t) {
  const flap = Math.sin(t * 1.8),
    span = 32 + flap * 4;
  let g = c.createLinearGradient(-span, 0, span, 0);
  g.addColorStop(0, "#285563");
  g.addColorStop(0.5, "#123849");
  g.addColorStop(1, "#376878");
  c.beginPath();
  c.moveTo(-5, -15);
  c.bezierCurveTo(-13, -13, -span, -20 + flap * 6, -span, 0);
  c.quadraticCurveTo(-17, 3, -6, 15);
  c.lineTo(6, 15);
  c.quadraticCurveTo(17, 3, span, 0);
  c.bezierCurveTo(span, -20 + flap * 6, 13, -13, 5, -15);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  ellipse(c, 0, 0, 8, 16, "#234b58");
  c.strokeStyle = "#133d4d";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(0, 12);
  c.quadraticCurveTo(3 + Math.sin(t) * 3, 30, Math.sin(t) * 6, 47);
  c.stroke();
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-5, -12);
  c.quadraticCurveTo(-11, -24, -5, -21);
  c.moveTo(5, -12);
  c.quadraticCurveTo(11, -24, 5, -21);
  c.strokeStyle = "#416977";
  c.stroke();
  c.strokeStyle = "#8cb4b533";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-26, -5);
  c.quadraticCurveTo(-14, -9, -7, 7);
  c.moveTo(26, -5);
  c.quadraticCurveTo(14, -9, 7, 7);
  c.stroke();
  ellipse(c, -7, -12, 1, 1, "#9abec4");
  ellipse(c, 7, -12, 1, 1, "#9abec4");
}
function turtle(c, t) {
  const stroke = Math.sin(t * 2.4) * 0.38;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 9, -5);
    c.rotate(side * (0.75 + stroke));
    ellipse(c, side * 6, 0, 10, 3.5, "#66896b");
    c.restore();
    c.save();
    c.translate(side * 7, 12);
    c.rotate(side * (-0.6 - stroke * 0.5));
    ellipse(c, side * 3, 0, 6, 3, "#6f8e66");
    c.restore();
  }
  ellipse(c, 0, -20, 4.5, 7, "#9ca879");
  ellipse(c, 0, -22, 3.2, 4, "#b1b88c");
  ellipse(c, -2.8, -24, 1, 1, "#163c3b");
  ellipse(c, 2.8, -24, 1, 1, "#163c3b");
  let g = c.createRadialGradient(-4, -5, 1, 0, 0, 19);
  g.addColorStop(0, "#b1a86a");
  g.addColorStop(0.6, "#6d8050");
  g.addColorStop(1, "#3e5e43");
  ellipse(c, 0, 0, 12, 17, g);
  c.strokeStyle = "#c3c39799";
  c.lineWidth = 0.8;
  for (let n = 0; n < 5; n++) {
    c.beginPath();
    const y = -12 + n * 6;
    c.moveTo(-8, y);
    c.lineTo(0, y - 3);
    c.lineTo(8, y);
    c.moveTo(0, y - 3);
    c.lineTo(0, y + 3);
    c.stroke();
  }
  c.beginPath();
  c.ellipse(0, 0, 10, 15, 0, 0, TAU);
  c.stroke();
  ellipse(c, 0, 18, 1.2, 3, "#70895d");
}
function dolphin(c, t, index) {
  const swing = Math.sin(t * 4 + index) * 2,
    breach = Math.pow(Math.max(0, Math.sin(t * 0.9 + index * 0.6)), 8);
  c.scale(1 + breach * 0.1, 1 + breach * 0.1);
  let g = c.createLinearGradient(-9, 0, 9, 0);
  g.addColorStop(0, "#456d7f");
  g.addColorStop(0.48, "#99b9c2");
  g.addColorStop(0.65, "#789aa9");
  g.addColorStop(1, "#365e73");
  c.beginPath();
  c.moveTo(0, -28);
  c.bezierCurveTo(5, -24, 9, -12, 7, 0);
  c.quadraticCurveTo(6, 10, swing, 20);
  c.quadraticCurveTo(-6, 11, -7, 0);
  c.bezierCurveTo(-9, -12, -5, -24, 0, -28);
  c.fillStyle = g;
  c.fill();
  ellipse(c, 0, -27, 1.8, 6, "#89aab8");
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * 5, -8);
    c.quadraticCurveTo(side * 15, 0, side * 13, 4);
    c.lineTo(side * 5, -1);
    c.fillStyle = "#416c80";
    c.fill();
    c.beginPath();
    c.moveTo(swing, 18);
    c.quadraticCurveTo(swing + side * 11, 16, swing + side * 11, 23);
    c.quadraticCurveTo(swing + side * 4, 22, swing, 25);
    c.fill();
  }
  c.beginPath();
  c.moveTo(-1, -6);
  c.quadraticCurveTo(8, 2, 3, 5);
  c.lineTo(-2, 0);
  c.fillStyle = "#31576c";
  c.fill();
  ellipse(c, -3, -20, 0.7, 0.7, "#0b344d");
  ellipse(c, 3, -20, 0.7, 0.7, "#0b344d");
  if (breach > 0.3) {
    c.strokeStyle = `rgba(237,255,255,${breach * 0.6})`;
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, 10, 13 + breach * 9, 30, 0, 0, TAU);
    c.stroke();
  }
}
function bird(c, t, index, shadow = false) {
  const flap = Math.sin(t * 5 + index),
    glide = Math.sin(t * 0.5 + index) > 0.25,
    wing = glide ? 17 : 12 + flap * 5;
  c.fillStyle = shadow ? "#0639472b" : "#fffdf1";
  c.beginPath();
  c.moveTo(0, -5);
  c.quadraticCurveTo(-8, -9, -wing, -2 + flap * 3);
  c.lineTo(-8, 3);
  c.lineTo(-2, 1);
  c.lineTo(0, 9);
  c.lineTo(2, 1);
  c.lineTo(8, 3);
  c.lineTo(wing, -2 + flap * 3);
  c.quadraticCurveTo(8, -9, 0, -5);
  c.fill();
  ellipse(c, 0, -4, 2, 5, shadow ? "#0639472b" : "#fffdf1");
  if (!shadow) {
    c.fillStyle = "#5b737d";
    c.beginPath();
    c.moveTo(-1, -8);
    c.lineTo(0, -13);
    c.lineTo(1, -8);
    c.fill();
  }
}
export class Wildlife {
  constructor() {
    this.animals = [
      ...Array.from({ length: 3 }, (_, i) => ({
        kind: "dolphin",
        phase: i * 0.12,
        group: 0,
        size: 0.67 + i * 0.05,
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        kind: "manta",
        phase: i * 2.2,
        group: 1,
        size: 0.7 + i * 0.09,
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        kind: "turtle",
        phase: i * 1.7,
        group: 2,
        size: 0.7 + i * 0.07,
      })),
      ...Array.from({ length: 7 }, (_, i) => ({
        kind: "bird",
        phase: i * 0.83,
        group: 3,
        size: 0.55 + i * 0.04,
      })),
    ];
  }
  draw(c, w, h, t, islands, above = false, roam = false) {
    const mobile = w < 600;
    for (let index = 0; index < this.animals.length; index++) {
      const a = this.animals[index];
      if ((a.kind === "bird") !== above) continue;
      const speed =
          a.kind === "dolphin"
            ? 0.095
            : a.kind === "bird"
              ? 0.08
              : a.kind === "manta"
                ? 0.043
                : 0.028,
        angle = t * speed + a.phase;
      const reachX=roam ? .43 : .34,reachY=roam ? .43 : .26;
      let x = w * (0.5 + reachX * Math.sin(angle + a.group)),
        y = h * ((roam ? .5 : .48) + reachY * Math.sin(angle * 1.37 + a.group * 1.7));
      const dx = w * reachX * Math.cos(angle + a.group),
        dy = h * reachY * 1.37 * Math.cos(angle * 1.37 + a.group * 1.7);
      if (a.kind === "dolphin") {
        x += Math.sin(a.phase * 15) * 18;
        y += a.phase * 100;
      }
      if (!above) {
        for (const i of islands) {
          let ox = x - i.x * w,
            oy = y - i.y * h;
          const dist = Math.hypot(ox, oy),
            radius = Math.min(w, h) * (mobile ? 0.18 : 0.14);
          if (dist < radius) {
            const theta = Math.atan2(oy, ox);
            x = i.x * w + Math.cos(theta) * radius;
            y = i.y * h + Math.sin(theta) * radius;
          }
        }
      }
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(dy, dx) + Math.PI / 2);
      const scale = a.size * (mobile ? 0.83 : 1.1);
      c.scale(scale, scale);
      if (above) {
        c.save();
        c.translate(19, 27);
        bird(c, t, index, true);
        c.restore();
        bird(c, t, index);
      } else {
        c.globalAlpha = a.kind === "dolphin" ? 0.8 : 0.67;
        c.shadowColor = "#06465b55";
        c.shadowBlur = 5;
        c.shadowOffsetX = 6;
        c.shadowOffsetY = 8;
        if (a.kind === "manta") manta(c, t + a.phase);
        if (a.kind === "turtle") turtle(c, t + a.phase);
        if (a.kind === "dolphin") dolphin(c, t, index);
      }
      c.restore();
    }
  }
}
