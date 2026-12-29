// The squeeze table: one big toy as a springy 3D skin with filling inside. Fingers dent it, pull it and pinch it.
class Table {
  constructor() { this.rev = 0; this.f = new Map(); this.yaw = 0; this.vyaw = 0; this.pitch = 0; this.vpitch = 0; this.T = 0; this.tool = 'squeeze'; this.pin = 0; this.set(0, 0); }
  set(t, fin) {
    outline(t); const m = this.m = toyMesh(t, 4), n = m.p.length; Object.assign(this, { t, fin, N: n / 3, dent: 0, mood: 0, happy: 0, pop: 0, long: 0, dir: 0, tw: 0, flat: 0, cut: null, wall: null, was: 0 });
    this.q = m.p; for (const k of ['p', 'v', 'g', 'mem', 'nn', 'd']) this[k] = new Float32Array(n); this.o = new Float32Array(n / 3); this.f.clear();
    let lo = 0; for (let i = 1; i < n; i += 3) lo = Math.min(lo, m.p[i]); this.lo = lo; this.p.set(m.p); this.V0 = this.vol(m.p); this.yaw = this.pitch = 0;
  }
  vol(p) { const I = this.m.idx; let v = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }
  view(w, h, top, bot) { // free strip between the panels, in pixels
    this.w = w; this.h = h; const free = h - top - bot, half = { stretch: 2.15, roll: 2, slice: 2.2, two: 2.6 }[this.tool] || 1.62, f = 3.2, z = Math.max(f * 2 * half / (2 * free / h), f * half * h / w) ; this.f0 = f; this.z = z; this.wpp = 2 * z / (f * h); this.sh = ((bot - top) / h); // look slightly down
    const e = this.eye = [0, z * .2, z * .98], l = Math.hypot(...e), F = e.map(v => -v / l), R = [1, 0, 0], U = [0, -F[2], F[1]]; this.F = F; this.U = U; this.R = R;
    const as = h / w, n = .5, fr = 60, a = (fr + n) / (n - fr), b = 2 * fr * n / (n - fr), t = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
    // projection times camera, shifted up or down to sit in the free strip
    const X = [f * as, 0, 0, 0], Y = [f * U[0], f * U[1], f * U[2], f * t(U)], D = [F[0], F[1], F[2], t(F)], s = this.sh, Zr = D.map((v, i) => -a * v + (i === 3 ? b : 0)); const Y2 = Y.map((v, i) => v + s * D[i]);
    this.VP = new Float32Array(16); for (let c = 0; c < 4; c++) { this.VP[c * 4] = X[c]; this.VP[c * 4 + 1] = Y2[c]; this.VP[c * 4 + 2] = Zr[c]; this.VP[c * 4 + 3] = D[c]; }
  }
  ray(x, y) { const a = (x / this.w * 2 - 1) * this.w / this.h / this.f0, b = (1 - y / this.h * 2 - this.sh) / this.f0, d = [0, 1, 2].map(i => this.F[i] + this.R[i] * a + this.U[i] * b), l = Math.hypot(...d); return d.map(v => v / l); }
  down(id, x, y) {
    if (this.tool === 'slice') { if (this.cut) { this.cut.heal = 1; return true; } this.f.set(id, { knife: 1, x0: x, y0: y, x, y }); return false; }
    if (this.tool !== 'squeeze' && this.tool !== 'poke') { const ok = this.where(x, y) || this.tool === 'roll'; this.f.set(id, ok ? { grab: 1, x0: x, y0: y, x, y } : { spin: 1, x, y }); return !!ok; }
    return this.press(id, x, y);
  }
  // Which place on the toy's skin is under the finger? Answers in the toy's own shape, for drawing on it.
  where(x, y) {
    const d = this.ray(x, y), e = this.eye, p = this.p, I = this.m.idx, q = this.q; let best = 1e9, out = null;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, D = ux * hx + uy * hy + uz * hz; if (D < 1e-9) continue;
      const sx = e[0] - p[a], sy = e[1] - p[a + 1], sz = e[2] - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / D; if (u < 0 || u > 1) continue; const kx = sy * uz - sz * uy, ky = sz * ux - sx * uz, kz = sx * uy - sy * ux, v = (d[0] * kx + d[1] * ky + d[2] * kz) / D; if (v < 0 || u + v > 1) continue;
      const t = (vx * kx + vy * ky + vz * kz) / D; if (t < best) { best = t; out = [0, 1, 2].map(j => q[a + j] * (1 - u - v) + q[b + j] * u + q[c + j] * v); }
    } return out;
  }
  // A knife line across the toy cuts it through the middle, in the direction of the line.
  slice(x0, y0, x1, y1) {
    const l = Math.hypot(x1 - x0, y1 - y0); if (l < 50) return false; let hit = 0; for (let i = 1; i < 12; i++) if (this.where(x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12)) hit++; if (hit < 3) return false;
    let u = [(x1 - x0) / l, -(y1 - y0) / l], N = [-u[1], u[0]]; if (N[0] < 0) { N = [-N[0], -N[1]]; u = [-u[0], -u[1]]; } this.yaw = this.pitch = this.vyaw = 0; const R = 72, Q = new Float32Array((R + 1) * 3), idx = [], o = new Float32Array(R + 1), S = TOYS[this.t].shape;
    for (let i = 0; i < R; i++) { const a = i / R * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), r = S(u[0] * c, u[1] * c, s) * .985; Q[i * 3 + 3] = c * r; Q[i * 3 + 4] = s * r; o[i + 1] = 1; idx.push(0, i + 1, (i + 1) % R + 1); }
    this.cut = { u, N, Q, o, idx: new Uint16Array(idx), open: 0, heal: 0 }; this.mem.fill(0); return true;
  }
  halves() {
    const C = this.cut, { u, N } = C, n = this.N * 3, E = C.open, al = 1.12 * E, ca = Math.cos(al), sa = Math.sin(al), out = [];
    for (const s of [-1, 1]) {
      const c = [-s * N[0], -s * N[1]], p = new Float32Array(n), m = new Float32Array(n); let lo = 9;
      const turn = (A, B, i, x, y, z) => { const a = x * c[0] + y * c[1], b = x * u[0] + y * u[1], a2 = a * ca - z * sa; B[i] = c[0] * a2 + u[0] * b; B[i + 1] = c[1] * a2 + u[1] * b; B[i + 2] = a * sa + z * ca; };
      for (let i = 0; i < n; i += 3) { turn(this.p, p, i, this.p[i], this.p[i + 1], this.p[i + 2]); turn(this.nn, m, i, this.nn[i], this.nn[i + 1], this.nn[i + 2]); if ((this.q[i] * N[0] + this.q[i + 1] * N[1]) * s >= 0 && p[i + 1] < lo) lo = p[i + 1]; }
      const dx = s * 1.06 * E, dy = (this.lo - lo) * E; for (let i = 0; i < n; i += 3) { p[i] += dx; p[i + 1] += dy; }
      const k = C.Q.length, P = new Float32Array(k), M = new Float32Array(k); for (let i = 0; i < k; i += 3) { turn(0, P, i, u[0] * C.Q[i], u[1] * C.Q[i], C.Q[i + 1]); P[i] += dx; P[i + 1] += dy; turn(0, M, i, c[0], c[1], 0); }
      out.push({ p, n: m, cut: [s * N[0], s * N[1], 0, 1], cap: E > .02 ? { p: P, n: M, q: C.Q, o: C.o, idx: C.idx } : null });
    } return out;
  }
  press(id, x, y) {
    const d = this.ray(x, y), e = this.eye, p = this.p; let best = 1e9;
    for (let i = 0; i < p.length; i += 3) { const a = p[i] - e[0], b = p[i + 1] - e[1], c = p[i + 2] - e[2], s = a * d[0] + b * d[1] + c * d[2], r = a * a + b * b + c * c - s * s; if (r < .02 && s < best) best = s; }
    if (best > 1e8) { this.f.set(id, { spin: 1, x, y }); return false; }
    const hit = e.map((v, i) => v + d[i] * best), w = new Float32Array(this.N); for (let i = 0; i < this.N; i++) { const a = p[i * 3] - hit[0], b = p[i * 3 + 1] - hit[1], c = p[i * 3 + 2] - hit[2]; w[i] = Math.exp(-(a * a + b * b + c * c) / .3); }
    this.f.set(id, { d, t: best, deep: 0, hit, w, pull: [0, 0, 0], x, y }); return true;
  }
  move(id, x, y) {
    const f = this.f.get(id); if (!f) return; if (f.knife) { f.x = x; f.y = y; return; } if (f.grab) { const dx = x - f.x, dy = y - f.y; f.x = x; f.y = y; if (this.tool === 'twist') this.tw = Math.max(-3.6, Math.min(3.6, this.tw + dx * .017)); if (this.tool === 'roll') { this.flat = Math.min(1, this.flat + (Math.abs(dy) + Math.abs(dx) * .4) * this.wpp * .2 * (1.1 - this.flat)); } return; }
    if (f.spin) { this.vyaw = (x - f.x) * .012 * 60; this.yaw += (x - f.x) * .012; this.pitch = Math.max(-.7, Math.min(.7, this.pitch + (y - f.y) * .008)); f.x = x; f.y = y; return; }
    f.d = this.ray(x, y); const e = this.eye, n = [0, 1, 2].map(i => e[i] + f.d[i] * f.t - f.hit[i]), l = Math.hypot(...n), m = l ? Math.tanh(l * .75 / (FIN[this.fin].pull || 1.15) * 1.15) * (FIN[this.fin].pull || 1.15) / l : 0; f.pull = n.map(v => v * m); f.far = l;
  }
  up(id) { const f = this.f.get(id); this.f.delete(id); if (f?.knife) return this.slice(f.x0, f.y0, f.x, f.y) ? 'cut' : 0; if (f?.grab) { this.happy = 1.2; return .3 + Math.min(1, Math.hypot(f.x - f.x0, f.y - f.y0) * this.wpp); } if (f && !f.spin) { this.happy = 1.2; return f.deep + (f.far || 0); } return 0; }
  step(dt) {
    dt = Math.min(dt, .034); this.T += dt; const spin = [...this.f.values()].some(f => f.spin), press = [...this.f.values()].filter(f => f.w), grabs = [...this.f.values()].filter(f => f.grab), poke = this.tool === 'poke';
    const F0 = FIN[this.fin], slowly = Math.max(.12, F0.back * .55); let to = 0; if (this.tool === 'stretch' && grabs.length) { const [a, b] = grabs; let x = a.x - a.x0, y = a.y0 - a.y; if (b) { x -= b.x - b.x0; y -= b.y0 - b.y; } const l = Math.hypot(x, y) * this.wpp; if (l > .05) { this.dir = Math.atan2(y, x); this.both = !!b; } to = Math.min((F0.pull || 1.15) > 1.3 ? 1.05 : .8, l * .5); }
    const long0 = this.long, tw0 = this.tw; this.long += (to - this.long) * (1 - Math.exp(-dt * (to > this.long ? 14 : 1 / slowly))); if (this.tool !== 'twist' || !grabs.length) this.tw *= Math.exp(-dt / slowly); if (this.tool !== 'roll' || !grabs.length) this.flat *= Math.exp(-dt / (slowly * 1.6 + .5)); this.pin += ((this.tool === 'roll' && grabs.length ? 1 : 0) - this.pin) * Math.min(1, dt * 12);
    if (this.cut) { const c = this.cut; c.open += ((c.heal ? 0 : 1) - c.open) * Math.min(1, dt * (c.heal ? 9 : 6)); if (c.heal && c.open < .03) { this.cut = null; this.happy = 1.4; this.joined = 1; for (let i = 0; i < this.N * 3; i += 3) this.v[i] -= this.q[i] * 3; } }
    if (!spin) { this.yaw += this.vyaw * dt; this.vyaw *= Math.exp(-dt * 3); this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw)); if (Math.abs(this.vyaw) < .6 && !press.length) this.yaw *= Math.exp(-dt * 1.5); this.pitch *= Math.exp(-dt * 2); }
    if (this.pop > 0) this.pop -= dt; const k1 = 1 - .72 * this.flat, w1 = 1 / Math.sqrt(k1), L = this.long, ax = Math.cos(this.dir), ay = Math.sin(this.dir), thin = 1 / Math.sqrt(1 + L), slide = this.both ? 0 : L * .4, wring = Math.min(1, Math.abs(this.tw) / 3) * .34;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cx = Math.cos(this.pitch), sx = Math.sin(this.pitch), { q, p, v, g, mem, nn, d, N, m } = this, F = FIN[this.fin], br = 1 + .012 * Math.sin(this.T * 2);
    for (let i = 0; i < N * 3; i += 3) { let x = q[i] / br, y = (q[i + 1] - this.lo) * br + this.lo, z = q[i + 2] / br; if (w1 > 1.001) { y = (y - this.lo) * k1 + this.lo; x *= w1; z *= w1; } if (wring) { const t = this.tw * y * .75, m = 1 - wring * Math.exp(-y * y * 2.6), c = Math.cos(t) * m, s = Math.sin(t) * m, X = x * c + z * s; z = z * c - x * s; x = X; } const a = x * cy + z * sy, c = -x * sy + z * cy; g[i] = a; g[i + 1] = y * cx - c * sx; g[i + 2] = y * sx + c * cx; if (L > .004) { const u = g[i] * ax + g[i + 1] * ay, w = -g[i] * ay + g[i + 1] * ax, m = thin * (1 - .24 * L * Math.exp(-u * u * 2)), U = u * (1 + L) + slide, W = w * m; g[i] = U * ax - W * ay; g[i + 1] = U * ay + W * ax + Math.abs(ay) * L * .6 + this.lo * (1 - thin) * Math.abs(ax); g[i + 2] *= m; } }
    const K = F.k || 150, Kc = 900, C = 2 * Math.sqrt(K) * F.wob, H = 3, h = dt / H, idx = m.idx, st = m.start, li = m.list; let sum = 0; const keep = press.length && !poke ? .3 : 1, wall = this.wall;
    for (const f of press) f.deep = Math.min(poke ? .62 : 1.05, f.deep + dt * 2.6 * (1.15 - f.deep));
    for (let s = 0; s < H; s++) {
      const press0 = (this.V0 - this.vol(p)) / this.V0 * 260; normals(p, idx, nn);
      for (let i = 0; i < N * 3; i++) d[i] = p[i] - g[i] - mem[i] * keep;
      for (let i = 0; i < N; i++) {
        const a = i * 3; let x = 0, y = 0, z = 0; const n = st[i + 1] - st[i]; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += d[b]; y += d[b + 1]; z += d[b + 2]; }
        let tx = 0, ty = 0, tz = 0; for (const f of press) { const w = f.w[i]; tx += f.pull[0] * w; ty += f.pull[1] * w; tz += f.pull[2] * w; }
        const e = Math.exp(-C * h); v[a] = (v[a] + h * (K * (tx - d[a]) + Kc * (x / n - d[a]) + press0 * nn[a])) * e; v[a + 1] = (v[a + 1] + h * (K * (ty - d[a + 1]) + Kc * (y / n - d[a + 1]) + press0 * nn[a + 1])) * e; v[a + 2] = (v[a + 2] + h * (K * (tz - d[a + 2]) + Kc * (z / n - d[a + 2]) + press0 * nn[a + 2])) * e;
        p[a] += v[a] * h; p[a + 1] += v[a + 1] * h; p[a + 2] += v[a + 2] * h; if (p[a + 1] < this.lo) { p[a + 1] = this.lo; if (v[a + 1] < 0) v[a + 1] = 0; v[a] *= .9; v[a + 2] *= .9; } if (wall && (p[a] - wall[1]) * wall[0] > 0) { p[a] = wall[1]; if (v[a] * wall[0] > 0) v[a] = 0; v[a + 1] *= .96; v[a + 2] *= .96; }
      }
      const e = this.eye, rf = poke ? .36 : .66; // a fingertip: round, with soft sides
      for (const f of press) {
        const D = f.d, mid = -(e[0] * D[0] + e[1] * D[1] + e[2] * D[2]), tip = Math.max(f.t, Math.min(f.t + f.deep, mid + .3));
        for (let i = 0; i < N * 3; i += 3) { const a = p[i] - e[0], b = p[i + 1] - e[1], c = p[i + 2] - e[2], s0 = a * D[0] + b * D[1] + c * D[2], r2 = a * a + b * b + c * c - s0 * s0; if (r2 > rf * rf) continue; if ((g[i] * D[0] + g[i + 1] * D[1] + g[i + 2] * D[2]) > .12) continue; const u = 1 - r2 / (rf * rf), s1 = tip - Math.min(f.deep, tip - f.t) * (1 - u * u); if (s0 < s1) { const k = s1 - s0; p[i] += D[0] * k; p[i + 1] += D[1] * k; p[i + 2] += D[2] * k; const vd = v[i] * D[0] + v[i + 1] * D[1] + v[i + 2] * D[2]; if (vd < 0) { v[i] -= D[0] * vd; v[i + 1] -= D[1] * vd; v[i + 2] -= D[2] * vd; } } }
      }
    }
    // dough remembers the dent for a while
    const inn = press.length ? 1 - Math.exp(-dt * 5) : 0, out = Math.exp(-dt / (poke ? F.back * 1.5 + 3 : F.back)), hold = press.length || wall?.[2]; for (let i = 0; i < N * 3; i++) { const e = p[i] - g[i]; if (poke) { if (press.length) { const near = press.some(f => f.w[i / 3 | 0] > .55); if (near) mem[i] += (e * .9 - mem[i]) * inn; } else mem[i] *= out; } else if (hold) mem[i] += (e * .8 - mem[i]) * (inn || 1 - Math.exp(-dt * 4)); else mem[i] *= out; sum += e * e; }
    normals(p, idx, nn); // softened once, so steep dents stay smooth
    for (let i = 0; i < N; i++) { const a = i * 3; let x = nn[a] * 2, y = nn[a + 1] * 2, z = nn[a + 2] * 2; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += nn[b]; y += nn[b + 1]; z += nn[b + 2]; } const l = Math.hypot(x, y, z) || 1; d[a] = x / l; d[a + 1] = y / l; d[a + 2] = z / l; } nn.set(d);
    for (let i = 0; i < N; i++) { const a = i * 3; let x = 0, y = 0, z = 0; const n = st[i + 1] - st[i]; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += p[b]; y += p[b + 1]; z += p[b + 2]; } const c = ((x / n - p[a]) * nn[a] + (y / n - p[a + 1]) * nn[a + 1] + (z / n - p[a + 2]) * nn[a + 2]) * 26, fl = Math.max(0, 1 - (p[a + 1] - this.lo) * 3) * .35 * Math.max(0, -nn[a + 1] + .3); this.o[i] += (Math.max(0, Math.min(.8, c)) + fl - this.o[i]) * .4; }
    const now = Math.sqrt(sum / N); this.speed = Math.max(Math.abs(now - this.dent) / dt, Math.abs(this.long - long0) / dt * .5, Math.abs(this.tw - tw0) / dt * .16, this.tool === 'roll' && grabs.some(f => Math.hypot(f.x - (f.lx ?? f.x), f.y - (f.ly ?? f.y)) > 2) ? .5 : 0); for (const f of grabs) { f.lx = f.x; f.ly = f.y; } this.dent = now; this.happy = Math.max(0, this.happy - dt); this.mood = this.cut ? (this.cut.heal ? 2 : 0) : press.length || grabs.length || wall?.[2] ? 1 : this.happy ? 2 : 0;
  }
  topAt() { let k = 0, b = -1e9; for (let i = 0; i < this.N * 3; i += 3) { const v = this.q[i + 1] - Math.abs(this.q[i]) * 1.1 - Math.abs(this.q[i + 2]) * .3; if (v > b) { b = v; k = i; } } const M = this.VP, x = this.p[k], y = this.p[k + 1] - .05, z = this.p[k + 2], w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * this.w, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * this.h, this.f0 / w * this.h / 2, Math.atan2(this.p[k] - this.g[k], 1.5)]; }
  foot(X = 0) { let a = 0, b = 0, c = 0; for (let i = 0; i < this.N * 3; i += 3) { a = Math.max(a, this.p[i]); c = Math.min(c, this.p[i]); b = Math.max(b, Math.abs(this.p[i + 2])); } return [(a - c) * .75, this.lo - .01, .12 + X + (a + c) / 2, b * 1.5]; }
  draw(P, X = 0, foot, small) {
    let p = this.p, parts = null; foot ||= [this.foot(X)]; if (X) { p = this.at ||= new Float32Array(p.length); if (p.length !== this.p.length) p = this.at = new Float32Array(this.p.length); for (let i = 0; i < p.length; i += 3) { p[i] = this.p[i] + X; p[i + 1] = this.p[i + 1]; p[i + 2] = this.p[i + 2]; } }
    if (this.cut) { parts = this.halves(); const e = this.cut.open; foot = [-1, 1].map(s => [1.5 - .3 * e, this.lo - .01, s * 1.06 * e + .1, 1.4]); }
    P.solid({ VP: this.VP, eye: this.eye, foot, p, n: this.nn, q: this.q, o: this.o, idx: this.m.idx, t: this.t, rev: this.rev, fin: this.fin, mood: this.mood, T: this.T, parts, small });
  }
  spot(x, y, z) { const M = this.VP, w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * this.w, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * this.h, this.f0 / w * this.h / 2]; }
  // The rolling pin and the knife line, drawn flat on top
  extras(g) {
    if (this.pin > .02) {
      const f = [...this.f.values()].find(f => f.grab), y = f ? f.y : this.py || 0; this.py = y; let top = this.lo; for (let i = 1; i < this.N * 3; i += 3) top = Math.max(top, this.p[i]); const [X, Y, s] = this.spot(0, top, 0), r = s * .25, W = Math.min(this.w * .36, s * 1.75), Z = Math.max(Y - r * .6, Math.min(Y + s * .75, y)); g.save(); g.globalAlpha = Math.min(1, this.pin); g.translate(X, Z);
      g.fillStyle = '#00000030'; g.beginPath(); g.roundRect(-W, r * .5, W * 2, r * 1.1, r * .5); g.fill(); g.fillStyle = '#ff3f80'; for (const q of [-1, 1]) { g.beginPath(); g.roundRect(q > 0 ? W - 4 : -W - r * 1.7, -r * .42, r * 1.7 + 4, r * .84, r * .42); g.fill(); }
      const c = g.createLinearGradient(0, -r, 0, r); c.addColorStop(0, '#e9b679'); c.addColorStop(.3, '#ffdfae'); c.addColorStop(1, '#b97a3f'); g.fillStyle = c; g.beginPath(); g.roundRect(-W, -r, W * 2, r * 2, r * .35); g.fill(); g.strokeStyle = '#a8682f66'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = (Z / r + i * Math.PI / 2) % Math.PI, v = -Math.cos(a) * r; g.beginPath(); g.moveTo(-W * (.9 - i * .1), v); g.lineTo(W * (.4 + i * .13), v); g.stroke(); } g.restore();
    }
    for (const f of this.f.values()) if (f.knife) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(f.x0, f.y0); g.lineTo(f.x, f.y); g.stroke(); g.translate(f.x, f.y); g.rotate(Math.atan2(f.y - f.y0, f.x - f.x0) + Math.PI); g.fillStyle = '#e8f3f7'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -26, 78, -20); g.lineTo(78, 6); g.lineTo(8, 6); g.fill(); g.fillStyle = '#ff3f80'; g.beginPath(); g.roundRect(76, -20, 58, 24, 10); g.fill(); g.restore(); }
  }
}
