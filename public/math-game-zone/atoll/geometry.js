// One geometry definition drives beach rendering, harbor placement, and collisions.
export function islandGeometry(island, index, w, h) {
  const r = Math.min(w, h) * (w < 600 ? 0.125 : 0.095);
  return {
    x: island.x * w,
    y: island.y * h,
    rx: r * (1 + 0.12 * Math.sin(index * 3)),
    ry: r * (0.63 + 0.1 * Math.cos(index)),
    phase: index,
    r,
  };
}
export function shorePoints(g, padding = 0) {
  return Array.from({ length: 100 }, (_, n) => {
    const a = (n / 100) * Math.PI * 2,
      k =
        1 +
        0.075 * Math.sin(a * 3 + g.phase) +
        0.04 * Math.sin(a * 7 + g.phase);
    return {
      x: g.x + Math.cos(a) * (g.rx * k + padding),
      y: g.y + Math.sin(a) * (g.ry * k + padding),
    };
  });
}
export function drawShore(c, g) {
  const points = shorePoints(g);
  c.beginPath();
  points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.closePath();
}
function inside(point, poly) {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    )
      yes = !yes;
  }
  return yes;
}
function spitPoints(g, padding = 0) {
  const rot = g.phase * 0.9,
    pts = [];
  const transform = (x, y) => ({
    x: g.x + x * Math.cos(rot) - y * Math.sin(rot),
    y: g.y + x * Math.sin(rot) + y * Math.cos(rot),
  });
  const a = { x: g.rx * 0.5, y: -g.ry * 0.3 },
    control = { x: g.rx * 1.4, y: -g.ry * 0.2 },
    b = { x: g.rx * 1.25, y: g.ry * 0.35 },
    end = { x: g.rx * 0.4, y: g.ry * 0.55 };
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      u = 1 - t;
    pts.push(
      transform(
        u * u * a.x + 2 * u * t * control.x + t * t * b.x,
        u * u * a.y + 2 * u * t * control.y + t * t * b.y,
      ),
    );
  }
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      u = 1 - t;
    pts.push(
      transform(
        u * u * b.x + 2 * u * t * g.rx * 0.9 + t * t * end.x,
        u * u * b.y + 2 * u * t * g.ry * 0.1 + t * t * end.y,
      ),
    );
  }
  if (padding)
    return pts.map((p) => {
      const dx = p.x - g.x,
        dy = p.y - g.y,
        d = Math.hypot(dx, dy) || 1;
      return { x: p.x + (dx / d) * padding, y: p.y + (dy / d) * padding };
    });
  return pts;
}
const cache = new Map();
export function landAt(x, y, islands, w, h, padding = 0) {
  const key =
    w +
    ":" +
    h +
    ":" +
    padding +
    ":" +
    islands.map((i) => i.id + i.x + i.y).join("|");
  if (!cache.has(key)) {
    if (cache.size > 12) cache.clear();
    cache.set(
      key,
      islands.map((i, n) => {
        const g = islandGeometry(i, n, w, h);
        return {
          g,
          shore: shorePoints(g, padding),
          spit: spitPoints(g, padding),
        };
      }),
    );
  }
  return cache
    .get(key)
    .some(
      ({ g, shore, spit }) =>
        Math.abs(x - g.x) < g.rx * 1.65 + padding &&
        Math.abs(y - g.y) < g.ry * 1.65 + padding &&
        (inside({ x, y }, shore) || inside({ x, y }, spit)),
    );
}
export function harborPoint(island, index, w, h) {
  const g = islandGeometry(island, index, w, h);
  let y = g.y + g.ry + 28;
  while (
    inside({ x: g.x, y }, spitPoints(g, 8)) ||
    inside({ x: g.x, y }, shorePoints(g, 8))
  )
    y += 4;
  return { x: island.x, y: Math.min(0.88, y / h) };
}
export function segmentClear(a, b, islands, w, h) {
  const d = Math.hypot(b.x - a.x, b.y - a.y),
    steps = Math.max(1, Math.ceil(d / 6));
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    if (landAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, islands, w, h, 7))
      return false;
  }
  return true;
}
export function planRoute(start, end, islands, w, h) {
  const a = { x: start.x * w, y: start.y * h },
    b = { x: end.x * w, y: end.y * h };
  if (segmentClear(a, b, islands, w, h)) return [start, end];
  const cols = 30,
    rows = 40,
    dx = w / cols,
    dy = h / rows,
    nodes = [];
  for (let y = 1; y < rows; y++)
    for (let x = 1; x < cols; x++) {
      const p = { x: x * dx, y: y * dy };
      if (!landAt(p.x, p.y, islands, w, h, 9))
        nodes.push({ ...p, ix: x, iy: y, id: `${x},${y}` });
    }
  const map = new Map(nodes.map((n) => [n.id, n]));
  const closest = (p) =>
    [...nodes]
      .sort(
        (x, y) =>
          Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y),
      )
      .find((n) => segmentClear(p, n, islands, w, h));
  const first = closest(a),
    last = closest(b);
  if (!first || !last) return null;
  const open = [first],
    cost = new Map([[first.id, 0]]),
    parent = new Map();
  while (open.length) {
    open.sort(
      (x, y) =>
        cost.get(x.id) +
        Math.hypot(x.x - last.x, x.y - last.y) -
        (cost.get(y.id) + Math.hypot(y.x - last.x, y.y - last.y)),
    );
    const cur = open.shift();
    if (cur.id === last.id) {
      const route = [b];
      let n = cur;
      while (n) {
        route.push({ x: n.x, y: n.y });
        n = parent.get(n.id);
      }
      route.push(a);
      route.reverse();
      const simple = [route[0]];
      let index = 0;
      while (index < route.length - 1) {
        let next = route.length - 1;
        while (
          next > index + 1 &&
          !segmentClear(route[index], route[next], islands, w, h)
        )
          next--;
        simple.push(route[next]);
        index = next;
      }
      return simple.map((p) => ({ x: p.x / w, y: p.y / h }));
    }
    for (let xx = -1; xx <= 1; xx++)
      for (let yy = -1; yy <= 1; yy++) {
        if (!xx && !yy) continue;
        const neighbor = map.get(`${cur.ix + xx},${cur.iy + yy}`);
        if (!neighbor || !segmentClear(cur, neighbor, islands, w, h)) continue;
        const value =
          cost.get(cur.id) + Math.hypot(neighbor.x - cur.x, neighbor.y - cur.y);
        if (value < (cost.get(neighbor.id) ?? Infinity)) {
          cost.set(neighbor.id, value);
          parent.set(neighbor.id, cur);
          if (!open.includes(neighbor)) open.push(neighbor);
        }
      }
  }
  return null;
}
export function waterPosition(point,islands,w,h){if(!landAt(point.x*w,point.y*h,islands,w,h,7))return point;for(let radius=8;radius<Math.max(w,h);radius+=8)for(let n=0;n<32;n++){const a=n*Math.PI/16,p={x:point.x+Math.cos(a)*radius/w,y:point.y+Math.sin(a)*radius/h,angle:point.angle};if(p.x>.045&&p.x<.955&&p.y>.18&&p.y<.84&&!landAt(p.x*w,p.y*h,islands,w,h,7))return p;}return {...point,x:.48,y:.67};}
