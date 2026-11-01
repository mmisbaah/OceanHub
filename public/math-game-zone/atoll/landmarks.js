// Island-specific landmarks in a shared 100-unit local coordinate space.
const TAU = Math.PI * 2;
function oval(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = color;
  c.fill();
}
function box(c, x, y, w, h, color) {
  c.fillStyle = "#173d333a";
  c.fillRect(x + 2, y + 3, w, h);
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function hut(c, x, y, color, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  box(c, -9, -7, 18, 14, "#ac8654");
  c.beginPath();
  c.moveTo(-13, -8);
  c.lineTo(0, -16);
  c.lineTo(13, -8);
  c.lineTo(10, 5);
  c.lineTo(-10, 5);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = "#ffffff55";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, -16);
  c.lineTo(0, 5);
  c.moveTo(-13, -8);
  c.lineTo(13, -8);
  c.stroke();
  c.restore();
}
function coral(c, x, y, color) {
  c.strokeStyle = color;
  c.lineCap = "round";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y + 6);
  c.lineTo(x, y - 7);
  c.moveTo(x, y);
  c.lineTo(x - 6, y - 4);
  c.lineTo(x - 6, y - 8);
  c.moveTo(x, y + 2);
  c.lineTo(x + 6, y - 3);
  c.lineTo(x + 6, y - 7);
  c.moveTo(x, y - 3);
  c.lineTo(x + 3, y - 8);
  c.stroke();
}
function turtle(c, x, y, size = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  for (const side of [-1, 1]) {
    oval(c, side * 5, -3, 4, 1.8, "#728650");
    oval(c, side * 4, 4, 2.8, 1.5, "#728650");
  }
  oval(c, 0, -8, 2.1, 3, "#a3ad71");
  oval(c, 0, 0, 5, 7, "#557548");
  c.strokeStyle = "#a9b57d";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, -5);
  c.lineTo(-3, 0);
  c.lineTo(0, 5);
  c.lineTo(3, 0);
  c.closePath();
  c.stroke();
  c.restore();
}
export const islandDetails = {
  bubble:
    "Fishing dhoni, drying nets, a marine observation pool and blue-roof research hut.",
  coral:
    "Coral nursery pools, pink coral fragments and a reef restoration pavilion.",
  market:
    "Colourful market awnings, produce baskets, pearl shells and a central gathering plaza.",
  treasure:
    "Treasure chest, a stone arch, compass mosaic and a sandy exploration trail.",
  turtle:
    "Protected nesting beach, a fenced nursery, hatchling tracks and a turtle rescue pool.",
};
export function landmarks(c, island, x, y, r) {
  c.save();
  c.translate(x, y);
  c.scale(r / 50, r / 50);
  // Open sandy village clearing reveals each island's functional identity.
  oval(c, 0, 0, 31, 21, "#dfd4a5");
  oval(c, -1, -1, 29, 19, "#efe4bd");
  if (island.id === "bubble") {
    hut(c, -13, -5, "#2389b2", 0.85);
    oval(c, 16, -4, 12, 9, "#819e95");
    oval(c, 16, -4, 10, 7, "#3cbed0");
    for (let i = 0; i < 3; i++) {
      oval(c, 12 + i * 4, -5 + (i % 2) * 3, 2, 1, "#e8c776");
    }
    c.save();
    c.translate(-32, 13);
    c.rotate(-0.3);
    oval(c, 0, 0, 5, 17, "#794c2c");
    oval(c, 0, 0, 3, 13, "#e5b574");
    c.fillStyle = "#327f9d";
    c.fillRect(-2, -6, 4, 8);
    c.restore();
    box(c, -13, 10, 20, 7, "#b39260");
    c.strokeStyle = "#5f766655";
    c.lineWidth = 0.7;
    for (let n = 0; n < 6; n++) {
      c.beginPath();
      c.moveTo(-14 + n * 4, 9);
      c.lineTo(-10 + n * 4, 18);
      c.stroke();
    }
    for (let n = 0; n < 4; n++) {
      c.beginPath();
      c.moveTo(-14, 10 + n * 2);
      c.lineTo(9, 10 + n * 2);
      c.stroke();
    }
    oval(c, 30, 12, 2, 2, "#f5f1d5");
  } else if (island.id === "coral") {
    hut(c, -10, -8, "#cf7b76", 0.85);
    for (const [px, py] of [
      [12, -8],
      [-13, 10],
      [13, 10],
    ]) {
      box(c, px - 8, py - 6, 16, 12, "#77968d");
      c.fillStyle = "#60c1bd";
      c.fillRect(px - 6, py - 4, 12, 8);
      coral(c, px, py, "#ee9ca1");
    }
    coral(c, 32, -1, "#cc777d");
    coral(c, -30, 12, "#a56a8c");
    box(c, -2, 0, 5, 7, "#d7b481");
  } else if (island.id === "market") {
    oval(c, 0, 3, 14, 12, "#c3b487");
    oval(c, 0, 3, 11, 9, "#edddb1");
    hut(c, -19, -9, "#d18b3e", 0.8);
    hut(c, 5, -12, "#b85f68", 0.85);
    hut(c, 21, 4, "#568b91", 0.75);
    box(c, -27, 9, 15, 6, "#987044");
    for (let n = 0; n < 4; n++)
      oval(
        c,
        -25 + n * 3,
        10,
        1.6,
        1.6,
        ["#79a04b", "#daa254", "#bc6c46", "#7d9e52"][n],
      );
    oval(c, -1, 5, 4, 3, "#f8f0dc");
    oval(c, -1, 4, 2, 2, "#d7c6c1");
    c.strokeStyle = "#b3a68a";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-10, 20);
    c.lineTo(0, 8);
    c.lineTo(11, 20);
    c.stroke();
  } else if (island.id === "treasure") {
    // A roofless stone arch and weathered columns, rather than another hut.
    for (const px of [-20, -9]) {
      box(c, px, -12, 6, 17, "#8e9a83");
      box(c, px - 1, -15, 8, 4, "#bac0a3");
    }
    box(c, -21, -17, 19, 5, "#aab497");
    oval(c, 14, 7, 12, 10, "#b7b790");
    oval(c, 14, 7, 10, 8, "#e4d8b3");
    c.strokeStyle = "#788f83";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(14, -1);
    c.lineTo(14, 15);
    c.moveTo(5, 7);
    c.lineTo(23, 7);
    c.stroke();
    c.fillStyle = "#a36a50";
    c.beginPath();
    c.moveTo(14, 0);
    c.lineTo(17, 8);
    c.lineTo(14, 6);
    c.lineTo(11, 8);
    c.fill();
    box(c, -19, 9, 15, 9, "#8c542c");
    box(c, -20, 7, 17, 5, "#b07b3c");
    c.fillStyle = "#e3be61";
    c.fillRect(-17, 7, 2, 11);
    c.fillRect(-8, 7, 2, 11);
    c.fillRect(-13, 11, 3, 3);
    c.strokeStyle = "#b69866";
    c.setLineDash([1, 3]);
    c.beginPath();
    c.moveTo(-5, 17);
    c.quadraticCurveTo(2, 14, 3, 2);
    c.stroke();
    c.setLineDash([]);
  } else if (island.id === "turtle") {
    oval(c, 11, -4, 15, 11, "#8d9d86");
    oval(c, 11, -4, 12, 8, "#55b6b0");
    turtle(c, 11, -4, 0.65);
    hut(c, -16, -10, "#658a68", 0.7);
    c.strokeStyle = "#9e8559";
    c.lineWidth = 1.4;
    c.strokeRect(-25, 5, 25, 14);
    for (let n = 0; n < 7; n++) box(c, -26 + n * 4, 4, 1.5, 4, "#a88b60");
    for (let n = 0; n < 3; n++) {
      oval(c, -20 + n * 7, 12, 2.5, 2, "#b9aa7b");
      oval(c, -20 + n * 7, 12, 1, 1, "#f0e1b0");
    }
    turtle(c, 23, 16, 0.5);
    turtle(c, 30, 21, 0.3);
    c.fillStyle = "#8f8a6333";
    for (let n = 0; n < 6; n++) {
      c.fillRect(23 + n * 1.5, 22 + n * 1.2, 1, 1);
      c.fillRect(26 + n * 1.5, 22 + n * 1.2, 1, 1);
    }
  }
  c.restore();
}
