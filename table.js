// The squeeze table: one big toy as a springy 3D skin with filling inside. Fingers dent it, pull it and pinch it.
class Table {
  constructor() { this.rev = 0; this.f = new Map(); this.yaw = 0; this.vyaw = 0; this.pitch = 0; this.vpitch = 0; this.T = 0; this.set(0, 0); }
  set(t, fin) {
    outline(t); const m = this.m = toyMesh(t, 4), n = m.p.length; Object.assign(this, { t, fin, N: n / 3, dent: 0, mood: 0, happy: 0, pop: 0 });
    this.q = m.p; for (const k of ['p', 'v', 'g', 'mem', 'nn', 'd']) this[k] = new Float32Array(n); this.o = new Float32Array(n / 3); this.f.clear();
    let lo = 0; for (let i = 1; i < n; i += 3) lo = Math.min(lo, m.p[i]); this.lo = lo; this.p.set(m.p); this.V0 = this.vol(m.p); this.yaw = this.pitch = 0;
  }
  vol(p) { const I = this.m.idx; let v = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }
  view(w, h, top, bot) { // free strip between the panels, in pixels
    this.w = w; this.h = h; const free = h - top - bot, half = 1.62, f = 3.2, z = Math.max(f * 2 * half / (2 * free / h), f * half * h / w) ; this.f0 = f; this.z = z; this.sh = ((bot - top) / h); // look slightly down
    const e = this.eye = [0, z * .2, z * .98], l = Math.hypot(...e), F = e.map(v => -v / l), R = [1, 0, 0], U = [0, -F[2], F[1]]; this.F = F; this.U = U; this.R = R;
    const as = h / w, n = .5, fr = 60, a = (fr + n) / (n - fr), b = 2 * fr * n / (n - fr), t = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
    // projection times camera, shifted up or down to sit in the free strip
    const X = [f * as, 0, 0, 0], Y = [f * U[0], f * U[1], f * U[2], f * t(U)], D = [F[0], F[1], F[2], t(F)], s = this.sh, Zr = D.map((v, i) => -a * v + (i === 3 ? b : 0)); const Y2 = Y.map((v, i) => v + s * D[i]);
    this.VP = new Float32Array(16); for (let c = 0; c < 4; c++) { this.VP[c * 4] = X[c]; this.VP[c * 4 + 1] = Y2[c]; this.VP[c * 4 + 2] = Zr[c]; this.VP[c * 4 + 3] = D[c]; }
  }
  ray(x, y) { const a = (x / this.w * 2 - 1) * this.w / this.h / this.f0, b = (1 - y / this.h * 2 - this.sh) / this.f0, d = [0, 1, 2].map(i => this.F[i] + this.R[i] * a + this.U[i] * b), l = Math.hypot(...d); return d.map(v => v / l); }
  down(id, x, y) {
    const d = this.ray(x, y), e = this.eye, p = this.p; let best = 1e9;
    for (let i = 0; i < p.length; i += 3) { const a = p[i] - e[0], b = p[i + 1] - e[1], c = p[i + 2] - e[2], s = a * d[0] + b * d[1] + c * d[2], r = a * a + b * b + c * c - s * s; if (r < .02 && s < best) best = s; }
    if (best > 1e8) { this.f.set(id, { spin: 1, x, y }); return false; }
    const hit = e.map((v, i) => v + d[i] * best), w = new Float32Array(this.N); for (let i = 0; i < this.N; i++) { const a = p[i * 3] - hit[0], b = p[i * 3 + 1] - hit[1], c = p[i * 3 + 2] - hit[2]; w[i] = Math.exp(-(a * a + b * b + c * c) / .3); }
    this.f.set(id, { d, t: best, deep: 0, hit, w, pull: [0, 0, 0], x, y }); return true;
  }
  move(id, x, y) {
    const f = this.f.get(id); if (!f) return;
    if (f.spin) { this.vyaw = (x - f.x) * .012 * 60; this.yaw += (x - f.x) * .012; this.pitch = Math.max(-.7, Math.min(.7, this.pitch + (y - f.y) * .008)); f.x = x; f.y = y; return; }
    f.d = this.ray(x, y); const e = this.eye, n = [0, 1, 2].map(i => e[i] + f.d[i] * f.t - f.hit[i]), l = Math.hypot(...n), m = l ? Math.tanh(l * .75 / (FIN[this.fin].pull || 1.15) * 1.15) * (FIN[this.fin].pull || 1.15) / l : 0; f.pull = n.map(v => v * m); f.far = l;
  }
  up(id) { const f = this.f.get(id); this.f.delete(id); if (f && !f.spin) { this.happy = 1.2; return f.deep + (f.far || 0); } return 0; }
  step(dt) {
    dt = Math.min(dt, .034); this.T += dt; const spin = [...this.f.values()].some(f => f.spin), press = [...this.f.values()].filter(f => !f.spin);
    if (!spin) { this.yaw += this.vyaw * dt; this.vyaw *= Math.exp(-dt * 3); this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw)); if (Math.abs(this.vyaw) < .6 && !press.length) this.yaw *= Math.exp(-dt * 1.5); this.pitch *= Math.exp(-dt * 2); }
    if (this.pop > 0) this.pop -= dt;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cx = Math.cos(this.pitch), sx = Math.sin(this.pitch), { q, p, v, g, mem, nn, d, N, m } = this, F = FIN[this.fin], br = 1 + .012 * Math.sin(this.T * 2);
    for (let i = 0; i < N * 3; i += 3) { const x = q[i] / br, y = (q[i + 1] - this.lo) * br + this.lo, z = q[i + 2] / br, a = x * cy + z * sy, c = -x * sy + z * cy; g[i] = a; g[i + 1] = y * cx - c * sx; g[i + 2] = y * sx + c * cx; }
    const K = F.k || 150, Kc = 900, C = 2 * Math.sqrt(K) * F.wob, H = 3, h = dt / H, idx = m.idx, st = m.start, li = m.list; let sum = 0; const keep = press.length ? .3 : 1;
    for (const f of press) f.deep = Math.min(1.05, f.deep + dt * 2.6 * (1.15 - f.deep));
    for (let s = 0; s < H; s++) {
      const press0 = (this.V0 - this.vol(p)) / this.V0 * 260; normals(p, idx, nn);
      for (let i = 0; i < N * 3; i++) d[i] = p[i] - g[i] - mem[i] * keep;
      for (let i = 0; i < N; i++) {
        const a = i * 3; let x = 0, y = 0, z = 0; const n = st[i + 1] - st[i]; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += d[b]; y += d[b + 1]; z += d[b + 2]; }
        let tx = 0, ty = 0, tz = 0; for (const f of press) { const w = f.w[i]; tx += f.pull[0] * w; ty += f.pull[1] * w; tz += f.pull[2] * w; }
        const e = Math.exp(-C * h); v[a] = (v[a] + h * (K * (tx - d[a]) + Kc * (x / n - d[a]) + press0 * nn[a])) * e; v[a + 1] = (v[a + 1] + h * (K * (ty - d[a + 1]) + Kc * (y / n - d[a + 1]) + press0 * nn[a + 1])) * e; v[a + 2] = (v[a + 2] + h * (K * (tz - d[a + 2]) + Kc * (z / n - d[a + 2]) + press0 * nn[a + 2])) * e;
        p[a] += v[a] * h; p[a + 1] += v[a + 1] * h; p[a + 2] += v[a + 2] * h; if (p[a + 1] < this.lo) { p[a + 1] = this.lo; if (v[a + 1] < 0) v[a + 1] = 0; v[a] *= .9; v[a + 2] *= .9; }
      }
      const e = this.eye, rf = .66; // a fingertip: round, with soft sides
      for (const f of press) {
        const D = f.d, mid = -(e[0] * D[0] + e[1] * D[1] + e[2] * D[2]), tip = Math.max(f.t, Math.min(f.t + f.deep, mid + .3));
        for (let i = 0; i < N * 3; i += 3) { const a = p[i] - e[0], b = p[i + 1] - e[1], c = p[i + 2] - e[2], s0 = a * D[0] + b * D[1] + c * D[2], r2 = a * a + b * b + c * c - s0 * s0; if (r2 > rf * rf) continue; if ((g[i] * D[0] + g[i + 1] * D[1] + g[i + 2] * D[2]) > .12) continue; const u = 1 - r2 / (rf * rf), s1 = tip - Math.min(f.deep, tip - f.t) * (1 - u * u); if (s0 < s1) { const k = s1 - s0; p[i] += D[0] * k; p[i + 1] += D[1] * k; p[i + 2] += D[2] * k; const vd = v[i] * D[0] + v[i + 1] * D[1] + v[i + 2] * D[2]; if (vd < 0) { v[i] -= D[0] * vd; v[i + 1] -= D[1] * vd; v[i + 2] -= D[2] * vd; } } }
      }
    }
    // dough remembers the dent for a while
    const inn = press.length ? 1 - Math.exp(-dt * 5) : 0, out = Math.exp(-dt / F.back); for (let i = 0; i < N * 3; i++) { const e = p[i] - g[i]; if (press.length) mem[i] += (e * .8 - mem[i]) * inn; else mem[i] *= out; sum += e * e; }
    normals(p, idx, nn); // softened once, so steep dents stay smooth
    for (let i = 0; i < N; i++) { const a = i * 3; let x = nn[a] * 2, y = nn[a + 1] * 2, z = nn[a + 2] * 2; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += nn[b]; y += nn[b + 1]; z += nn[b + 2]; } const l = Math.hypot(x, y, z) || 1; d[a] = x / l; d[a + 1] = y / l; d[a + 2] = z / l; } nn.set(d);
    for (let i = 0; i < N; i++) { const a = i * 3; let x = 0, y = 0, z = 0; const n = st[i + 1] - st[i]; for (let j = st[i]; j < st[i + 1]; j++) { const b = li[j] * 3; x += p[b]; y += p[b + 1]; z += p[b + 2]; } const c = ((x / n - p[a]) * nn[a] + (y / n - p[a + 1]) * nn[a + 1] + (z / n - p[a + 2]) * nn[a + 2]) * 26, fl = Math.max(0, 1 - (p[a + 1] - this.lo) * 3) * .35 * Math.max(0, -nn[a + 1] + .3); this.o[i] += (Math.max(0, Math.min(.8, c)) + fl - this.o[i]) * .4; }
    const now = Math.sqrt(sum / N); this.speed = Math.abs(now - this.dent) / dt; this.dent = now; this.happy = Math.max(0, this.happy - dt); this.mood = press.length ? 1 : this.happy ? 2 : 0;
  }
  topAt() { let k = 0, b = -1e9; for (let i = 0; i < this.N * 3; i += 3) { const v = this.q[i + 1] - Math.abs(this.q[i]) * 1.1 - Math.abs(this.q[i + 2]) * .3; if (v > b) { b = v; k = i; } } const M = this.VP, x = this.p[k], y = this.p[k + 1] - .05, z = this.p[k + 2], w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * this.w, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * this.h, this.f0 / w * this.h / 2, Math.atan2(this.p[k] - this.g[k], 1.5)]; }
  draw(P) { let a = 0, b = 0; for (let i = 0; i < this.N * 3; i += 3) { a = Math.max(a, Math.abs(this.p[i])); b = Math.max(b, Math.abs(this.p[i + 2])); } P.solid({ VP: this.VP, eye: this.eye, foot: [a * 1.5, this.lo - .01, .12, b * 1.5], p: this.p, n: this.nn, q: this.q, o: this.o, idx: this.m.idx, t: this.t, rev: this.rev, fin: this.fin, mood: this.mood, T: this.T }); }
}
