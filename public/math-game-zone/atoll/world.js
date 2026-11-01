import { harborPoint, landAt, planRoute, waterPosition } from "./geometry.js";
import { islands, saveView } from "./state.js";
import { terrain, surf } from "./terrain.js";
import { Wildlife } from "./wildlife.js";
const TAU = Math.PI * 2,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class World {
  constructor(canvas, state, onNear, onGoal) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = state;
    this.onNear = onNear;
    this.onGoal = onGoal;
    this.keys = new Set();
    this.stick = { x: 0, y: 0 };
    this.boat = { ...state.position, speed: 0 };
    this.wakes = [];
    this.auto = null;
    this.paused = false;
    this.boostUntil = 0;
    this.cooldown = 0;
    this.last = performance.now();
    this.saved = 0;
    this.preference = matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = this.preference.matches;
    this.preference.addEventListener("change", () => {
      this.reduced = this.preference.matches;
      this.invalidate();
    });
    this.wildlife = new Wildlife();
    this.resize();
    addEventListener("resize", () => this.resize());
    this.invalidate();
    document.addEventListener("visibilitychange", () => this.invalidate());
  }
  resize() {
    const viewport=document.querySelector?.('#stations')?.getBoundingClientRect?.()||this.canvas.getBoundingClientRect?.();
    this.w = viewport?.width || innerWidth;
    this.h = viewport?.height || innerHeight;
    this.screenW=innerWidth;this.screenH=innerHeight;this.mapTop=viewport?.top||0;
    const d = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = this.screenW * d;
    this.canvas.height = this.screenH * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    Object.assign(this.boat,waterPosition(this.boat,islands,this.w,this.h));
    this.landscape = terrain(this.w, this.h, islands, true);
    this.invalidate();
  }
  point(p) {
    return { x: p.x * this.w, y: p.y * this.h };
  }
  harbor(i) {
    return harborPoint(i, islands.indexOf(i), this.w, this.h);
  }
  sail(i) {
    const end = this.harbor(i),
      b = this.boat;
    const route = planRoute(b, end, islands, this.w, this.h);
    if (!route) {
      this.onGoal("Steer away from the beach before engaging autopilot.");
      return false;
    }
    this.auto = { route, t: 0, island: i };
    this.onMode?.("NAVIGATING");
    this.invalidate();
    this.onGoal(`Sailing to ${i.name} · dock when the harbor glows`);
  }
  boost() {
    if (performance.now() < this.cooldown) return false;
    this.boostUntil = performance.now() + 3000;
    this.cooldown = performance.now() + 9000;
    return true;
  }
  persist() {
    this.state.position = {
      x: this.boat.x,
      y: this.boat.y,
      angle: this.boat.angle,
    };
    saveView(this.state.position);
  }
  nearest() {
    let found = null,
      d = Infinity;
    for (const i of islands) {
      const h = this.harbor(i),
        distance = Math.hypot(
          (h.x - this.boat.x) * this.w,
          (h.y - this.boat.y) * this.h,
        );
      if (distance < d) {
        found = i;
        d = distance;
      }
    }
    return d < Math.max(55, Math.min(this.w, this.h) * 0.095) ? found : null;
  }
  update(dt, now) {
    if (this.paused) return;
    const b = this.boat;
    let turn =
        (this.keys.has("ArrowRight") || this.keys.has("d") ? 1 : 0) -
        (this.keys.has("ArrowLeft") || this.keys.has("a") ? 1 : 0) +
        this.stick.x,
      thrust =
        (this.keys.has("ArrowUp") || this.keys.has("w") ? 1 : 0) -
        (this.keys.has("ArrowDown") || this.keys.has("s") ? 1 : 0) -
        this.stick.y;
    if (Math.abs(turn) + Math.abs(thrust) > 0.08 && this.auto) {
      this.auto = null;
      this.onMode?.("IDLE");
    }
    if (this.auto) {
      const a = this.auto;
      a.t = Math.min(1, a.t + dt * 0.22 * (now < this.boostUntil ? 1.8 : 1));
      const lengths = a.route
        .slice(1)
        .map((p, i) =>
          Math.hypot(
            (p.x - a.route[i].x) * this.w,
            (p.y - a.route[i].y) * this.h,
          ),
        );
      let distance = a.t * lengths.reduce((x, y) => x + y, 0),
        index = 0;
      while (index < lengths.length - 1 && distance > lengths[index])
        distance -= lengths[index++];
      const fraction = lengths[index] ? distance / lengths[index] : 1,
        from = a.route[index],
        to = a.route[index + 1];
      const nx = from.x + (to.x - from.x) * fraction,
        ny = from.y + (to.y - from.y) * fraction;
      const angle = Math.atan2((ny - b.y) * this.h, (nx - b.x) * this.w);
      b.angle +=
        Math.atan2(Math.sin(angle - b.angle), Math.cos(angle - b.angle)) *
        Math.min(1, dt * 7);
      b.x = nx;
      b.y = ny;
      b.speed = 75;
      if (a.t === 1) {
        b.speed = 0;
        this.auto = null;
        this.onMode?.("IDLE");
        this.onGoal(`Arrived at ${a.island.name} · press Space or tap Dock`);
      }
    } else {
      b.angle += turn * dt * 2.3;
      b.speed += thrust * dt * 90;
      b.speed *= Math.exp(-dt * 1.4);
      const max = now < this.boostUntil ? 160 : 85;
      b.speed = clamp(b.speed, -35, max);
      b.x += (Math.cos(b.angle) * b.speed * dt) / this.w;
      b.y += (Math.sin(b.angle) * b.speed * dt) / this.h;
      b.x = clamp(b.x, 0.045, 0.955);
      b.y = clamp(b.y, 0.18, 0.84);
      if (landAt(b.x * this.w, b.y * this.h, islands, this.w, this.h, 7)) {
        b.x -= (Math.cos(b.angle) * b.speed * dt) / this.w;
        b.y -= (Math.sin(b.angle) * b.speed * dt) / this.h;
        b.speed = 0;
      }
    }
    if (Math.abs(b.speed) > 8 && Math.random() < 0.7) {
      this.wakes.push({
        x: b.x * this.w - Math.cos(b.angle) * 19,
        y: b.y * this.h - Math.sin(b.angle) * 19,
        age: 0,
        size: Math.random() * 3 + 1,
      });
    }
    for (const p of this.wakes) p.age += dt;
    this.wakes = this.wakes.filter((p) => p.age < 1.8);
    this.onNear(this.nearest());
    this.saved += dt;
    if (this.saved > 3) {
      this.persist();
      this.saved = 0;
    }
  }
  get paused() {
    return this._paused || false;
  }
  set paused(value) {
    this._paused = value;
    if (this.landscape) this.invalidate();
  }
  invalidate() {
    if (!this.canvas) return;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    if (document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  frame(now) {
    this.raf = null;
    if (document.hidden) return;
    const dt = Math.min(0.04, (now - this.last) / 1000);
    this.last = now;
    this.update(dt, now);
    this.draw(now / 1000);
    if (
      !this.paused &&
      (!this.reduced ||
        this.auto ||
        Math.abs(this.boat.speed) > 0.5 ||
        this.wakes.length ||
        this.keys.size ||
        Math.abs(this.stick.x) + Math.abs(this.stick.y) > 0.05)
    )
      this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  draw(t) {
    const c = this.ctx,
      w = this.screenW,
      h = this.screenH;
    const sea=c.createRadialGradient(w*.49,h*.5,10,w*.49,h*.5,Math.max(w,h)*.75);
    sea.addColorStop(0,'#76e0d5');sea.addColorStop(.55,'#35bfc9');sea.addColorStop(1,'#1799b5');c.fillStyle=sea;c.fillRect(0,0,w,h);
    c.drawImage(this.landscape, 0, this.mapTop, this.w, this.h);
    const time = this.reduced ? 0 : t;
    c.lineWidth = 1;
    for (let j = 0; j < 24; j++) {
      c.beginPath();
      for (let x = 0; x <= w; x += 18) {
        const y =
          (j * h) / 22 +
          Math.sin(x / 110 + time * 0.3 + j) * 11 +
          Math.sin(x / 50 - time * 0.2) * 4;
        x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = j % 3 === 0 ? "#cafff414" : "#89ffff0b";
      c.stroke();
    }
    for (let j = 0; j < 27; j++) {
      const x = (j * 127 + time * 8) % w,
        y = (j * 173 + Math.sin(time * 0.3 + j) * 22) % h;
      c.beginPath();
      c.ellipse(x, y, 23 + Math.sin(time + j) * 8, 5, 0.3, 0, TAU);
      c.strokeStyle = "#b7fff913";
      c.stroke();
    }
    const roamingIslands=islands.map(i=>({...i,x:i.x*this.w/w,y:(this.mapTop+i.y*this.h)/h}));
    this.wildlife.draw(c, w, h, time, roamingIslands,false,true);
    c.save();c.translate(0,this.mapTop);
    surf(c, this.w, this.h, time, islands);
    const nearby = this.nearest();
    if (nearby) {
      const port = this.point(this.harbor(nearby));
      c.beginPath();
      c.ellipse(port.x, port.y, 24 + Math.sin(time * 4) * 3, 13, 0, 0, TAU);
      c.strokeStyle = "#fde68a";
      c.lineWidth = 2;
      c.shadowColor = "#fcd34d";
      c.shadowBlur = 12;
      c.stroke();
      c.shadowBlur = 0;
    }
    if (this.auto) {
      const a = this.auto;
      c.beginPath();
      a.route.forEach((p, i) =>
        i ? c.lineTo(p.x * this.w, p.y * this.h) : c.moveTo(p.x * this.w, p.y * this.h),
      );
      c.setLineDash([4, 9]);
      c.strokeStyle = "#ecfeff70";
      c.lineWidth = 2;
      c.stroke();
      c.setLineDash([]);
    }
    for (const p of this.wakes) {
      c.beginPath();
      c.arc(p.x, p.y, p.size + p.age * 4, 0, TAU);
      c.fillStyle = `rgba(230,255,255,${(1 - p.age / 1.8) * 0.6})`;
      c.fill();
    }
    this.drawBoat(c);
    c.restore();
    this.wildlife.draw(c, w, h, time, roamingIslands, true,true);
  }
  drawBoat(c) {
    const b = this.boat,
      p = this.point(b);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(b.angle + Math.PI / 2);
    c.shadowColor = "#00344e88";
    c.shadowBlur = 9;
    c.shadowOffsetY = 8;
    c.beginPath();
    c.moveTo(0, -29);
    c.bezierCurveTo(16, -8, 17, 20, 0, 29);
    c.bezierCurveTo(-17, 20, -16, -8, 0, -29);
    c.fillStyle = this.state.hull;
    c.fill();
    c.strokeStyle = "#e3b77d";
    c.lineWidth = 2;
    c.stroke();
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.fillStyle = "#e4c38f";
    c.fillRect(-6, -10, 12, 30);
    c.beginPath();
    c.moveTo(0, -26);
    c.bezierCurveTo(0, -45, 15, -43, 10, -33);
    c.strokeStyle = "#7f3b22";
    c.lineWidth = 4;
    c.stroke();
    c.beginPath();
    c.moveTo(0, 19);
    c.lineTo(0, -28);
    c.strokeStyle = "#64381f";
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.moveTo(-1, -26);
    c.lineTo(23, 11);
    c.lineTo(-1, 4);
    c.closePath();
    c.fillStyle = this.state.sail;
    c.fill();
    c.strokeStyle = "#fff8";
    c.lineWidth = 1;
    c.stroke();
    c.beginPath();
    c.moveTo(-1, -26);
    c.lineTo(-18, 8);
    c.lineTo(-1, 4);
    c.fillStyle = this.state.sail;
    c.globalAlpha = 0.8;
    c.fill();
    c.restore();
  }
}
