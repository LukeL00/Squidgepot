// Soft bodies in the jar: every toy is a ring of points that keeps its area and slowly pulls back to its shape.
// Units: the jar is about 10 wide, y goes up, the floor is 0.
class Body {
  constructor(t, x, y, fin = 0, id = kind(t), r = 0) { // t: step in the chain or special, id: which toy it looks like
    const T = outline(id), n = T.n; Object.assign(this, { t, id, ice: 0, bub: 0, n, fin, age: 0, size: 1, grow: 1, mood: 0, moodT: 0, over: 0, squash: 0, cx: x, cy: y, a: 0, held: null, flash: 0 });
    for (const k of ['x', 'y', 'px', 'py', 'vx', 'vy', 'qx', 'qy', 'ao']) this[k] = new Float32Array(n);
    r ||= T.r; this.R = r; const k = T.k * r; this.k = k;
    for (let i = 0; i < n; i++) { this.qx[i] = (T.ring[i][0] - T.cx) * k; this.qy[i] = (T.ring[i][1] - T.cy) * k; this.x[i] = x + this.qx[i]; this.y[i] = y + this.qy[i]; }
    this.w = n / r ** 1.4 / (T.stone ? 1.5 : 1); // how easily a point is pushed
    this.M = [1, 0, 0, 1]; this.box();
  }
  box() {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, X = 0, Y = 0; const { x, y, n } = this;
    for (let i = 0; i < n; i++) { const u = x[i], v = y[i]; if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v; X += u; Y += v; }
    this.x0 = a; this.x1 = b; this.y0 = c; this.y1 = d; this.cx = X / n; this.cy = Y / n;
  }
  push(dx, dy) { for (let i = 0; i < this.n; i++) { this.vx[i] += dx; this.vy[i] += dy; } }
}
// The inside of the jar: half its width at height y.
const step01 = (a, b, y) => { const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); };
const JARS = {
  jar: { name: 'Jar', half: () => 5 },
  bowl: { name: 'Fishbowl', half: y => 3.55 + 1.45 * step01(0, 3.6, y) - .85 * step01(7.5, 12, y) },
  vase: { name: 'Vase', half: y => 3.1 + 1.9 * step01(1.5, 9.5, y) },
  waist: { name: 'Hourglass', half: y => 5 - 1.35 * Math.exp(-(((y - 5.6) / 1.9) ** 2)) },
  bottle: { name: 'Bottle', half: y => 5 - 1.7 * step01(6.8, 10.6, y) },
};
class World {
  constructor(W = 10, shape = 'jar', pegs = []) { this.shape_ = shape; this.pegs = pegs; this.gx = 0; this.k = W / 10; this.prof = JARS[shape].half; this.W = W; this.H = 11.6; this.b = []; this.g = 34; this.hits = []; this.touch = new Set(); this.sub = 4; }
  add(b) { this.b.push(b); return b; }
  half(y) { return this.prof(y) * this.k; }
  step(dt) {
    this.touch.clear(); this.hits.length = 0;
    for (const b of this.b) { b.age += dt; b.pvx = b.vy[0]; for (let i = 0; i < b.n; i++) b.ao[i] *= .8; if (b.grow < 1) b.grow = Math.min(1, b.grow + dt * 1.6); }
    const h = dt / this.sub; for (let s = 0; s < this.sub; s++) this.substep(h);
  }
  substep(h) {
    const B = this.b, N = B.length;
    for (const b of B) {
      const { n, x, y, px, py, vx, vy } = b; this.hold(b, h); const g = b.bub ? -this.g * .1 : this.g; if (b.bub) for (let i = 0; i < n; i++) { vx[i] *= .994; vy[i] *= .994; }
      for (let i = 0; i < n; i++) { vx[i] += this.gx * h; vy[i] -= g * h; px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * h; y[i] += vy[i] * h; }
      this.shape(b); b.box();
    }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = B[i], b = B[j]; if (a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0) continue;
      const c = this.into(a, b) + this.into(b, a);
      if (c) {
        this.touch.add(a).add(b); if (a.t === b.t) this.hits.push([a, b]); else if (a.t > STONE || b.t > STONE || a.bub || b.bub) this.hits.push([a, b]);
        const dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy) || 1e-3, min = (a.R * a.grow + b.R * b.grow) * .5;
        if (d < min) { const m = (min - d) * .1 / d, s = a.w * b.n / (a.w * b.n + b.w * a.n); for (let k = 0; k < a.n; k++) { a.x[k] -= dx * m * s; a.y[k] -= dy * m * s; } for (let k = 0; k < b.n; k++) { b.x[k] += dx * m * (1 - s); b.y[k] += dy * m * (1 - s); } }
      }
    }
    const C = 1.3, flat = this.shape_ === 'jar', L = this.half(0);
    for (const b of B) {
      const { n, x, y, px, py, vx, vy, ao } = b; let mx = 0, my = 0;
      for (let i = 0; i < n; i++) {
        let hit = 0;
        const H = flat ? L : this.half(y[i]), over = Math.abs(x[i]) - H;
        if (over > 0) { hit = 2; const s = Math.sign(x[i]); if (flat) x[i] = s * L; else { const m = Math.max(-1.5, Math.min(1.5, (this.half(y[i] + .05) - H) / .05)), q = over / (1 + m * m); x[i] -= s * q; y[i] += q * m; } }
        for (const p of this.pegs) { const u = x[i] - p.x, v = y[i] - p.y, d = Math.hypot(u, v); if (d < p.r) { const q = (p.r - d) / (d || 1); x[i] += u * q; y[i] += v * q; hit = 2; } }
        if (y[i] < 0) { y[i] = 0; hit = 1; }
        if (y[i] < C && Math.abs(x[i]) > L - C) { const s = Math.sign(x[i]), ex = Math.abs(x[i]) - (L - C), ey = C - y[i], d = Math.hypot(ex, ey); if (d > C) { x[i] = s * (L - C + ex / d * C); y[i] = C - ey / d * C; hit = 1; } }
        if (hit) { if (hit === 1) px[i] += (x[i] - px[i]) * .35; else py[i] += (y[i] - py[i]) * .04; ao[i] = Math.min(1, ao[i] + .3); this.touch.add(b); }
        vx[i] = (x[i] - px[i]) / h; vy[i] = (y[i] - py[i]) / h; mx += vx[i]; my += vy[i];
      }
      mx /= n; my /= n;
      for (let i = 0; i < n; i++) { vx[i] = mx * .9995 + (vx[i] - mx) * .982; vy[i] = my * .9995 + (vy[i] - my) * .982; const s = Math.hypot(vx[i], vy[i]); if (s > 45) { vx[i] *= 45 / s; vy[i] *= 45 / s; } }
      b.mx = mx; b.my = my;
    }
  }
  // A finger holds the toy: it follows, and gets smaller and softer in the hand.
  hold(b, h) {
    const f = b.held; b.size += ((f ? .82 : 1) - b.size) * h * 7; if (!f) return;
    let dx = f.x - b.cx - f.ox, dy = f.y - b.cy - f.oy; const d = Math.hypot(dx, dy), m = Math.min(d, 1.2) / (d || 1); dx *= m; dy *= m;
    for (let i = 0; i < b.n; i++) { const r = Math.hypot(b.x[i] - f.x, b.y[i] - f.y) / b.R, w = .35 + .65 * Math.exp(-r * r); b.vx[i] += (dx * 14 * w - b.vx[i]) * h * 16; b.vy[i] += (dy * 14 * w - b.vy[i]) * h * 16 + this.g * h; }
  }
  shape(b) {
    const { n, x, y, qx, qy } = b, s = b.grow * b.size; let X = 0, Y = 0;
    for (let i = 0; i < n; i++) { X += x[i]; Y += y[i]; } X /= n; Y /= n;
    let a = 0, c = 0; for (let i = 0; i < n; i++) { const u = x[i] - X, v = y[i] - Y; a += qx[i] * u + qy[i] * v; c += qx[i] * v - qy[i] * u; }
    let th = Math.atan2(c, a); b.a = th; th *= .9985; // toys like to sit face up
    const cs = Math.cos(th) * s, sn = Math.sin(th) * s, k = b.t === STONE || b.ice ? .5 : b.held ? .012 : .024; let far = 0;
    for (let i = 0; i < n; i++) {
      const dx = X + qx[i] * cs - qy[i] * sn - x[i], dy = Y + qx[i] * sn + qy[i] * cs - y[i], d = Math.hypot(dx, dy) / b.R; if (d > far) far = d;
      const m = k + Math.max(0, d - .3) * .25; const q = m > .5 ? .5 : m; x[i] += dx * q; y[i] += dy * q;
    }
    b.squash += (far - b.squash) * .05;
    // keep the filling in: area, then edge lengths
    let A = 0, g = 0; for (let i = 0; i < n; i++) { const j = i + 1 === n ? 0 : i + 1, p = i ? i - 1 : n - 1; A += x[i] * y[j] - x[j] * y[i]; const u = y[j] - y[p], v = x[p] - x[j]; g += u * u + v * v; }
    const l = (Math.PI * (b.R * s) ** 2 - A / 2) / (g / 2 + 1e-6) * .5, lx = Math.max(-.06, Math.min(.06, l));
    let ox = x[n - 1], oy = y[n - 1]; const fx = x[0], fy = y[0];
    for (let i = 0; i < n; i++) { const nx = i + 1 === n ? fx : x[i + 1], ny = i + 1 === n ? fy : y[i + 1], cx = x[i], cy = y[i]; x[i] += (ny - oy) * lx; y[i] += (ox - nx) * lx; ox = cx; oy = cy; }
    for (let i = 0; i < n; i++) { const j = i + 1 === n ? 0 : i + 1, L = Math.hypot(qx[j] - qx[i], qy[j] - qy[i]) * s, dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || 1e-4, m = (d - L) / d * .16; x[i] += dx * m; y[i] += dy * m; x[j] -= dx * m; y[j] -= dy * m; }
  }
  // Slime drags along whatever it touches; Lilibert gently draws pairs together.
  tug(a, b, f) { const dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy) || 1; a.push(dx / d * f, dy / d * f); b.push(-dx / d * f, -dy / d * f); }
  goo(s, dt) { for (const o of this.b) if (o !== s && Math.hypot(o.cx - s.cx, o.cy - s.cy) < (o.R + s.R) * 1.12) { const k = Math.min(1, dt * 9), u = (s.mx || 0) - (o.mx || 0), v = (s.my || 0) - (o.my || 0); o.push(u * k * .5, v * k * .5); s.push(-u * k * .5, -v * k * .5); this.tug(s, o, dt * 9); } }
  // Push every point of a that got inside b back out through b's nearest edge.
  into(a, b) {
    const { x, y } = a, X = b.x, Y = b.y, n = b.n; let c = 0;
    for (let i = 0; i < a.n; i++) {
      const u = x[i], v = y[i]; if (u < b.x0 || u > b.x1 || v < b.y0 || v > b.y1) continue;
      let inside = false, best = 1e9, bj = 0, bt = 0, bx = 0, by = 0;
      for (let j = 0, k = n - 1; j < n; k = j++) {
        const x1 = X[k], y1 = Y[k], x2 = X[j], y2 = Y[j]; if ((y1 > v) !== (y2 > v) && u < (x2 - x1) * (v - y1) / (y2 - y1) + x1) inside = !inside;
        const ex = x2 - x1, ey = y2 - y1; let t = ((u - x1) * ex + (v - y1) * ey) / (ex * ex + ey * ey + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x1 + ex * t - u, dy = y1 + ey * t - v, d = dx * dx + dy * dy; if (d < best) { best = d; bj = j; bt = t; bx = dx; by = dy; }
      }
      if (!inside) continue; c++;
      const k = bj ? bj - 1 : n - 1, s = 1 - bt, wb = b.w, l = 1 / (a.w + wb * (s * s + bt * bt)); let d = Math.sqrt(best); if (d > .2) { bx *= .2 / d; by *= .2 / d; }
      const wa = a.w * l, wk = wb * s * l, wj = wb * bt * l;
      x[i] += bx * wa; y[i] += by * wa; X[k] -= bx * wk; Y[k] -= by * wk; X[bj] -= bx * wj; Y[bj] -= by * wj;
      // friction
      const fx = (x[i] - a.px[i]) - ((X[k] - b.px[k]) * s + (X[bj] - b.px[bj]) * bt), fy = (y[i] - a.py[i]) - ((Y[k] - b.py[k]) * s + (Y[bj] - b.py[bj]) * bt), m = .12;
      x[i] -= fx * m * wa; y[i] -= fy * m * wa; X[k] += fx * m * wk; Y[k] += fy * m * wk; X[bj] += fx * m * wj; Y[bj] += fy * m * wj;
      a.ao[i] = Math.min(1, a.ao[i] + .3); b.ao[k] = Math.min(1, b.ao[k] + .2); b.ao[bj] = Math.min(1, b.ao[bj] + .2);
    }
    return c;
  }
  // Two toys become the next one up, starting as wide as the pair.
  join(a, b, t = a.t) {
    const s = a.R + b.R, X = (a.cx * a.R + b.cx * b.R) / s, Y = (a.cy * a.R + b.cy * b.R) / s; this.b = this.b.filter(o => o !== a && o !== b);
    if (t === 10) return { cx: X, cy: Y, t: 11, gone: true };
    const c = new Body(t + 1, X, Y, 0); c.grow = .74; const dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const an = (a.a + b.a) / 2 * .6, cs = Math.cos(an), sn = Math.sin(an);
    for (let i = 0; i < c.n; i++) { const qx = (c.qx[i] * cs - c.qy[i] * sn) * .74, qy = (c.qx[i] * sn + c.qy[i] * cs) * .74, p = qx * ux + qy * uy, q = -qx * uy + qy * ux, pp = p * 1.25, qq = q * .8; c.x[i] = X + pp * ux - qq * uy; c.y[i] = Y + pp * uy + qq * ux; c.vx[i] = (a.mx + b.mx) / 2 || 0; c.vy[i] = ((a.my + b.my) / 2 || 0) + 2; }
    c.a = an; c.box(); c.mood = 2; c.moodT = 1.1; c.flash = 1; this.b.push(c);
    for (const o of this.b) if (o !== c) { const ex = o.cx - X, ey = o.cy - Y, e = Math.hypot(ex, ey) || 1, q = Math.max(0, 1 - (e - o.R - c.R) / 1.2); if (q > 0) o.push(ex / e * q * 2.2, ey / e * q * 2.2); }
    return c;
  }
}
