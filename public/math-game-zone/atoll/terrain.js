import { islandGeometry, drawShore, harborPoint } from "./geometry.js";
import { landmarks } from "./landmarks.js";
// Maldives-inspired procedural terrain. Cached at viewport size; no remote assets.
const TAU = Math.PI * 2;
function random(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function outline(c, x, y, rx, ry, phase = 0) {
  c.beginPath();
  for (let n = 0; n <= 100; n++) {
    const a = (n / 100) * TAU,
      r = 1 + 0.075 * Math.sin(a * 3 + phase) + 0.04 * Math.sin(a * 7 + phase);
    const px = x + Math.cos(a) * rx * r,
      py = y + Math.sin(a) * ry * r;
    n ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}
function palm(c, x, y, size, rotation, rng) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.strokeStyle = "#463f2270";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(1, 2);
  c.quadraticCurveTo(5, 9, 12, 14);
  c.stroke();
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * TAU + rng() * 0.3;
    c.save();
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(size * 0.45, -size * 0.5, size, 0);
    c.quadraticCurveTo(size * 0.43, -size * 0.1, 0, 0);
    c.fillStyle = n % 2 ? "#2e713e" : "#45864b";
    c.fill();
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(size * 0.5, -size * 0.16, size, 0);
    c.strokeStyle = "#8da85b88";
    c.lineWidth = 0.65;
    c.stroke();
    c.restore();
  }
  c.fillStyle = "#b8a069";
  c.beginPath();
  c.arc(0, 0, 1.6, 0, TAU);
  c.fill();
  c.restore();
}
export function terrain(w, h, islands, transparentOcean = false) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d"),
    rng = random(1947),
    size = Math.min(w, h),
    r = size * (w < 600 ? 0.125 : 0.095);
  let g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#083958");
  g.addColorStop(0.5, "#08708a");
  g.addColorStop(1, "#062b50");
  c.fillStyle = g;
  if(!transparentOcean)c.fillRect(0, 0, w, h);
  // Broad broken reef rim and a navigable lagoon basin.
  g = c.createRadialGradient(
    w * 0.49,
    h * 0.48,
    size * 0.1,
    w * 0.49,
    h * 0.48,
    Math.max(w, h) * 0.56,
  );
  g.addColorStop(0, "#3bd1ce");
  g.addColorStop(0.48, "#1bb9bd");
  g.addColorStop(0.75, "#08869b");
  g.addColorStop(1, "#083857");
  c.fillStyle = g;
  if(!transparentOcean)c.fillRect(0, 0, w, h);
  for (const [width, color, offset] of [
    [0.1, "#105d7348", 0],
    [0.065, "#4f9f9455", -0.007],
    [0.035, "#82bda14a", -0.013],
  ]) {
    c.beginPath();
    let pen = false;
    for (let j = 0; j <= 360; j++) {
      const a = (j / 360) * TAU;
      if ((a > 0.3 && a < 0.48) || (a > 3.35 && a < 3.55)) {
        pen = false;
        continue;
      }
      const wobble = 1 + 0.025 * Math.sin(a * 7) + 0.018 * Math.cos(a * 11),
        x = w * 0.49 + Math.cos(a) * w * (0.46 + offset) * wobble,
        y = h * 0.49 + Math.sin(a) * h * (0.39 + offset) * wobble;
      pen ? c.lineTo(x, y) : c.moveTo(x, y);
      pen = true;
    }
    c.strokeStyle = color;
    c.lineWidth = size * width;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  }
  for (let n = 0; n < 620; n++) {
    const a = rng() * TAU;
    if ((a > 0.3 && a < 0.48) || (a > 3.35 && a < 3.55)) continue;
    const wobble = 1 + 0.025 * Math.sin(a * 7) + 0.018 * Math.cos(a * 11);
    const spread = (rng() - 0.5) * size * 0.075;
    const x = w * 0.49 + Math.cos(a) * (w * 0.455 * wobble + spread);
    const y = h * 0.49 + Math.sin(a) * (h * 0.385 * wobble + spread);
    outline(c, x, y, 2 + rng() * size * 0.012, 1 + rng() * size * 0.009, n);
    c.fillStyle = ["#276f6d40", "#86b39b55", "#b2d6b42b", "#347b7440"][n % 4];
    c.fill();
  }
  // Submerged coral bommies and sandy streaks.
  for (let n = 0; n < 210; n++) {
    const x = rng() * w,
      y = (0.13 + rng() * 0.74) * h;
    if (islands.some((i) => Math.hypot(x - i.x * w, y - i.y * h) < r * 1.8))
      continue;
    const radius = 2 + rng() * size * 0.023;
    outline(c, x, y, radius, radius * 0.53, n);
    c.fillStyle = ["#075f722d", "#397a6d30", "#3c8d7730", "#bdf0d52b"][n % 4];
    c.fill();
  }
  islands.forEach((i, index) => {
    const geometry = islandGeometry(i, index, w, h),
      { x, y, rx, ry } = geometry;
    g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.2);
    g.addColorStop(0, "#c1f8d8c0");
    g.addColorStop(0.5, "#65dfd466");
    g.addColorStop(1, "#66e9df00");
    c.fillStyle = g;
    c.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6);
    for (let band = 3; band >= 1; band--) {
      outline(c, x, y, rx * (1 + band * 0.16), ry * (1 + band * 0.2), index);
      c.fillStyle = ["", "#d5ead1aa", "#7acfc5aa", "#309d9e77"][band];
      c.fill();
    }
    for (let n = 0; n < 45; n++) {
      const a = rng() * TAU,
        dist = 1.05 + rng() * 0.45;
      outline(
        c,
        x + Math.cos(a) * rx * dist,
        y + Math.sin(a) * ry * dist,
        2 + rng() * 5,
        1 + rng() * 3,
        n,
      );
      c.fillStyle = "#3a8f7c55";
      c.fill();
    }
    outline(c, x + 3, y + 5, rx, ry, index);
    c.fillStyle = "#07536944";
    c.fill();
    drawShore(c, geometry);
    g = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
    g.addColorStop(0, "#fff7db");
    g.addColorStop(0.6, "#ede4bd");
    g.addColorStop(1, "#dbce9e");
    c.fillStyle = g;
    c.fill();
    // Crescent sand spit and a forested interior.
    c.save();
    c.translate(x, y);
    c.rotate(index * 0.9);
    c.beginPath();
    c.moveTo(rx * 0.5, -ry * 0.3);
    c.quadraticCurveTo(rx * 1.4, -ry * 0.2, rx * 1.25, ry * 0.35);
    c.quadraticCurveTo(rx * 0.9, ry * 0.1, rx * 0.4, ry * 0.55);
    c.fillStyle = "#f6edc9";
    c.fill();
    c.restore();
    outline(c, x - r * 0.04, y - r * 0.04, rx * 0.64, ry * 0.65, index + 1);
    c.fillStyle = "#416d3a";
    c.fill();
    for (let n = 0; n < 60; n++) {
      const a = rng() * TAU,
        d = Math.sqrt(rng());
      const px = x + Math.cos(a) * rx * 0.6 * d,
        py = y + Math.sin(a) * ry * 0.59 * d;
      c.beginPath();
      c.arc(px, py, 2 + rng() * 4, 0, TAU);
      c.fillStyle = ["#3c6d3b", "#5b8240", "#285b37", "#73934b"][n % 4];
      c.fill();
    }
    for (let n = 0; n < 8; n++) {
      const a = (n / 8) * TAU + index * 0.7;
      palm(
        c,
        x + Math.cos(a) * rx * 0.43,
        y + Math.sin(a) * ry * 0.37,
        r * (0.23 + rng() * 0.11),
        a,
        rng,
      );
    }
    for (let n = 0; n < 80; n++) {
      const a = rng() * TAU,
        d = 0.75 + rng() * 0.2;
      c.fillStyle = "#b2a47544";
      c.fillRect(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 0.7, 0.7);
    }
    landmarks(c, i, x, y, r);
    // Timber jetty connects each island with its existing harbor location.
    const py = harborPoint(i, index, w, h).y * h;
    c.fillStyle = "#104a5666";
    c.fillRect(x - 4, y + ry * 0.7, 12, py - y - ry * 0.7 + 4);
    c.fillStyle = "#866244";
    c.fillRect(x - 5, y + ry * 0.65, 10, py - y - ry * 0.65);
    c.strokeStyle = "#d6b58a";
    c.lineWidth = 1;
    for (let yy = y + ry * 0.65; yy < py; yy += 4) {
      c.beginPath();
      c.moveTo(x - 6, yy);
      c.lineTo(x + 6, yy);
      c.stroke();
    }
    c.fillStyle = "#795638";
    c.fillRect(x - 12, py - 5, 24, 8);
  });
  return canvas;
}
export function surf(c, w, h, t, islands) {
  const r = Math.min(w, h) * (w < 600 ? 0.125 : 0.095);
  c.lineWidth = 1;
  islands.forEach((i, index) => {
    for (let n = 0; n < 3; n++) {
      const phase = (t * 0.16 + n / 3 + index * 0.13) % 1;
      c.globalAlpha = (1 - phase) * 0.32;
      outline(
        c,
        i.x * w,
        i.y * h,
        r * (1.06 + phase * 0.35),
        r * 0.73 * (1.06 + phase * 0.4),
        index,
      );
      c.strokeStyle = "#f3fff0";
      c.stroke();
    }
  });
  c.globalAlpha = 1;
}
