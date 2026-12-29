// The squeeze table's tools, two toys at once, and drawing on your own squishy.
const TOOLS = {
  squeeze: ['Squeeze', 'M12 3v5M9 6l3 3 3-3M12 21v-5M9 18l3-3 3 3M4 12h3M17 12h3', ''], poke: ['Poke', 'M9 21v-7l-3-3a1.500 1.500 0 0 1 2-2l2 1V4a1.500 1.500 0 0 1 3 0v6l4 1a2 2 0 0 1 1.500 2l-1 8', 'Poke holes and watch them fill up'], stretch: ['Stretch', 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4', 'Hold it and pull. Two fingers work too'],
  twist: ['Twist', 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5', 'Slide sideways to wring it'], roll: ['Roll', 'M7 9h10v6H7zM3 12h4M17 12h4', 'Roll up and down until it is flat'], slice: ['Slice', 'M4 20L18 4c3 5 1 9-5 11zM4 20l3-1', 'Draw a line across it to cut it open'], two: ['Two', 'M12 4v16M3 12h5M6 9l3 3-3 3M21 12h-5M18 9l-3 3 3 3', 'Push them together! Tap a toy to swap it'],
};
const Hand = {
  tray() { const a = $('#acts'); a.hidden = !!Mk; if (Mk) return; const x = a.scrollLeft; a.innerHTML = Object.entries(TOOLS).map(([k, [n, d]]) => `<button data-act="${k}" aria-pressed="${table.tool === k}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join(''); a.scrollLeft = x; },
  say() { const p = $('#table header p'); if (table.cut) p.textContent = 'Tap it to squidge it back together'; else if (table.tool !== 'squeeze') p.textContent = TOOLS[table.tool][2]; if (table.tool === 'two') $('#table h2').textContent = 'Squash two'; },
  pick(k) {
    if (table.tool === 'two' && k !== 'two') { Two.end(); } table.f.clear(); table.cut = null; table.wall = null; table.fresh = false; if (table.tool === 'poke' && k !== 'poke') table.mem.fill(0); table.tool = k; if (k === 'two') Two.begin(); tray(); layout(); const b = $('#acts [aria-pressed=true]'), a = $('#acts'); a.scrollLeft = b.offsetLeft - a.clientWidth / 2 + b.offsetWidth / 2;
  },
  count() { Snd.feel(table.fin, .7); buzz(12); save.n.squeezes++; quest('squeeze', 1); },
  down(e) {
    const { pointerId: i, clientX: x, clientY: y } = e; if (Mk?.key === 'd' && Mk.kind === 'own') { if (Pen.down(i, x, y)) return; table.f.set(i, { spin: 1, x, y }); return; }
    if (table.tool === 'two') { if (Two.down(i, x)) this.count(); return; } if (table.down(i, x, y)) this.count();
  },
  move(e) { const { pointerId: i, clientX: x, clientY: y } = e; if (Pen.id === i) return Pen.move(x, y); if (table.tool === 'two') return Two.move(i, x); table.move(i, x, y); },
  up(e) {
    const i = e.pointerId; if (Pen.id === i) return Pen.up(); let d = table.tool === 'two' ? Two.up(i) : table.up(i); if (!d) return; if (d === 'cut') { Snd.chop(); buzz([20, 20, 40]); this.count(); this.say(); d = 1; } else Snd.rise(); this.fond(table, d); if (table.tool === 'two') this.fond(Two.b, d); keep(); goals();
  },
  fond(q, d) { const k = q.t + '_' + q.fin, o = save.loved[k] || 0; if (o >= 100 || q.t >= OWN) return; save.loved[k] = o + 4 + d * 5; if (save.loved[k] >= 100) { save.coins += 15; toast('Fully squeezed: 15 coins'); Snd.win(); } if (q === (table.tool === 'two' && Two.sel ? Two.b : table)) love(k); },
  step(dt) { if (Pen.dirty) Pen.show(); if (table.tool === 'two') return Two.step(dt); table.step(dt); if (table.joined) { table.joined = 0; Snd.squelch(1); Snd.rise(); buzz(30); this.say(); if (!Mk && table.tool === 'slice') tray(); } },
};

// ---- two toys side by side. A finger slides one into the other, and both go flat where they meet.
const Two = {
  b: null, sel: 1, X: [-1.2, 1.2], V: [0, 0], g: new Map(), deep: 0,
  begin() { this.b ||= new Table(); const L = shelfIds().filter(id => knows(id) && id !== table.t), t = knows(this.last) && this.last !== table.t ? this.last : L[Math.random() * L.length | 0] ?? table.t; this.b.tool = table.tool = 'two'; this.b.set(t, fit(t)); table.set(table.t, table.fin); this.sel = 1; this.X = [-1.25, 1.25]; this.V = [0, 0]; this.g.clear(); this.deep = 0; },
  end() { this.last = this.b.t; this.g.clear(); table.wall = null; },
  half(q) { let m = 0; for (let i = 0; i < q.N * 3; i += 3) m = Math.max(m, Math.abs(q.q[i])); return m; },
  wx(x) { return (x - V.w / 2) * table.wpp; },
  down(i, x) { const w = this.wx(x), k = Math.abs(w - this.X[0]) < Math.abs(w - this.X[1]) ? 0 : 1; if (Math.abs(w - this.X[k]) > 1.7) return false; this.g.set(i, { k, x: w, o: this.X[k] - w }); if (this.sel !== k) { this.sel = k; tray(); } return true; },
  move(i, x) { const f = this.g.get(i); if (f) f.x = this.wx(x); },
  up(i) { const f = this.g.get(i); if (!f) return 0; this.g.delete(i); const d = .4 + this.deep; if (this.deep > .12) { table.happy = this.b.happy = 1.4; } return d; },
  choose(t, f = fit(t)) { const q = this.sel ? this.b : table; q.set(t, f); q.rev++; },
  step(dt) {
    dt = Math.min(dt, .034); const A = table, B = this.b, X = this.X, V2 = this.V, ra = this.half(A), rb = this.half(B), held = [0, 0]; for (const f of this.g.values()) { held[f.k] = 1; const to = cl(f.x + f.o, f.k ? -.9 : -1.9, f.k ? 1.9 : .9), v = (to - X[f.k]) * Math.min(1, dt * 13); X[f.k] += v; V2[f.k] = v / dt; }
    const lim = (ra + rb) * .42; for (const k of [0, 1]) if (!held[k]) { const over = Math.max(0, ra + rb - (X[1] - X[0])), F = ((k ? 1.25 : -1.25) - X[k]) * 34 + (k ? 1 : -1) * over * 42; V2[k] = (V2[k] + F * dt) * Math.exp(-dt * 7); X[k] = cl(X[k] + V2[k] * dt, -1.42, 1.42); }
    if (X[1] - X[0] < lim) { const m = (X[0] + X[1]) / 2; X[0] = m - lim / 2; X[1] = m + lim / 2; } const over = ra + rb - (X[1] - X[0]), hit = over > .04, was = this.deep; this.deep = cl(over / (ra + rb), 0, 1); const c = X[0] + ra + (X[1] - rb - X[0] - ra) * .5;
    A.wall = [1, Math.min(c - X[0], 3), hit]; B.wall = [-1, Math.max(c - X[1], -3), hit]; A.step(dt); B.step(dt); A.speed = Math.max(A.speed, Math.abs(this.deep - was) / dt * .8); if (hit && Math.random() < dt * 6) Snd.feel(B.fin, cl(Math.abs(this.deep - was) / dt, 0, 1) * .6 + .1);
    if (this.deep > .3 && !this.big) { this.big = 1; Snd.squelch(1); Snd.fizz(3); buzz([20, 20, 40]); const [x, y] = A.spot(c, .9, .5); for (let i = 0; i < 12 && !still; i++) this.love.push({ x, y, u: (Math.random() - .5) * 190, v: -90 - Math.random() * 170, a: 0, s: 9 + Math.random() * 12 }); } if (this.deep < .12) this.big = 0; for (const h of this.love) { h.a += dt; h.x += h.u * dt; h.y += h.v * dt; h.v += 170 * dt; } this.love = this.love.filter(h => h.a < 1.1);
  },
  love: [],
  draw(P) {
    const A = table, B = this.b; B.VP = A.VP; B.eye = A.eye; A.draw(P, this.X[0], [A.foot(this.X[0]), B.foot(this.X[1])], 1); B.draw(P, this.X[1], [], 1); for (const h of this.love) { fx.save(); fx.globalAlpha = cl((1.1 - h.a) * 2, 0, 1); fx.translate(h.x, h.y); fx.scale(h.s, h.s); fx.fillStyle = '#ff3f80'; fx.strokeStyle = '#fff'; fx.lineWidth = .22; fx.beginPath(); fx.moveTo(0, .8); fx.bezierCurveTo(-1.5, -.2, -.6, -1.2, 0, -.45); fx.bezierCurveTo(.6, -1.2, 1.5, -.2, 0, .8); fx.stroke(); fx.fill(); fx.restore(); }
    const q = this.sel ? B : A, [x, y] = A.spot(this.X[this.sel], q.lo, 1.2); fx.fillStyle = '#ffd23f'; fx.strokeStyle = '#47143a'; fx.lineWidth = 3; fx.beginPath(); fx.moveTo(x, y + 6); fx.lineTo(x - 11, y + 23); fx.lineTo(x + 11, y + 23); fx.closePath(); fx.stroke(); fx.fill();
  },
};

// ---- drawing. Lines are kept as places on the toy, so they move with it and take little room in the save.
const Pen = {
  c: 0, w: 1, id: null, cur: null, dirty: 0, rev: -1, MAX: 5000,
  tray() { const o = Mk.o; o.d ||= []; return `<button data-pen="undo" ${o.d.length ? '' : 'disabled'}>Undo</button><button data-pen="r" aria-pressed="${this.c < 0}">Rubber</button>` + NIB.map((n, i) => `<button class="nib" data-pen="w${i}" aria-label="Size ${i + 1}" aria-pressed="${this.w === i}"><i style="width:${[8, 15, 26][i]}px;height:${[8, 15, 26][i]}px"></i></button>`).join('') + INK.map((c, i) => `<button class="dot" data-pen="c${i}" aria-label="Colour ${i + 1}" aria-pressed="${this.c === i}" style="background:${c}"></button>`).join('') + `<button data-pen="clear" ${o.d.length ? '' : 'disabled'}>Clear all</button>`; },
  tap(k) { const d = Mk.o.d; if (k === 'undo') d.pop(); else if (k === 'clear') d.length = 0; else if (k === 'r') this.c = -1; else if (k[0] === 'c') this.c = +k.slice(1); else this.w = +k.slice(1); if (k === 'undo' || k === 'clear') { TOYS[DRAFT].d = d; table.rev++; } tray(); },
  size: () => Mk.o.d.reduce((s, q) => s + q.length, 0),
  ready() { if (this.rev === table.rev && this.o === Mk.o) return; this.rev = table.rev; this.o = Mk.o; this.base = paintPattern(DRAFT, 1024, true); this.lay = cnv(1024); const g = this.lay.getContext('2d'); for (const s of Mk.o.d) scribble(g, s, 1024); this.mix = cnv(1024); },
  down(i, x, y) { if (this.id !== null) return true; const q = table.where(x, y); if (!q) return false; if (this.size() > this.MAX) { toast('That is all the paint! Undo a bit first'); return true; } this.ready(); this.id = i; this.at_(q, 1); return true; },
  at_(q, fresh) { const X = Math.round(q[0] * 100), Y = Math.round(q[1] * 100), g = this.lay.getContext('2d'); if (fresh || !this.cur) { this.cur = [this.c, this.w, X, Y]; Mk.o.d.push(this.cur); scribble(g, this.cur, 1024); } else { const s = this.cur, n = s.length; if (Math.hypot(X - s[n - 2], Y - s[n - 1]) < 2) return; s.push(X, Y); scribble(g, s, 1024, n - 2); } this.dirty = 1; },
  move(x, y) { const q = table.where(x, y); if (!q || this.size() > this.MAX) { this.cur = null; return; } this.at_(q); },
  up() { this.id = this.cur = null; TOYS[DRAFT].d = Mk.o.d; buzz(8); tray(); },
  show() { this.dirty = 0; const g = this.mix.getContext('2d'); g.drawImage(this.base, 0, 0); g.drawImage(this.lay, 0, 0); P.repaint(this.mix); },
  // A drawing from a backup: only whole numbers in range, and not too many
  clean(d) { const out = []; let n = 0; for (const s of Array.isArray(d) ? d : []) { if (!Array.isArray(s) || s.length < 4 || s.length % 2 || !s.every(Number.isInteger) || s[0] < -1 || s[0] >= INK.length || s[1] < 0 || s[1] >= NIB.length || s.slice(2).some(v => Math.abs(v) > 160)) continue; if ((n += s.length) > this.MAX + 400) break; out.push([...s]); } return out; },
};
